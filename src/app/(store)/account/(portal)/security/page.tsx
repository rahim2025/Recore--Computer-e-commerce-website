import type { Metadata } from "next";
import { AccountHeading, AccountSection } from "@/components/store/account/account-section";
import { PasswordForm } from "@/components/store/account/account-forms";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Security" };
export const instant = false;

export default async function SecurityPage() {
  await requireUser("/account/security");

  return (
    <>
      <AccountHeading title="Security" description="Change the password you use to sign in." />
      <AccountSection title="Change password">
        <PasswordForm />
      </AccountSection>
    </>
  );
}
