import { MapPin, Pencil, Plus } from "lucide-react";
import type { Metadata } from "next";
import { DeleteButton } from "@/components/admin/delete-button";
import { AccountHeading } from "@/components/store/account/account-section";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Alert } from "@/components/ui/form";
import { requireUser } from "@/lib/auth";
import { listAddresses } from "@/server/services/addresses";
import { DELIVERY_AREAS } from "@/server/utils/shipping";
import { MAX_ADDRESSES } from "@/server/validation/address";
import { deleteAddressAction, setDefaultAddressAction } from "../../actions";

export const metadata: Metadata = { title: "Addresses" };
export const instant = false;

export default async function AddressesPage({ searchParams }: PageProps<"/account/addresses">) {
  const user = await requireUser("/account/addresses");
  const params = await searchParams;
  const error = typeof params.error === "string" ? params.error : undefined;
  const addresses = await listAddresses(user.id);
  const full = addresses.length >= MAX_ADDRESSES;

  return (
    <>
      <AccountHeading
        title="Addresses"
        description={`Save up to ${MAX_ADDRESSES} delivery addresses to check out faster.`}
        action={
          full ? undefined : (
            <ButtonLink href="/account/addresses/new">
              <Plus className="size-4" /> Add address
            </ButtonLink>
          )
        }
      />

      {error && (
        <div className="mb-4">
          <Alert>{error}</Alert>
        </div>
      )}

      {addresses.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-slate-300 bg-white py-14 text-center">
          <MapPin className="size-9 text-slate-300" />
          <p className="mt-3 font-medium text-slate-700">No saved addresses</p>
          <p className="mt-1 text-sm text-slate-500">Add your home or office address for faster checkout.</p>
          <ButtonLink href="/account/addresses/new" className="mt-4">
            Add your first address
          </ButtonLink>
        </div>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {addresses.map((address) => (
            <li key={address.id} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <h2 className="font-semibold text-slate-900">{address.label}</h2>
                  {address.isDefault && <Badge tone="brand">Default</Badge>}
                </div>
                <div className="flex items-center">
                  <ButtonLink href={`/account/addresses/${address.id}`} variant="ghost" size="icon" aria-label="Edit address" title="Edit">
                    <Pencil className="size-4" />
                  </ButtonLink>
                  <form action={deleteAddressAction.bind(null, address.id)}>
                    <DeleteButton confirmMessage={`Delete the "${address.label}" address?`} />
                  </form>
                </div>
              </div>
              <div className="mt-3 flex-1 text-sm text-slate-600">
                <p className="font-medium text-slate-800">{address.recipient}</p>
                <p>{address.phone}</p>
                <p className="mt-1">
                  {address.address}, {address.city}
                </p>
                <p className="mt-1 text-xs text-slate-400">{DELIVERY_AREAS[address.area].label}</p>
              </div>
              {!address.isDefault && (
                <form action={setDefaultAddressAction.bind(null, address.id)} className="mt-4">
                  <Button type="submit" variant="secondary" size="sm">
                    Make default
                  </Button>
                </form>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
