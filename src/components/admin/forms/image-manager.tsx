"use client";

import { ImagePlus, Link2, Star, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState, type DragEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/form";
import { cn } from "@/lib/cn";
import {
  ALLOWED_IMAGE_TYPES,
  MAX_IMAGE_BYTES,
  MAX_PRODUCT_IMAGES,
  MAX_UPLOADS_PER_REQUEST,
} from "@/server/validation/image-rules";

type PendingUpload = { id: number; file: File; preview: string };

function isHttpUrl(value: string) {
  try {
    const { protocol } = new URL(value);
    return protocol === "http:" || protocol === "https:";
  } catch {
    return false;
  }
}

/** Mirrors the pending uploads into the real <input type="file"> so they are sent with the form. */
function writeFiles(input: HTMLInputElement | null, uploads: PendingUpload[]) {
  if (!input) return;
  const transfer = new DataTransfer();
  uploads.forEach(({ file }) => transfer.items.add(file));
  input.files = transfer.files;
}

const tileClass = "group relative aspect-square overflow-hidden rounded-xl border bg-slate-50";
const overlayButton =
  "flex size-7 items-center justify-center rounded-full bg-white/95 text-slate-700 shadow transition hover:bg-white hover:text-red-600";

/**
 * Product image editor. Saved images and newly picked files are shown as large tiles;
 * picked files get an instant local preview and are uploaded when the form is saved.
 * The saved list is submitted as a hidden `images` field (one URL per line).
 */
export function ImageManager({
  initialUrls,
  errors,
  uploadEnabled,
}: {
  initialUrls: string[];
  errors?: string[];
  uploadEnabled: boolean;
}) {
  const [urls, setUrls] = useState(initialUrls);
  const [pending, setPending] = useState<PendingUpload[]>([]);
  const [draft, setDraft] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const pendingRef = useRef<PendingUpload[]>([]);
  const nextId = useRef(0);

  const total = urls.length + pending.length;
  const canAdd = total < MAX_PRODUCT_IMAGES;

  // React resets the form after every submit, which would empty the file input while the
  // previews are still on screen. Put the files back so a failed save does not lose them.
  useEffect(() => {
    const form = inputRef.current?.form;
    if (!form) return;
    const restore = () => setTimeout(() => writeFiles(inputRef.current, pendingRef.current), 0);
    form.addEventListener("reset", restore);
    return () => form.removeEventListener("reset", restore);
  }, []);

  useEffect(
    () => () => pendingRef.current.forEach(({ preview }) => URL.revokeObjectURL(preview)),
    [],
  );

  function commit(next: PendingUpload[]) {
    pendingRef.current = next;
    setPending(next);
    writeFiles(inputRef.current, next);
  }

  function addFiles(files: File[]) {
    if (!uploadEnabled || files.length === 0) return;
    const accepted: PendingUpload[] = [];
    let message: string | null = null;

    for (const file of files) {
      if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
        message = `${file.name}: use a JPG, PNG, WebP or AVIF image`;
      } else if (file.size > MAX_IMAGE_BYTES) {
        message = `${file.name} is larger than ${MAX_IMAGE_BYTES / 1024 / 1024} MB`;
      } else if (pendingRef.current.length + accepted.length >= MAX_UPLOADS_PER_REQUEST) {
        message = `You can upload up to ${MAX_UPLOADS_PER_REQUEST} images per save`;
        break;
      } else if (urls.length + pendingRef.current.length + accepted.length >= MAX_PRODUCT_IMAGES) {
        message = `A product can have at most ${MAX_PRODUCT_IMAGES} images`;
        break;
      } else {
        accepted.push({ id: nextId.current++, file, preview: URL.createObjectURL(file) });
      }
    }

    setNotice(message);
    commit([...pendingRef.current, ...accepted]);
  }

  function removePending(id: number) {
    const target = pendingRef.current.find((upload) => upload.id === id);
    if (target) URL.revokeObjectURL(target.preview);
    commit(pendingRef.current.filter((upload) => upload.id !== id));
    setNotice(null);
  }

  function addUrl() {
    const value = draft.trim();
    if (!value) return;
    if (!isHttpUrl(value)) return setNotice("Enter a valid http(s) image URL");
    if (urls.includes(value)) return setNotice("That image is already in the list");
    if (!canAdd) return setNotice(`A product can have at most ${MAX_PRODUCT_IMAGES} images`);
    setUrls([...urls, value]);
    setDraft("");
    setNotice(null);
  }

  function onDrop(event: DragEvent) {
    event.preventDefault();
    setDragging(false);
    addFiles(Array.from(event.dataTransfer.files));
  }

  return (
    <div
      className="space-y-4"
      onDragOver={(event) => {
        if (!uploadEnabled) return;
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false);
      }}
      onDrop={onDrop}
    >
      <input type="hidden" name="images" value={urls.join("\n")} />
      <input
        ref={inputRef}
        type="file"
        name="imageFiles"
        multiple
        accept={ALLOWED_IMAGE_TYPES.join(",")}
        className="hidden"
        onChange={(event) => addFiles(Array.from(event.target.files ?? []))}
      />

      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        {urls.map((url, index) => (
          <li key={url} className={cn(tileClass, index === 0 ? "border-brand-500 ring-2 ring-brand-500/20" : "border-slate-200")}>
            <Image src={url} alt="" fill sizes="240px" unoptimized className="object-contain p-2" />
            {index === 0 && (
              <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-brand-600 px-2 py-0.5 text-xs font-medium text-white shadow">
                <Star className="size-3 fill-current" />
                Main
              </span>
            )}
            <div className="absolute right-2 top-2">
              <button
                type="button"
                onClick={() => setUrls(urls.filter((u) => u !== url))}
                aria-label="Remove image"
                title="Remove image"
                className={overlayButton}
              >
                <X className="size-4" />
              </button>
            </div>
            {index !== 0 && (
              <button
                type="button"
                onClick={() => setUrls([url, ...urls.filter((u) => u !== url)])}
                className="absolute inset-x-2 bottom-2 rounded-lg bg-white/95 py-1.5 text-xs font-medium text-slate-700 opacity-0 shadow transition hover:bg-white group-hover:opacity-100 focus-visible:opacity-100 max-sm:opacity-100"
              >
                Make main
              </button>
            )}
          </li>
        ))}

        {pending.map((upload) => (
          <li key={upload.id} className={cn(tileClass, "border-amber-400 ring-2 ring-amber-400/20")}>
            {/* eslint-disable-next-line @next/next/no-img-element -- blob: preview of a local file */}
            <img src={upload.preview} alt="" className="size-full object-contain p-2" />
            <span className="absolute left-2 top-2 rounded-full bg-amber-500 px-2 py-0.5 text-xs font-medium text-white shadow">
              New · uploads on save
            </span>
            <div className="absolute right-2 top-2">
              <button
                type="button"
                onClick={() => removePending(upload.id)}
                aria-label="Discard this upload"
                title="Discard"
                className={overlayButton}
              >
                <X className="size-4" />
              </button>
            </div>
          </li>
        ))}

        {uploadEnabled && canAdd && (
          <li>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className={cn(
                "flex aspect-square w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-3 text-center transition",
                dragging
                  ? "border-brand-500 bg-brand-50 text-brand-700"
                  : "border-slate-300 bg-slate-50/50 text-slate-500 hover:border-brand-400 hover:bg-brand-50/50 hover:text-brand-600",
              )}
            >
              <ImagePlus className="size-8" />
              <span className="text-sm font-medium">{dragging ? "Drop to add" : "Add images"}</span>
              <span className="text-xs text-slate-400">Click or drag &amp; drop</span>
            </button>
          </li>
        )}
      </ul>

      {!uploadEnabled && (
        <p className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-500">
          Uploading is off until the CLOUDINARY_* variables are set. You can still add images by URL below.
        </p>
      )}

      <div>
        <label htmlFor="image-url" className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-700">
          <Link2 className="size-4 text-slate-400" />
          Add an image by URL
        </label>
        <div className="flex gap-2">
          <Input
            id="image-url"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                addUrl();
              }
            }}
            placeholder="https://…"
          />
          <Button type="button" variant="secondary" onClick={addUrl}>
            Add
          </Button>
        </div>
      </div>

      {notice && <p className="text-xs font-medium text-red-600">{notice}</p>}
      {errors?.map((error) => (
        <p key={error} className="text-xs font-medium text-red-600">
          {error}
        </p>
      ))}
      <p className="text-xs text-slate-500">
        {total}/{MAX_PRODUCT_IMAGES} images · JPG, PNG, WebP or AVIF up to {MAX_IMAGE_BYTES / 1024 / 1024} MB. The first
        image is shown in the shop. Removed images are deleted when you save.
      </p>
    </div>
  );
}
