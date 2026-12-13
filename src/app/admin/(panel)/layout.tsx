import { Suspense } from "react";
import { AdminShell } from "@/components/admin/admin-shell";

// Every admin page reads the session cookie at request time, so none can be prerendered.
export const instant = false;

export default function PanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-neutral-500">Loading…</div>}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}
