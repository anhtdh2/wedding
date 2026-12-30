import type { OrderStatus } from "@happywed/database";
import { Badge, type BadgeProps } from "@happywed/ui";
import { ORDER_STATUS_LABELS } from "@/lib/orders";

const VARIANTS: Record<OrderStatus, BadgeProps["variant"]> = {
  PENDING: "outline",
  WAITING_VERIFY: "warning",
  APPROVED: "success",
  REJECTED: "default",
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <Badge variant={VARIANTS[status]}>{ORDER_STATUS_LABELS[status]}</Badge>;
}
