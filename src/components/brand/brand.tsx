import Image from "next/image";
import { cn } from "@/lib/cn";

// Both files are already sized for their display slots, so they skip the image optimizer.

/** The square R emblem, for tight spots like the admin sidebar. */
export function BrandMark({ size = 36, className }: { size?: number; className?: string }) {
  return (
    <Image
      src="/brand/recore-mark.webp"
      alt="ReCore"
      width={size}
      height={size}
      unoptimized
      className={cn("shrink-0 rounded-lg", className)}
    />
  );
}

/** The "ReCore" wordmark on its dark tile, for the storefront header. */
export function BrandWordmark({ height = 40, className }: { height?: number; className?: string }) {
  return (
    <Image
      src="/brand/recore-wordmark.webp"
      alt="ReCore"
      width={Math.round((560 / 109) * height)}
      height={height}
      unoptimized
      priority
      className={cn("rounded-xl", className)}
    />
  );
}
