import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** White panel. With a `title` it gets a header row; `padded={false}` lets tables run edge to edge. */
export function Card({
  title,
  description,
  action,
  padded = true,
  className,
  children,
}: {
  title?: string;
  description?: string;
  action?: ReactNode;
  padded?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={cn("rounded-2xl border border-slate-200 bg-white shadow-sm", className)}>
      {title && (
        <header className="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
            {description && <p className="mt-0.5 text-xs text-slate-500">{description}</p>}
          </div>
          {action}
        </header>
      )}
      <div className={cn(padded && "space-y-4 p-5")}>{children}</div>
    </section>
  );
}
