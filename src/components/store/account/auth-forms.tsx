"use client";

import { useActionState } from "react";
import { customerLoginAction, registerAction } from "@/app/(store)/account/actions";
import { SubmitButton } from "@/components/admin/submit-button";
import { Alert, Field, Input } from "@/components/ui/form";
import type { ActionState } from "@/lib/form-action";

export function LoginForm({ next }: { next?: string }) {
  const [state, formAction] = useActionState<ActionState, FormData>(customerLoginAction, {});

  return (
    <form action={formAction} className="space-y-5">
      {next && <input type="hidden" name="next" value={next} />}
      {state.message && <Alert>{state.message}</Alert>}
      <Field label="Email" htmlFor="email" errors={state.fieldErrors?.email}>
        <Input id="email" name="email" type="email" autoComplete="username" defaultValue={state.values?.email} required />
      </Field>
      <Field label="Password" htmlFor="password" errors={state.fieldErrors?.password}>
        <Input id="password" name="password" type="password" autoComplete="current-password" required />
      </Field>
      <SubmitButton pendingText="Signing in…" className="w-full">
        Sign in
      </SubmitButton>
    </form>
  );
}

export function RegisterForm({ next }: { next?: string }) {
  const [state, formAction] = useActionState<ActionState, FormData>(registerAction, {});
  const errors = state.fieldErrors;

  return (
    <form action={formAction} className="space-y-5">
      {next && <input type="hidden" name="next" value={next} />}
      {state.message && <Alert>{state.message}</Alert>}
      <Field label="Full name" htmlFor="name" errors={errors?.name}>
        <Input id="name" name="name" autoComplete="name" defaultValue={state.values?.name} required />
      </Field>
      <Field label="Email" htmlFor="email" errors={errors?.email}>
        <Input id="email" name="email" type="email" autoComplete="email" defaultValue={state.values?.email} required />
      </Field>
      <Field label="Mobile number" htmlFor="phone" errors={errors?.phone} hint="Used for order confirmation calls.">
        <Input
          id="phone"
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="01XXXXXXXXX"
          defaultValue={state.values?.phone}
          required
        />
      </Field>
      <Field label="Password" htmlFor="password" errors={errors?.password} hint="At least 8 characters.">
        <Input id="password" name="password" type="password" autoComplete="new-password" required />
      </Field>
      <Field label="Confirm password" htmlFor="confirmPassword" errors={errors?.confirmPassword}>
        <Input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" required />
      </Field>
      <SubmitButton pendingText="Creating account…" className="w-full">
        Create account
      </SubmitButton>
    </form>
  );
}
