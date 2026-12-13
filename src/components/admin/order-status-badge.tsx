import type { OrderStatus } from "@/generated/prisma/client";
import { Badge } from "@/components/ui/badge";
import { ORDER_STATUS_LABELS } from "@/server/utils/order-status";

const tones = {
  PENDING: "amber",
  CONFIRMED: "slate",
  SHIPPED: "brand",
  DELIVERED: "green",
  CANCELLED: "red",
} as const;

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <Badge tone={tones[status]}>{ORDER_STATUS_LABELS[status]}</Badge>;
}
