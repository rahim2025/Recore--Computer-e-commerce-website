import { prisma } from "../db";
import { hashPassword, verifyPassword } from "../auth/password";
import { AppError, ConflictError, NotFoundError, guardWrite } from "../errors";
import type { ChangePasswordInput, ProfileInput, RegisterInput } from "../validation/customer";

const accountSelect = {
  id: true,
  name: true,
  email: true,
  phone: true,
  role: true,
  dateOfBirth: true,
  gender: true,
} as const;

export async function registerCustomer(input: RegisterInput) {
  const passwordHash = await hashPassword(input.password);
  return guardWrite(
    () =>
      prisma.user.create({
        data: { name: input.name, email: input.email, phone: input.phone, passwordHash, role: "CUSTOMER" },
        select: accountSelect,
      }),
    {
      conflict: "An account with this email or mobile number already exists. Try signing in instead.",
      notFound: "Account not found",
    },
  );
}

export function getAccount(userId: string) {
  return prisma.user.findUnique({ where: { id: userId }, select: accountSelect });
}

export function updateProfile(userId: string, input: ProfileInput) {
  return guardWrite(
    () =>
      prisma.user.update({
        where: { id: userId },
        data: {
          name: input.name,
          phone: input.phone,
          gender: input.gender ?? null,
          dateOfBirth: input.dateOfBirth ? new Date(`${input.dateOfBirth}T00:00:00Z`) : null,
        },
        select: accountSelect,
      }),
    { conflict: "That mobile number is already used by another account", notFound: "Account not found" },
  );
}

export async function changePassword(userId: string, input: ChangePasswordInput) {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { passwordHash: true } });
  if (!user) throw new NotFoundError("Account");
  if (!(await verifyPassword(input.currentPassword, user.passwordHash))) {
    throw new AppError("Your current password is incorrect");
  }
  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash: await hashPassword(input.newPassword) },
  });
}

export function listCustomerOrders(userId: string) {
  return prisma.order.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 50,
    select: {
      id: true,
      number: true,
      status: true,
      total: true,
      createdAt: true,
      _count: { select: { items: true } },
    },
  });
}

/** Order counts and spend for the account overview. Cancelled orders are not counted as spend. */
export async function getOrderSummary(userId: string) {
  const grouped = await prisma.order.groupBy({
    by: ["status"],
    where: { userId },
    _count: { _all: true },
    _sum: { total: true },
  });
  let total = 0;
  let inProgress = 0;
  let spent = 0;
  for (const group of grouped) {
    total += group._count._all;
    if (group.status === "PENDING" || group.status === "CONFIRMED" || group.status === "SHIPPED") {
      inProgress += group._count._all;
    }
    if (group.status !== "CANCELLED") spent += group._sum.total ?? 0;
  }
  return { total, inProgress, spent };
}

/** Delivery details from the customer's most recent order, to pre-fill checkout. */
export function getLatestShipping(userId: string) {
  return prisma.order.findFirst({
    where: { userId },
    orderBy: { createdAt: "desc" },
    select: { address: true, city: true },
  });
}

/**
 * Attaches a guest order to an account. Whoever holds the order's private link (its
 * unguessable id) may claim it; each order can be claimed once.
 */
export async function claimOrder(userId: string, orderId: string) {
  const claimed = await prisma.order.updateMany({
    where: { id: orderId, userId: null },
    data: { userId },
  });
  if (claimed.count === 1) return;

  const exists = await prisma.order.count({ where: { id: orderId } });
  if (!exists) throw new NotFoundError("Order");
  throw new ConflictError("This order is already linked to an account.");
}
