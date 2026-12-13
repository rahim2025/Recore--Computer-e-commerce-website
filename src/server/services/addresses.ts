import { prisma } from "../db";
import { ConflictError, NotFoundError } from "../errors";
import { MAX_ADDRESSES, type AddressInput } from "../validation/address";
import type { DeliveryArea } from "../utils/shipping";

const select = {
  id: true,
  label: true,
  recipient: true,
  phone: true,
  address: true,
  city: true,
  area: true,
  isDefault: true,
} as const;

export type SavedAddress = {
  id: string;
  label: string;
  recipient: string;
  phone: string;
  address: string;
  city: string;
  area: DeliveryArea;
  isDefault: boolean;
};

// `area` is stored as text; anything unexpected falls back to the higher delivery fee.
const toSaved = (row: Omit<SavedAddress, "area"> & { area: string }): SavedAddress => ({
  ...row,
  area: row.area === "dhaka" ? "dhaka" : "outside",
});

/** The customer's addresses, default first. */
export async function listAddresses(userId: string): Promise<SavedAddress[]> {
  const rows = await prisma.address.findMany({
    where: { userId },
    orderBy: [{ isDefault: "desc" }, { createdAt: "asc" }],
    select,
  });
  return rows.map(toSaved);
}

export async function getAddress(userId: string, id: string): Promise<SavedAddress> {
  const row = await prisma.address.findFirst({ where: { id, userId }, select });
  if (!row) throw new NotFoundError("Address");
  return toSaved(row);
}

export async function createAddress(userId: string, input: AddressInput) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.address.count({ where: { userId } });
    if (existing >= MAX_ADDRESSES) {
      throw new ConflictError(`You can save up to ${MAX_ADDRESSES} addresses. Delete one to add another.`);
    }
    // The first address is always the default.
    const makeDefault = input.isDefault || existing === 0;
    if (makeDefault) await tx.address.updateMany({ where: { userId }, data: { isDefault: false } });
    return tx.address.create({ data: { ...input, userId, isDefault: makeDefault }, select });
  });
}

export async function updateAddress(userId: string, id: string, input: AddressInput) {
  await prisma.$transaction(async (tx) => {
    const current = await tx.address.findFirst({ where: { id, userId }, select: { isDefault: true } });
    if (!current) throw new NotFoundError("Address");
    // An address that is already the default stays the default.
    const makeDefault = input.isDefault || current.isDefault;
    if (makeDefault) await tx.address.updateMany({ where: { userId, id: { not: id } }, data: { isDefault: false } });
    await tx.address.update({ where: { id }, data: { ...input, isDefault: makeDefault } });
  });
}

export async function setDefaultAddress(userId: string, id: string) {
  await prisma.$transaction(async (tx) => {
    const owned = await tx.address.count({ where: { id, userId } });
    if (!owned) throw new NotFoundError("Address");
    await tx.address.updateMany({ where: { userId }, data: { isDefault: false } });
    await tx.address.update({ where: { id }, data: { isDefault: true } });
  });
}

export async function deleteAddress(userId: string, id: string) {
  await prisma.$transaction(async (tx) => {
    const target = await tx.address.findFirst({ where: { id, userId }, select: { isDefault: true } });
    if (!target) throw new NotFoundError("Address");
    await tx.address.delete({ where: { id } });
    if (target.isDefault) {
      // Promote the oldest remaining address so the account always has a default.
      const next = await tx.address.findFirst({ where: { userId }, orderBy: { createdAt: "asc" }, select: { id: true } });
      if (next) await tx.address.update({ where: { id: next.id }, data: { isDefault: true } });
    }
  });
}
