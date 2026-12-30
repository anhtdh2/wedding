import type { Prisma } from "@happywed/database";
import { PACKAGE_PRICES_VND, type PaidTier } from "./package-tiers";

/** Half of the Signature price, rounded down to a whole thousand. */
export const SECOND_INVITATION_PRICE_VND =
  Math.floor(PACKAGE_PRICES_VND.SIGNATURE / 2 / 1000) * 1000;

export interface PriceContext {
  /** Sum of the approved orders of this invitation. */
  alreadyPaid: number;
  /** The couple has another invitation that is live (one for each family, for example). */
  hasOtherPublishedWedding: boolean;
}

export interface PriceQuote {
  price: number;
  /** Taken off because this is the couple's second invitation. */
  secondInvitationDiscount: number;
  /** Taken off because it was paid with an earlier package of the same invitation. */
  alreadyPaid: number;
  /** What the couple has to transfer. */
  amount: number;
}

export type PriceQuotes = Record<PaidTier, PriceQuote>;

export function quotePackage(tier: PaidTier, context: PriceContext): PriceQuote {
  const price = PACKAGE_PRICES_VND[tier];
  const secondInvitationDiscount =
    tier === "SIGNATURE" && context.hasOtherPublishedWedding
      ? price - SECOND_INVITATION_PRICE_VND
      : 0;
  const due = price - secondInvitationDiscount;
  const alreadyPaid = Math.min(Math.max(context.alreadyPaid, 0), due);
  return { price, secondInvitationDiscount, alreadyPaid, amount: due - alreadyPaid };
}

export function quotePackages(context: PriceContext): PriceQuotes {
  return {
    SIGNATURE: quotePackage("SIGNATURE", context),
    COUTURE: quotePackage("COUTURE", context),
  };
}

/** Everything the price of an invitation depends on. `userId` is its owner. */
export async function loadPriceContext(
  db: Prisma.TransactionClient,
  { weddingId, userId }: { weddingId: string; userId: string },
): Promise<PriceContext> {
  const paid = await db.order.aggregate({
    where: { weddingId, status: "APPROVED" },
    _sum: { amount: true },
  });
  const otherPublished = await db.wedding.findFirst({
    where: { userId, status: "PUBLISHED", id: { not: weddingId } },
    select: { id: true },
  });
  return {
    alreadyPaid: paid._sum.amount ?? 0,
    hasOtherPublishedWedding: otherPublished !== null,
  };
}
