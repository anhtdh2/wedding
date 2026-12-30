import type { Prisma } from "@happywed/database";

/**
 * Makes other transactions that change this invitation's package wait until this one ends. Read the
 * invitation again after calling it.
 */
export async function lockWedding(tx: Prisma.TransactionClient, weddingId: string): Promise<void> {
  await tx.$queryRaw`SELECT 1 FROM "Wedding" WHERE "id" = ${weddingId} FOR NO KEY UPDATE`;
}
