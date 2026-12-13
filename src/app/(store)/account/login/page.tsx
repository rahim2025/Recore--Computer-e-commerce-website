import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/store/account/auth-forms";
import { getCurrentUser } from "@/lib/auth";
import { safeNextPath } from "@/server/utils/safe-redirect";

export const metadata: Metadata = { title: "Sign in" };
export const instant = false;

export default async function LoginPage({ searchParams }: PageProps<"/account/login">) {
  const next = safeNextPath((await searchParams).next);
  if (await getCurrentUser()) redirect(next ?? "/account");

  return (
    <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
      <h1 className="text-2xl font-bold tracking-tight text-slate-900">Sign in</h1>
      <p className="mt-1 text-sm text-slate-500">Welcome back. Sign in to see your orders.</p>
      <div className="mt-6">
        <LoginForm next={next ?? undefined} />
      </div>
      <p className="mt-6 text-center text-sm text-slate-500">
        New here?{" "}
        <Link
          href={next ? `/account/register?next=${encodeURIComponent(next)}` : "/account/register"}
          className="font-medium text-brand-600 hover:underline"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}
