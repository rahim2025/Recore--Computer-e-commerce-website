import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AccountHeading, AccountSection } from "@/components/store/account/account-section";
import { AddressForm } from "@/components/store/account/address-form";
import { requireUser } from "@/lib/auth";
import { NotFoundError } from "@/server/errors";
import { getAddress } from "@/server/services/addresses";
import { updateAddressAction } from "../../../actions";

export const metadata: Metadata = { title: "Edit address" };
export const instant = false;

export default async function EditAddressPage({ params }: PageProps<"/account/addresses/[id]">) {
  const { id } = await params;
  const user = await requireUser(`/account/addresses/${id}`);
  const address = await getAddress(user.id, id).catch((error) => {
    if (error instanceof NotFoundError) notFound();
    throw error;
  });

  return (
    <>
      <AccountHeading title="Edit address" description={address.label} />
      <AccountSection>
        <AddressForm
          action={updateAddressAction.bind(null, id)}
          initial={address}
          lockDefault={address.isDefault}
          submitLabel="Save changes"
        />
      </AccountSection>
    </>
  );
}
