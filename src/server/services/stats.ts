import { prisma } from "../db";

const LOW_STOCK_THRESHOLD = 5;

export async function getDashboardStats() {
  const [products, activeProducts, categories, brands, pendingOrders, lowStock] =
    await prisma.$transaction([
      prisma.product.count(),
      prisma.product.count({ where: { isActive: true } }),
      prisma.category.count(),
      prisma.brand.count(),
      prisma.order.count({ where: { status: "PENDING" } }),
      prisma.product.findMany({
        where: { isActive: true, stock: { lte: LOW_STOCK_THRESHOLD } },
        orderBy: { stock: "asc" },
        take: 8,
        select: { id: true, name: true, stock: true },
      }),
    ]);

  return { products, activeProducts, categories, brands, pendingOrders, lowStock };
}
