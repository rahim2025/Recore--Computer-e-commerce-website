import { MAX_IMAGE_DIMENSION, TARGET_IMAGE_BYTES } from "@/server/validation/image-rules";

const QUALITIES = [0.85, 0.75, 0.65];

function toBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Could not encode the image"))), type, quality);
  });
}

async function encode(bitmap: ImageBitmap, scale: number, quality: number): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is not available");
  context.imageSmoothingQuality = "high";
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

  const webp = await toBlob(canvas, "image/webp", quality);
  if (webp.type === "image/webp") return webp;

  // Some browsers cannot write WebP. Use JPEG, on white because JPEG has no transparency.
  context.globalCompositeOperation = "destination-over";
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  return toBlob(canvas, "image/jpeg", quality);
}

/**
 * Shrinks a picked photo in the browser so several fit in one request (Vercel caps the body
 * at 4.5 MB). Images that are already small enough are returned untouched.
 */
export async function compressImage(file: File): Promise<File> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  try {
    const longest = Math.max(bitmap.width, bitmap.height);
    if (longest <= MAX_IMAGE_DIMENSION && file.size <= TARGET_IMAGE_BYTES) return file;

    let scale = Math.min(1, MAX_IMAGE_DIMENSION / longest);
    for (let attempt = 0; attempt < 4; attempt++, scale *= 0.75) {
      for (const quality of QUALITIES) {
        const blob = await encode(bitmap, scale, quality);
        if (blob.size <= TARGET_IMAGE_BYTES) {
          const extension = blob.type === "image/webp" ? "webp" : "jpg";
          const name = `${file.name.replace(/\.[^.]*$/, "")}.${extension}`;
          return new File([blob], name, { type: blob.type });
        }
      }
    }
    throw new Error("Could not compress the image enough");
  } finally {
    bitmap.close();
  }
}
