"use server";

import { redirect } from "next/navigation";
import { createSession } from "@/lib/session";
import { submit, textFields, type ActionState } from "@/lib/form-action";
import { authenticate } from "@/server/services/users";
import { loginSchema } from "@/server/validation/auth";

const INVALID_CREDENTIALS = "Invalid email or password";

export async function loginAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const fields = textFields(formData);
  let failed = false;

  const result = await submit(loginSchema, fields, { email: fields.email ?? "" }, async (input) => {
    const user = await authenticate(input);
    if (!user || user.role !== "ADMIN") {
      failed = true;
      return;
    }
    await createSession({ userId: user.id, role: user.role });
  });

  if (!result.ok) return result;
  if (failed) return { message: INVALID_CREDENTIALS, values: { email: fields.email ?? "" } };
  redirect("/admin");
}
