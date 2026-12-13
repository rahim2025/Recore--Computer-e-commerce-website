"use client";

import { useActionState } from "react";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Alert, Field, Input } from "@/components/ui/form";
import type { ActionState } from "@/lib/form-action";
import { SubmitButton } from "../submit-button";

type Props = {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  initial?: { name: string; slug: string };
  submitLabel: string;
};

export function BrandForm({ action, initial, submitLabel }: Props) {
  const [state, formAction] = useActionState(action, {});
  const errors = state.fieldErrors;
  const value = (key: "name" | "slug") => state.values?.[key] ?? initial?.[key] ?? "";

  return (
    <form action={formAction} className="max-w-2xl space-y-6">
      {state.message && <Alert>{state.message}</Alert>}
      <Card title="Brand details">
        <Field label="Name" htmlFor="name" errors={errors?.name}>
          <Input id="name" name="name" defaultValue={value("name")} placeholder="e.g. ASUS" required />
        </Field>
        <Field label="URL slug" htmlFor="slug" errors={errors?.slug} hint="Used in the page address. Leave blank to generate from the name.">
          <Input id="slug" name="slug" defaultValue={value("slug")} className="font-mono" />
        </Field>
      </Card>
      <div className="flex justify-end gap-3">
        <ButtonLink href="/admin/brands" variant="secondary">
          Cancel
        </ButtonLink>
        <SubmitButton>{submitLabel}</SubmitButton>
      </div>
    </form>
  );
}
