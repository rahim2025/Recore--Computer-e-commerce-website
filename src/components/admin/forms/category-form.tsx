"use client";

import { useActionState } from "react";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Alert, Field, Input, Select } from "@/components/ui/form";
import type { ActionState } from "@/lib/form-action";
import { SubmitButton } from "../submit-button";

type Props = {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  parentOptions: { id: string; label: string }[];
  initial?: { name: string; slug: string; parentId: string | null };
  submitLabel: string;
};

export function CategoryForm({ action, parentOptions, initial, submitLabel }: Props) {
  const [state, formAction] = useActionState(action, {});
  const errors = state.fieldErrors;
  const value = (key: "name" | "slug" | "parentId") =>
    state.values?.[key] ?? (key === "parentId" ? (initial?.parentId ?? "") : (initial?.[key] ?? ""));

  return (
    <form action={formAction} className="max-w-2xl space-y-6">
      {state.message && <Alert>{state.message}</Alert>}
      <Card title="Category details">
        <Field label="Name" htmlFor="name" errors={errors?.name}>
          <Input id="name" name="name" defaultValue={value("name")} placeholder="e.g. Laptop" required />
        </Field>
        <Field label="URL slug" htmlFor="slug" errors={errors?.slug} hint="Used in the page address. Leave blank to generate from the name.">
          <Input id="slug" name="slug" defaultValue={value("slug")} className="font-mono" />
        </Field>
        <Field label="Parent category" htmlFor="parentId" errors={errors?.parentId} hint="Nest this under another category, or keep it top level.">
          <Select id="parentId" name="parentId" defaultValue={value("parentId")}>
            <option value="">None (top level)</option>
            {parentOptions.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </Select>
        </Field>
      </Card>
      <div className="flex justify-end gap-3">
        <ButtonLink href="/admin/categories" variant="secondary">
          Cancel
        </ButtonLink>
        <SubmitButton>{submitLabel}</SubmitButton>
      </div>
    </form>
  );
}
