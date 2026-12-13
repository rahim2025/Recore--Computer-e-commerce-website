"use client";

import { LayoutDashboard, LogOut, MapPin, Package, ShieldCheck, User } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

const links = [
  { href: "/account", label: "Overview", icon: LayoutDashboard },
  { href: "/account/orders", label: "My orders", icon: Package },
  { href: "/account/profile", label: "Profile", icon: User },
  { href: "/account/addresses", label: "Addresses", icon: MapPin },
  { href: "/account/security", label: "Security", icon: ShieldCheck },
];

type Props = {
  name: string;
  email: string;
  isAdmin: boolean;
  logoutAction: () => Promise<void>;
};

export function AccountNav({ name, email, isAdmin, logoutAction }: Props) {
  const pathname = usePathname();
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  return (
    <aside className="min-w-0 lg:sticky lg:top-28 lg:self-start">
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="hidden items-center gap-3 border-b border-slate-100 p-5 lg:flex">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-brand-600 text-sm font-semibold text-white">
            {initials}
          </span>
          <div className="min-w-0">
            <p className="truncate font-semibold text-slate-900">{name}</p>
            <p className="truncate text-xs text-slate-500">{email}</p>
          </div>
        </div>

        <nav aria-label="Account" className="flex gap-1 overflow-x-auto p-2 lg:flex-col lg:overflow-visible">
          {links.map(({ href, label, icon: Icon }) => {
            const active = href === "/account" ? pathname === href : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition",
                  active ? "bg-brand-50 text-brand-700" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900",
                )}
              >
                <Icon className={cn("size-4.5", active ? "text-brand-600" : "text-slate-400")} />
                {label}
              </Link>
            );
          })}
          {isAdmin && (
            <Link
              href="/admin"
              className="flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
            >
              <ShieldCheck className="size-4.5 text-slate-400" />
              Admin panel
            </Link>
          )}
        </nav>

        <form action={logoutAction} className="hidden border-t border-slate-100 p-2 lg:block">
          <button
            type="submit"
            className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-red-50 hover:text-red-600"
          >
            <LogOut className="size-4.5 text-slate-400" />
            Sign out
          </button>
        </form>
      </div>
      <form action={logoutAction} className="mt-3 lg:hidden">
        <button type="submit" className="flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-red-600">
          <LogOut className="size-4" />
          Sign out
        </button>
      </form>
    </aside>
  );
}
