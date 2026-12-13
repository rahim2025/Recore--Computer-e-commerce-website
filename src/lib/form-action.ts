import "server-only";
import { z } from "zod";
import { AppError } from "@/server/errors";

export type ActionState = {
  ok?: boolean;
  message?: string;
  fieldErrors?: Record<string, string[]>;
  /** Submitted text values, so the form can be re-filled after an error. */
  values?: Record<string, string>;
};

/** Text fields of a FormData as a plain object (files and action metadata dropped). */
export function textFields(formData: FormData): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value === "string" && !key.startsWith("$ACTION")) fields[key] = value;
  }
  return fields;
}

/**
 * Validates `raw` with `schema`, then runs `run`. Never throws for expected failures:
 * validation problems and AppErrors come back as an ActionState for the form to show.
 * Call redirect()/revalidatePath() afterwards, outside this helper.
 */
export async function submit<S extends z.ZodType>(
  schema: S,
  raw: unknown,
  values: Record<string, string>,
  run: (input: z.output<S>) => Promise<unknown>,
  extraFieldErrors: Record<string, string[]> = {},
): Promise<ActionState> {
  const parsed = schema.safeParse(raw);
  const fieldErrors = {
    ...(parsed.success ? {} : z.flattenError(parsed.error as z.ZodError).fieldErrors),
    ...extraFieldErrors,
  } as Record<string, string[]>;

  if (!parsed.success || Object.keys(extraFieldErrors).length > 0) {
    return { message: "Please fix the highlighted fields", fieldErrors, values };
  }

  try {
    await run(parsed.data);
    return { ok: true };
  } catch (error) {
    if (error instanceof AppError) return { message: error.message, values };
    console.error(error);
    return { message: "Something went wrong. Please try again.", values };
  }
}

/** Runs a mutation that has no form (e.g. delete); returns an error message or null. */
export async function attempt(run: () => Promise<unknown>): Promise<string | null> {
  try {
    await run();
    return null;
  } catch (error) {
    if (error instanceof AppError) return error.message;
    console.error(error);
    return "Something went wrong. Please try again.";
  }
}
