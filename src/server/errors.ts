export class AppError extends Error {
  constructor(
    message: string,
    readonly status: number = 400,
  ) {
    super(message);
    this.name = new.target.name;
  }
}

export class NotFoundError extends AppError {
  constructor(what = "Resource") {
    super(`${what} not found`, 404);
  }
}

export class ConflictError extends AppError {
  constructor(message: string) {
    super(message, 409);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = "Authentication required") {
    super(message, 401);
  }
}

export class ForbiddenError extends AppError {
  constructor(message = "Not allowed") {
    super(message, 403);
  }
}

/**
 * Runs a write and translates common Prisma failures into AppErrors so that
 * callers only ever deal with expected, user-presentable errors.
 */
export async function guardWrite<T>(
  operation: () => Promise<T>,
  messages: { conflict: string; notFound: string },
): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    if (isUniqueViolation(error)) throw new ConflictError(messages.conflict);
    if (isRecordMissing(error)) throw new NotFoundError(messages.notFound);
    throw error;
  }
}

/** Prisma unique-constraint violation, detected without importing Prisma types. */
export function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code: unknown }).code === "P2002"
  );
}

/** Prisma "record not found" (update/delete of a missing row). */
export function isRecordMissing(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code: unknown }).code === "P2025"
  );
}
