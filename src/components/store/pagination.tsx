import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/cn";

type Props = {
  page: number;
  pages: number;
  /** Builds the link for a page number, keeping the current filters. */
  hrefFor: (page: number) => string;
};

/** Compact page list: first, last, and a window around the current page. */
function visiblePages(page: number, pages: number): Array<number | "gap"> {
  const wanted = new Set([1, pages, page - 1, page, page + 1].filter((n) => n >= 1 && n <= pages));
  const sorted = [...wanted].sort((a, b) => a - b);
  const result: Array<number | "gap"> = [];
  sorted.forEach((n, index) => {
    if (index > 0 && n - sorted[index - 1] > 1) result.push("gap");
    result.push(n);
  });
  return result;
}

const item = "flex size-9 items-center justify-center rounded-lg border text-sm font-medium transition";

export function Pagination({ page, pages, hrefFor }: Props) {
  if (pages <= 1) return null;

  return (
    <nav aria-label="Pagination" className="mt-8 flex items-center justify-center gap-1.5">
      {page > 1 && (
        <Link href={hrefFor(page - 1)} aria-label="Previous page" className={cn(item, "border-slate-200 bg-white hover:bg-slate-50")}>
          <ChevronLeft className="size-4" />
        </Link>
      )}
      {visiblePages(page, pages).map((entry, index) =>
        entry === "gap" ? (
          <span key={`gap-${index}`} className="px-1 text-slate-400">
            …
          </span>
        ) : (
          <Link
            key={entry}
            href={hrefFor(entry)}
            aria-current={entry === page ? "page" : undefined}
            className={cn(
              item,
              entry === page
                ? "border-brand-600 bg-brand-600 text-white"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
            )}
          >
            {entry}
          </Link>
        ),
      )}
      {page < pages && (
        <Link href={hrefFor(page + 1)} aria-label="Next page" className={cn(item, "border-slate-200 bg-white hover:bg-slate-50")}>
          <ChevronRight className="size-4" />
        </Link>
      )}
    </nav>
  );
}
