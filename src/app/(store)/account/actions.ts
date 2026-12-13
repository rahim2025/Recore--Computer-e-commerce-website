"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { attempt, submit, textFields, type ActionState } from "@/lib/form-action";
import { createSession, destroySession } from "@/lib/session";
import { createAddress, deleteAddress, setDefaultAddress, updateAddress } from "@/server/services/addresses";
import { changePassword, claimOrder, registerCustomer, updateProfile } from "@/server/services/customers";
import { authenticate } from "@/server/services/users";
import { safeNextPath } from "@/server/utils/safe-redirect";
import { addressSchema } from "@/server/validation/address";
import { loginSchema } from "@/server/validation/auth";
import { changePasswordSchema, profileSchema, registerSchema } from "@/server/validation/customer";

const INVALID_CREDENTIALS = "Invalid email or password";

export async function customerLoginAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const fields = textFields(formData);
  const values = { email: fields.email ?? "" };
  let failed = false;

  const result = await submit(loginSchema, fields, values, async (input) => {
    const user = await authenticate(input);
    if (!user) {
      failed = true;
      return;
    }
    await createSession({ userId: user.id, role: user.role });
  });

  if (!result.ok) return result;
  if (failed) return { message: INVALID_CREDENTIALS, values };
  redirect(safeNextPath(fields.next) ?? "/account");
}

export async function registerAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const fields = textFields(formData);
  // Never echo passwords back to the form.
  const values = { name: fields.name ?? "", email: fields.email ?? "", phone: fields.phone ?? "" };

  const result = await submit(registerSchema, fields, values, async (input) => {
    const user = await registerCustomer(input);
    await createSession({ userId: user.id, role: user.role });
  });

  if (!result.ok) return result;
  redirect(safeNextPath(fields.next) ?? "/account");
}

export async function logoutAction() {
  await destroySession();
  redirect("/");
}

export async function updateProfileAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  const fields = textFields(formData);
  const result = await submit(profileSchema, fields, fields, (input) => updateProfile(user.id, input));
  if (result.ok) revalidatePath("/account", "layout");
  return result.ok ? { ok: true, message: "Profile saved", values: fields } : result;
}

export async function changePasswordAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  const result = await submit(changePasswordSchema, textFields(formData), {}, (input) =>
    changePassword(user.id, input),
  );
  return result.ok ? { ok: true, message: "Password updated" } : result;
}

export async function claimOrderAction(orderId: string) {
  const user = await requireUser(`/order/${orderId}`);
  await claimOrder(user.id, orderId).catch(() => undefined);
  revalidatePath(`/order/${orderId}`);
  redirect(`/order/${orderId}`);
}

const ADDRESSES = "/account/addresses";

export async function createAddressAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser(ADDRESSES);
  const fields = textFields(formData);
  const result = await submit(addressSchema, fields, fields, (input) => createAddress(user.id, input));
  if (!result.ok) return result;
  revalidatePath("/account", "layout");
  redirect(ADDRESSES);
}

export async function updateAddressAction(id: string, _prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser(ADDRESSES);
  const fields = textFields(formData);
  const result = await submit(addressSchema, fields, fields, (input) => updateAddress(user.id, id, input));
  if (!result.ok) return result;
  revalidatePath("/account", "layout");
  redirect(ADDRESSES);
}

export async function setDefaultAddressAction(id: string) {
  const user = await requireUser(ADDRESSES);
  const error = await attempt(() => setDefaultAddress(user.id, id));
  revalidatePath("/account", "layout");
  redirect(error ? `${ADDRESSES}?error=${encodeURIComponent(error)}` : ADDRESSES);
}

export async function deleteAddressAction(id: string) {
  const user = await requireUser(ADDRESSES);
  const error = await attempt(() => deleteAddress(user.id, id));
  revalidatePath("/account", "layout");
  redirect(error ? `${ADDRESSES}?error=${encodeURIComponent(error)}` : ADDRESSES);
}
