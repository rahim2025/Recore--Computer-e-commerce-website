import { z } from "zod";

/** Form fields arrive as strings; an empty field means "not provided". */
const emptyToUndefined = (value: unknown) =>
  typeof value === "string" && value.trim() === "" ? undefined : value;

export const optionalText = (max: number) =>
  z.preprocess(emptyToUndefined, z.string().trim().max(max).optional());

export const optionalInt = (min = 0) =>
  z.preprocess(emptyToUndefined, z.coerce.number().int().min(min).optional());

export const optionalId = z.preprocess(emptyToUndefined, z.string().min(1).optional());

export const optionalSlug = z.preprocess(
  emptyToUndefined,
  z
    .string()
    .trim()
    .toLowerCase()
    .max(120)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens only")
    .optional(),
);

export const requiredId = (label: string) => z.string().min(1, `Select a ${label}`);

/** Accepts 01XXXXXXXXX with optional +88 / 88 prefix, spaces or dashes; stores 01XXXXXXXXX. */
export const phoneSchema = z
  .string()
  .trim()
  .transform((value) => value.replace(/[\s-]/g, "").replace(/^(\+?88)/, ""))
  .pipe(z.string().regex(/^01[3-9]\d{8}$/, "Enter a valid mobile number, e.g. 01712345678"));
