"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { attempt } from "@/lib/form-action";
import { refreshAdmin } from "@/lib/revalidate";
import { updateOrderStatus } from "@/server/services/orders";

const statusSchema = z.enum(["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"]);

export async function updateOrderStatusAction(id: string, status: string) {
  await requireAdmin();
  const parsed = statusSchema.safeParse(status);
  const error = parsed.success ? await attempt(() => updateOrderStatus(id, parsed.data)) : "Unknown status";
  refreshAdmin();
  redirect(error ? `/admin/orders/${id}?error=${encodeURIComponent(error)}` : `/admin/orders/${id}`);
}
