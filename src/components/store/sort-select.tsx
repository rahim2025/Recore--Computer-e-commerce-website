"use client";

import { Select } from "@/components/ui/form";
import { SORT_OPTIONS } from "@/server/validation/catalog";

/** Re-submits its form as soon as the choice changes, so sorting needs no extra button. */
export function SortSelect({ defaultValue }: { defaultValue: string }) {
  return (
    <Select
      id="sort"
      name="sort"
      defaultValue={defaultValue}
      aria-label="Sort products"
      className="w-auto"
      onChange={(event) => event.currentTarget.form?.requestSubmit()}
    >
      {Object.entries(SORT_OPTIONS).map(([value, label]) => (
        <option key={value} value={value}>
          {label}
        </option>
      ))}
    </Select>
  );
}
