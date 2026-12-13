import type { Metadata } from "next";
import { AccountHeading, AccountSection } from "@/components/store/account/account-section";
import { ProfileForm } from "@/components/store/account/account-forms";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Profile" };
export const instant = false;

export default async function ProfilePage() {
  const user = await requireUser("/account/profile");

  return (
    <>
      <AccountHeading title="Profile" description="Your personal details." />
      <AccountSection>
        <ProfileForm
          initial={{
            name: user.name,
            phone: user.phone,
            email: user.email,
            dateOfBirth: user.dateOfBirth?.toISOString().slice(0, 10) ?? "",
            gender: user.gender ?? "",
          }}
        />
      </AccountSection>
    </>
  );
}
