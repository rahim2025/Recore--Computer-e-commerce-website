import { PackageCheck, ShieldCheck, Zap } from "lucide-react";
import type { Metadata } from "next";
import { BrandMark } from "@/components/brand/brand";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign in" };

const highlights = [
  { icon: PackageCheck, text: "Manage products, stock and pricing in one place" },
  { icon: Zap, text: "Upload images and publish in seconds" },
  { icon: ShieldCheck, text: "Private, admin-only access" },
];

export default function LoginPage() {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden bg-navy-900 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute -left-24 -top-24 size-96 rounded-full bg-brand-600/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -right-24 size-96 rounded-full bg-brand-600/30 blur-3xl" />

        <div className="relative flex items-center gap-3">
          <BrandMark size={40} className="rounded-xl shadow-lg shadow-blue-950/50" />
          <span className="text-lg font-semibold tracking-tight">ReCore Admin</span>
        </div>

        <div className="relative max-w-md">
          <h2 className="text-4xl font-semibold leading-tight tracking-tight">Run ReCore with confidence.</h2>
          <ul className="mt-8 space-y-4">
            {highlights.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-slate-300">
                <span className="flex size-8 items-center justify-center rounded-lg bg-white/10">
                  <Icon className="size-4 text-brand-300" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-sm text-slate-500">Laptops · Desktops · Components · Accessories</p>
      </aside>

      <main className="flex items-center justify-center bg-slate-50 p-6">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-2.5 lg:hidden">
            <BrandMark size={36} />
            <span className="text-base font-semibold tracking-tight text-slate-900">ReCore Admin</span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Welcome back</h1>
          <p className="mb-8 mt-1 text-sm text-slate-500">Sign in to manage your products and orders.</p>
          <LoginForm />
        </div>
      </main>
    </div>
  );
}
