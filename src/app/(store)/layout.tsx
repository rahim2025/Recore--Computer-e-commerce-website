import { Suspense } from "react";
import { CategoryNav, SiteHeaderShell } from "@/components/store/header";
import { SiteFooter } from "@/components/store/footer";

// The header reads categories from the database on each request.
export const instant = false;

export default function StoreLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <SiteHeaderShell>
        <Suspense fallback={<div className="h-11 border-t border-slate-100" />}>
          <CategoryNav />
        </Suspense>
      </SiteHeaderShell>
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">{children}</main>
      <SiteFooter />
    </>
  );
}
