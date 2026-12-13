"use client";

import { useActionState, useEffect, useRef } from "react";
import { changePasswordAction, updateProfileAction } from "@/app/(store)/account/actions";
import { SubmitButton } from "@/components/admin/submit-button";
import { Alert, Field, Input, Select } from "@/components/ui/form";
import type { ActionState } from "@/lib/form-action";

function Notice({ state }: { state: ActionState }) {
  if (!state.message) return null;
  return state.ok ? <Alert tone="success">{state.message}</Alert> : <Alert>{state.message}</Alert>;
}

type ProfileValues = {
  name: string;
  phone: string | null;
  email: string;
  dateOfBirth: string;
  gender: string;
};

export function ProfileForm({ initial }: { initial: ProfileValues }) {
  const [state, formAction] = useActionState<ActionState, FormData>(updateProfileAction, {});
  const errors = state.fieldErrors;
  const value = (key: "name" | "phone" | "dateOfBirth" | "gender") => state.values?.[key] ?? initial[key] ?? "";

  return (
    <form action={formAction} className="space-y-5">
      <Notice state={state} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Full name" htmlFor="name" errors={errors?.name}>
          <Input id="name" name="name" autoComplete="name" defaultValue={value("name")} required />
        </Field>
        <Field label="Mobile number" htmlFor="phone" errors={errors?.phone}>
          <Input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" defaultValue={value("phone")} required />
        </Field>
        <Field label="Date of birth" htmlFor="dateOfBirth" errors={errors?.dateOfBirth} hint="Optional.">
          <Input id="dateOfBirth" name="dateOfBirth" type="date" autoComplete="bday" defaultValue={value("dateOfBirth")} />
        </Field>
        <Field label="Gender" htmlFor="gender" errors={errors?.gender} hint="Optional.">
          <Select id="gender" name="gender" defaultValue={value("gender")}>
            <option value="">Prefer not to say</option>
            <option value="MALE">Male</option>
            <option value="FEMALE">Female</option>
            <option value="OTHER">Other</option>
          </Select>
        </Field>
      </div>
      <Field label="Email" htmlFor="email" hint="Your email is your sign-in name and cannot be changed here.">
        <Input id="email" value={initial.email} disabled readOnly />
      </Field>
      <SubmitButton>Save changes</SubmitButton>
    </form>
  );
}

export function PasswordForm() {
  const [state, formAction] = useActionState<ActionState, FormData>(changePasswordAction, {});
  const formRef = useRef<HTMLFormElement>(null);
  const errors = state.fieldErrors;

  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={formAction} className="max-w-md space-y-5">
      <Notice state={state} />
      <Field label="Current password" htmlFor="currentPassword" errors={errors?.currentPassword}>
        <Input id="currentPassword" name="currentPassword" type="password" autoComplete="current-password" required />
      </Field>
      <Field label="New password" htmlFor="newPassword" errors={errors?.newPassword} hint="At least 8 characters.">
        <Input id="newPassword" name="newPassword" type="password" autoComplete="new-password" required />
      </Field>
      <Field label="Confirm new password" htmlFor="confirmPassword" errors={errors?.confirmPassword}>
        <Input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" required />
      </Field>
      <SubmitButton pendingText="Updating…">Change password</SubmitButton>
    </form>
  );
}
