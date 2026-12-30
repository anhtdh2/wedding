import type { OrderStatus, Prisma, WeddingStatus } from "@happywed/database";

export const ORDER_SELECT = {
  id: true,
  orderCode: true,
  packageTier: true,
  amount: true,
  status: true,
  proofImageUrl: true,
  adminNote: true,
  approvedAt: true,
  createdAt: true,
  wedding: {
    select: { id: true, slug: true, status: true, groomName: true, brideName: true },
  },
} as const satisfies Prisma.OrderSelect;

/** An order as its owner receives it: dates are ISO strings and the receipt's storage key is hidden. */
export interface OrderRecord {
  id: string;
  orderCode: string;
  packageTier: string;
  amount: number;
  status: OrderStatus;
  hasProof: boolean;
  /** Why the order was rejected or revoked. */
  rejectReason: string | null;
  /** When an admin last decided on the order. */
  decidedAt: string | null;
  createdAt: string;
  wedding: {
    id: string;
    slug: string;
    status: WeddingStatus;
    coupleName: string;
  };
}

export function toOrderRecord(
  order: Prisma.OrderGetPayload<{ select: typeof ORDER_SELECT }>,
): OrderRecord {
  const { proofImageUrl, adminNote, approvedAt, createdAt, wedding, ...rest } = order;
  return {
    ...rest,
    hasProof: proofImageUrl !== null,
    // Notes on approved orders are for admins only
    rejectReason: order.status === "REJECTED" ? adminNote : null,
    decidedAt: approvedAt?.toISOString() ?? null,
    createdAt: createdAt.toISOString(),
    wedding: {
      id: wedding.id,
      slug: wedding.slug,
      status: wedding.status,
      coupleName: `${wedding.groomName} & ${wedding.brideName}`,
    },
  };
}
