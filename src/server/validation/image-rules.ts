/** Image limits shared by the upload service and the admin form (pure constants, safe for the client). */
export const MAX_PRODUCT_IMAGES = 10;
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const MAX_UPLOADS_PER_REQUEST = 4;
export const ALLOWED_IMAGE_TYPES: readonly string[] = ["image/jpeg", "image/png", "image/webp", "image/avif"];
