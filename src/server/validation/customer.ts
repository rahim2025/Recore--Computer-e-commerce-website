import { z } from "zod";
import { phoneSchema } from "./common";

// bcrypt only uses the first 72 bytes, so longer passwords add nothing.
const newPassword = z.string().min(8, "Use at least 8 characters").max(72, "Use at most 72 characters");

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Enter your full name").max(100),
    email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email")),
    phone: phoneSchema,
    password: newPassword,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

export type RegisterInput = z.infer<typeof registerSchema>;

const blankToUndefined = (value: unknown) =>
  typeof value === "string" && value.trim() === "" ? undefined : value;

const dateOfBirth = z.iso
  .date("Enter a valid date")
  .refine((value) => value >= "1900-01-01" && value <= new Date().toISOString().slice(0, 10), "Enter a valid date of birth");

export const profileSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name").max(100),
  phone: phoneSchema,
  dateOfBirth: z.preprocess(blankToUndefined, dateOfBirth.optional()),
  gender: z.preprocess(blankToUndefined, z.enum(["MALE", "FEMALE", "OTHER"]).optional()),
});

export type ProfileInput = z.infer<typeof profileSchema>;

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password"),
    newPassword,
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
