import { createHash } from "node:crypto";
import { env } from "../config";
import { AppError } from "../errors";
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_BYTES, MAX_UPLOADS_PER_REQUEST } from "../validation/image-rules";

const FOLDER = "computer-shop/products";

export function isImageUploadConfigured(): boolean {
  return env.cloudinary() !== null;
}

function assertValidImage(file: File) {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    throw new AppError(`${file.name}: only JPG, PNG, WebP or AVIF images are allowed`);
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new AppError(`${file.name}: image must be 1 MB or smaller`);
  }
}

async function uploadOne(file: File, config: NonNullable<ReturnType<typeof env.cloudinary>>) {
  const timestamp = String(Math.floor(Date.now() / 1000));
  // Cloudinary signs the alphabetically sorted params (excluding file/api_key) plus the secret.
  const signature = createHash("sha1")
    .update(`folder=${FOLDER}&timestamp=${timestamp}${config.apiSecret}`)
    .digest("hex");

  const body = new FormData();
  body.set("file", file);
  body.set("api_key", config.apiKey);
  body.set("timestamp", timestamp);
  body.set("folder", FOLDER);
  body.set("signature", signature);

  const response = await fetch(`https://api.cloudinary.com/v1_1/${config.cloudName}/image/upload`, {
    method: "POST",
    body,
  });
  if (!response.ok) throw new AppError(`Image upload failed for ${file.name}`, 502);

  const result = (await response.json()) as { secure_url?: string };
  if (!result.secure_url) throw new AppError(`Image upload failed for ${file.name}`, 502);
  return result.secure_url;
}

/**
 * Extracts the public_id from a delivery URL we produced, e.g.
 * https://res.cloudinary.com/<cloud>/image/upload/v123/folder/name.jpg -> "folder/name".
 * Returns null for URLs from other hosts/accounts or with transformations, so we never
 * try to delete something that is not an untouched upload of ours.
 */
export function publicIdFromUrl(url: string, cloudName: string): string | null {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  if (parsed.protocol !== "https:" || parsed.hostname !== "res.cloudinary.com") return null;

  const match = parsed.pathname.match(/^\/([^/]+)\/image\/upload\/v\d+\/(.+)\.[A-Za-z0-9]+$/);
  if (!match || match[1] !== cloudName) return null;

  try {
    return decodeURIComponent(match[2]);
  } catch {
    return null;
  }
}

async function destroyOne(publicId: string, config: NonNullable<ReturnType<typeof env.cloudinary>>) {
  const timestamp = String(Math.floor(Date.now() / 1000));
  const signature = createHash("sha1")
    .update(`invalidate=true&public_id=${publicId}&timestamp=${timestamp}${config.apiSecret}`)
    .digest("hex");

  const body = new FormData();
  body.set("public_id", publicId);
  body.set("invalidate", "true");
  body.set("api_key", config.apiKey);
  body.set("timestamp", timestamp);
  body.set("signature", signature);

  const response = await fetch(`https://api.cloudinary.com/v1_1/${config.cloudName}/image/destroy`, {
    method: "POST",
    body,
  });
  if (!response.ok) throw new Error(`Cloudinary destroy failed (${response.status}) for ${publicId}`);
}

/**
 * Best-effort removal of uploaded images from Cloudinary. Never throws: a failed cleanup
 * must not undo or block the product change that triggered it; it is only logged.
 */
export async function deleteUploadedImages(urls: string[]): Promise<void> {
  const config = env.cloudinary();
  if (!config || urls.length === 0) return;

  const publicIds = urls.map((url) => publicIdFromUrl(url, config.cloudName)).filter((id): id is string => id !== null);
  const results = await Promise.allSettled(publicIds.map((id) => destroyOne(id, config)));
  for (const result of results) {
    if (result.status === "rejected") console.warn(result.reason);
  }
}

/** Uploads images to Cloudinary and returns their HTTPS URLs, in order. */
export async function uploadImages(files: File[]): Promise<string[]> {
  if (files.length === 0) return [];
  const config = env.cloudinary();
  if (!config) {
    throw new AppError("Image upload is not configured. Set the CLOUDINARY_* variables or paste image URLs.");
  }
  if (files.length > MAX_UPLOADS_PER_REQUEST) {
    throw new AppError(`Upload at most ${MAX_UPLOADS_PER_REQUEST} images at a time`);
  }
  files.forEach(assertValidImage);
  return Promise.all(files.map((file) => uploadOne(file, config)));
}
