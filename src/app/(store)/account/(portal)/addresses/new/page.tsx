import type { Metadata } from "next";
import { AccountHeading, AccountSection } from "@/components/store/account/account-section";
import { AddressForm } from "@/components/store/account/address-form";
import { requireUser } from "@/lib/auth";
import { createAddressAction } from "../../../actions";

export const metadata: Metadata = { title: "Add address" };
export const instant = false;

export default async function NewAddressPage() {
  const user = await requireUser("/account/addresses/new");

  return (
    <>
      <AccountHeading title="Add address" description="Where should we deliver your orders?" />
      <AccountSection>
        <AddressForm
          action={createAddressAction}
          initial={{ label: "", recipient: user.name, phone: user.phone ?? "", address: "", city: "", area: "dhaka", isDefault: false }}
          submitLabel="Save address"
        />
      </AccountSection>
    </>
  );
}
