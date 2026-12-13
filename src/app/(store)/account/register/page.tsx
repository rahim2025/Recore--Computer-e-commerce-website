import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { RegisterForm } from "@/components/store/account/auth-forms";
import { getCurrentUser } from "@/lib/auth";
import { safeNextPath } from "@/server/utils/safe-redirect";

export const metadata: Metadata = { title: "Create account" };
export const instant = false;

export default async function RegisterPage({ searchParams }: PageProps<"/account/register">) {
  const next = safeNextPath((await searchParams).next);
  if (await getCurrentUser()) redirect(next ?? "/account");

  return (
    <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
      <h1 className="text-2xl font-bold tracking-tight text-slate-900">Create your account</h1>
      <p className="mt-1 text-sm text-slate-500">Track orders and check out faster next time.</p>
      <div className="mt-6">
        <RegisterForm next={next ?? undefined} />
      </div>
      <p className="mt-6 text-center text-sm text-slate-500">
        Already have an account?{" "}
        <Link
          href={next ? `/account/login?next=${encodeURIComponent(next)}` : "/account/login"}
          className="font-medium text-brand-600 hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
