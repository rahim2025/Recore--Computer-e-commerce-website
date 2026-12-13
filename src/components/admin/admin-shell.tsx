import type { ReactNode } from "react";
import { logoutAction } from "@/app/admin/(panel)/actions";
import { requireAdmin } from "@/lib/auth";
import { Sidebar } from "./sidebar";

/** Guards the admin panel and renders its chrome. Must render inside <Suspense>. */
export async function AdminShell({ children }: { children: ReactNode }) {
  const admin = await requireAdmin();

  return (
    <div className="min-h-screen lg:flex">
      <Sidebar adminName={admin.name} logoutAction={logoutAction} />
      <main className="min-w-0 flex-1">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</div>
      </main>
    </div>
  );
}
