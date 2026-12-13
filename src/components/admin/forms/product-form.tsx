"use client";

import { useActionState } from "react";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Alert, Field, Input, Select, Switch, Textarea } from "@/components/ui/form";
import type { ActionState } from "@/lib/form-action";
import { SubmitButton } from "../submit-button";
import { ImageManager } from "./image-manager";

export type ProductFormValues = {
  name: string;
  slug: string;
  sku: string;
  description: string;
  price: string;
  salePrice: string;
  stock: string;
  categoryId: string;
  brandId: string;
  isActive: boolean;
  images: string;
  specs: string;
};

const EMPTY: ProductFormValues = {
  name: "",
  slug: "",
  sku: "",
  description: "",
  price: "",
  salePrice: "",
  stock: "0",
  categoryId: "",
  brandId: "",
  isActive: true,
  images: "",
  specs: "",
};

type Props = {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  categories: { id: string; label: string }[];
  brands: { id: string; name: string }[];
  uploadEnabled: boolean;
  initial?: ProductFormValues;
  submitLabel: string;
};

export function ProductForm({ action, categories, brands, uploadEnabled, initial = EMPTY, submitLabel }: Props) {
  const [state, formAction] = useActionState(action, {});
  const errors = state.fieldErrors;
  const text = (key: Exclude<keyof ProductFormValues, "isActive">) => state.values?.[key] ?? initial[key];
  const isActive = state.values ? state.values.isActive === "on" : initial.isActive;
  const initialImages = text("images")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  return (
    <form action={formAction} className="space-y-6">
      {state.message && <Alert>{state.message}</Alert>}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card title="Basic information">
            <Field label="Product name" htmlFor="name" errors={errors?.name}>
              <Input id="name" name="name" defaultValue={text("name")} placeholder="e.g. ASUS VivoBook 15 (Ryzen 5, 16GB)" required />
            </Field>
            <Field label="Description" htmlFor="description" errors={errors?.description}>
              <Textarea id="description" name="description" rows={6} defaultValue={text("description")} placeholder="What makes this product worth buying?" />
            </Field>
          </Card>

          <Card title="Images" description="The first image is the main one shown in the shop.">
            <ImageManager initialUrls={initialImages} errors={errors?.images} uploadEnabled={uploadEnabled} />
          </Card>

          <Card title="Specifications" description="Used for product details, filters and the PC builder.">
            <Field
              label="Specs"
              htmlFor="specs"
              errors={errors?.specs}
              hint="One per line as “name: value”, for example “RAM: 16GB” or “Socket: AM5”."
            >
              <Textarea id="specs" name="specs" rows={8} defaultValue={text("specs")} className="font-mono text-[13px]" />
            </Field>
          </Card>
        </div>

        <div className="space-y-6">
          <Card title="Visibility">
            <Switch name="isActive" label="Visible in the shop" description="Hidden products stay in admin only." defaultChecked={isActive} />
          </Card>

          <Card title="Pricing &amp; stock">
            <Field label="Price" htmlFor="price" errors={errors?.price}>
              <Input id="price" name="price" type="number" inputMode="numeric" min={0} step={1} defaultValue={text("price")} leading="৳" required />
            </Field>
            <Field label="Sale price" htmlFor="salePrice" errors={errors?.salePrice} hint="Optional. Must be lower than the price.">
              <Input id="salePrice" name="salePrice" type="number" inputMode="numeric" min={0} step={1} defaultValue={text("salePrice")} leading="৳" />
            </Field>
            <Field label="Units in stock" htmlFor="stock" errors={errors?.stock}>
              <Input id="stock" name="stock" type="number" inputMode="numeric" min={0} step={1} defaultValue={text("stock")} required />
            </Field>
          </Card>

          <Card title="Organization">
            <Field label="Category" htmlFor="categoryId" errors={errors?.categoryId}>
              <Select id="categoryId" name="categoryId" defaultValue={text("categoryId")} required>
                <option value="">Select a category</option>
                {categories.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Brand" htmlFor="brandId" errors={errors?.brandId}>
              <Select id="brandId" name="brandId" defaultValue={text("brandId")} required>
                <option value="">Select a brand</option>
                {brands.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="SKU" htmlFor="sku" errors={errors?.sku}>
              <Input id="sku" name="sku" defaultValue={text("sku")} className="font-mono" required />
            </Field>
            <Field label="URL slug" htmlFor="slug" errors={errors?.slug} hint="Leave blank to generate from the name.">
              <Input id="slug" name="slug" defaultValue={text("slug")} className="font-mono" />
            </Field>
          </Card>
        </div>
      </div>

      <div className="sticky bottom-0 -mx-4 flex justify-end gap-3 border-t border-slate-200 bg-white/85 px-4 py-4 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <ButtonLink href="/admin/products" variant="secondary">
          Cancel
        </ButtonLink>
        <SubmitButton>{submitLabel}</SubmitButton>
      </div>
    </form>
  );
}
