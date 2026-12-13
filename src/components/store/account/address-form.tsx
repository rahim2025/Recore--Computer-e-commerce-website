"use client";

import { useActionState } from "react";
import { SubmitButton } from "@/components/admin/submit-button";
import { ButtonLink } from "@/components/ui/button";
import { Alert, Field, Input, Select, Textarea } from "@/components/ui/form";
import type { ActionState } from "@/lib/form-action";
import { DELIVERY_AREAS } from "@/server/utils/shipping";

type Props = {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  initial?: {
    label: string;
    recipient: string;
    phone: string;
    address: string;
    city: string;
    area: string;
    isDefault: boolean;
  };
  /** When true the address is already the default and the checkbox is locked on. */
  lockDefault?: boolean;
  submitLabel: string;
};

export function AddressForm({ action, initial, lockDefault, submitLabel }: Props) {
  const [state, formAction] = useActionState<ActionState, FormData>(action, {});
  const errors = state.fieldErrors;
  const value = (key: "label" | "recipient" | "phone" | "address" | "city" | "area") =>
    state.values?.[key] ?? initial?.[key] ?? "";
  const isDefault = state.values ? state.values.isDefault === "on" : (initial?.isDefault ?? false);

  return (
    <form action={formAction} className="space-y-5">
      {state.message && <Alert>{state.message}</Alert>}
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Address name" htmlFor="label" errors={errors?.label} hint="For example Home or Office.">
          <Input id="label" name="label" defaultValue={value("label")} required />
        </Field>
        <Field label="Recipient name" htmlFor="recipient" errors={errors?.recipient}>
          <Input id="recipient" name="recipient" autoComplete="name" defaultValue={value("recipient")} required />
        </Field>
        <Field label="Mobile number" htmlFor="phone" errors={errors?.phone}>
          <Input id="phone" name="phone" type="tel" inputMode="tel" placeholder="01XXXXXXXXX" defaultValue={value("phone")} required />
        </Field>
        <Field label="City / District" htmlFor="city" errors={errors?.city}>
          <Input id="city" name="city" defaultValue={value("city")} required />
        </Field>
      </div>
      <Field label="Full address" htmlFor="address" errors={errors?.address}>
        <Textarea id="address" name="address" rows={3} placeholder="House, road, area" defaultValue={value("address")} required />
      </Field>
      <Field label="Delivery area" htmlFor="area" errors={errors?.area}>
        <Select id="area" name="area" defaultValue={value("area") || "dhaka"}>
          {Object.entries(DELIVERY_AREAS).map(([key, option]) => (
            <option key={key} value={key}>
              {option.label}
            </option>
          ))}
        </Select>
      </Field>
      <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
        <input
          type="checkbox"
          name="isDefault"
          defaultChecked={isDefault || lockDefault}
          disabled={lockDefault}
          className="size-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
        />
        Use as my default address
        {lockDefault && <input type="hidden" name="isDefault" value="on" />}
      </label>
      <div className="flex gap-3">
        <SubmitButton>{submitLabel}</SubmitButton>
        <ButtonLink href="/account/addresses" variant="secondary">
          Cancel
        </ButtonLink>
      </div>
    </form>
  );
}
