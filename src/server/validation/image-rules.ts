/** Image limits shared by the upload service and the admin form (pure constants, safe for the client). */
export const MAX_PRODUCT_IMAGES = 10;
/** Largest photo the admin can pick. It is compressed in the browser before it is sent. */
export const MAX_SOURCE_IMAGE_BYTES = 25 * 1024 * 1024;
/** Largest file the server accepts. 4 of these stay under Vercel's 4.5 MB request limit. */
export const MAX_IMAGE_BYTES = 1_000_000;
/** What the browser compresses to, and the longest side it keeps. */
export const TARGET_IMAGE_BYTES = 900_000;
export const MAX_IMAGE_DIMENSION = 1600;
export const MAX_UPLOADS_PER_REQUEST = 4;
export const ALLOWED_IMAGE_TYPES: readonly string[] = ["image/jpeg", "image/png", "image/webp", "image/avif"];
