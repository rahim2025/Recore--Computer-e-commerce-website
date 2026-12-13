import type { OrderStatus, Prisma } from "@/generated/prisma/client";
import { prisma } from "../db";
import { ConflictError, NotFoundError } from "../errors";
import { effectivePrice } from "../utils/money";
import { canTransition, ORDER_STATUS_LABELS } from "../utils/order-status";
import { shippingFee } from "../utils/shipping";
import type { OrderListQuery, PlaceOrderInput } from "../validation/order";

export const ORDER_PAGE_SIZE = 20;

/** Merges repeated products so each is validated and decremented once. */
function mergeItems(items: PlaceOrderInput["items"]) {
  const quantities = new Map<string, number>();
  for (const item of items) quantities.set(item.productId, (quantities.get(item.productId) ?? 0) + item.quantity);
  return [...quantities].map(([productId, quantity]) => ({ productId, quantity }));
}

/**
 * Creates a guest order. Prices come from the database, never the client, and stock is
 * reserved with a conditional decrement so concurrent orders cannot oversell.
 */
export async function placeOrder(input: PlaceOrderInput, userId?: string) {
  const items = mergeItems(input.items);

  return prisma.$transaction(async (tx) => {
    const products = await tx.product.findMany({
      where: { id: { in: items.map((item) => item.productId) }, isActive: true },
      select: { id: true, name: true, price: true, salePrice: true },
    });
    const byId = new Map(products.map((product) => [product.id, product]));

    const lines = items.map((item) => {
      const product = byId.get(item.productId);
      if (!product) throw new ConflictError("An item in your cart is no longer available. Please review your cart.");
      return { product, quantity: item.quantity, unitPrice: effectivePrice(product) };
    });

    for (const { product, quantity } of lines) {
      const reserved = await tx.product.updateMany({
        where: { id: product.id, stock: { gte: quantity } },
        data: { stock: { decrement: quantity } },
      });
      if (reserved.count === 0) {
        throw new ConflictError(`Sorry, "${product.name}" does not have enough stock for ${quantity} unit(s).`);
      }
    }

    const subtotal = lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0);
    const fee = shippingFee(input.area);

    return tx.order.create({
      data: {
        userId: userId ?? null,
        customerName: input.customerName,
        phone: input.phone,
        email: input.email ?? null,
        address: input.address,
        city: input.city,
        paymentMethod: "COD",
        subtotal,
        shippingFee: fee,
        total: subtotal + fee,
        items: {
          create: lines.map((line) => ({
            productId: line.product.id,
            name: line.product.name,
            price: line.unitPrice,
            quantity: line.quantity,
          })),
        },
      },
      select: { id: true, number: true },
    });
  });
}

/** Public lookup by the unguessable order id (used for the confirmation page). */
export async function getOrder(id: string) {
  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: { orderBy: { name: "asc" } } },
  });
  if (!order) throw new NotFoundError("Order");
  return order;
}

export async function listOrders(query: OrderListQuery) {
  const numeric = query.q && /^#?\d{1,9}$/.test(query.q) ? Number(query.q.replace("#", "")) : undefined;
  const where: Prisma.OrderWhereInput = {
    ...(query.status && { status: query.status }),
    ...(query.q && {
      OR: [
        ...(numeric !== undefined ? [{ number: numeric }] : []),
        { phone: { contains: query.q } },
        { customerName: { contains: query.q, mode: "insensitive" as const } },
      ],
    }),
  };

  const [items, total] = await prisma.$transaction([
    prisma.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (query.page - 1) * ORDER_PAGE_SIZE,
      take: ORDER_PAGE_SIZE,
      include: { _count: { select: { items: true } } },
    }),
    prisma.order.count({ where }),
  ]);

  return { items, total, page: query.page, pages: Math.max(1, Math.ceil(total / ORDER_PAGE_SIZE)) };
}

export async function countOrdersByStatus() {
  const grouped = await prisma.order.groupBy({ by: ["status"], _count: { _all: true } });
  return new Map(grouped.map((group) => [group.status, group._count._all]));
}

export async function updateOrderStatus(id: string, next: OrderStatus) {
  await prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { id }, include: { items: true } });
    if (!order) throw new NotFoundError("Order");
    if (!canTransition(order.status, next)) {
      throw new ConflictError(
        `A ${ORDER_STATUS_LABELS[order.status].toLowerCase()} order cannot be marked ${ORDER_STATUS_LABELS[next].toLowerCase()}.`,
      );
    }

    // Move the status only if nobody changed it since we read it.
    const moved = await tx.order.updateMany({
      where: { id, status: order.status },
      data: {
        status: next,
        // Cash on delivery is collected when the order is delivered.
        ...(next === "DELIVERED" && order.paymentMethod === "COD" && { paymentStatus: "PAID" as const }),
      },
    });
    if (moved.count === 0) throw new ConflictError("This order was just updated. Reload and try again.");

    if (next === "CANCELLED") {
      for (const item of order.items) {
        await tx.product.update({ where: { id: item.productId }, data: { stock: { increment: item.quantity } } });
      }
    }
  });
}
