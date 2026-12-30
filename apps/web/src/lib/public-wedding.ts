import { prisma } from "@happywed/database";
import { getCachedJson, setCachedJson } from "./redis";

export interface CachedPublicWedding {
  id: string;
  slug: string;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  packageTier: string;
  expiresAt: string | null;
  groomName: string;
  brideName: string;
  groomZodiac: string | null;
  brideZodiac: string | null;
  groomNguHanh: string | null;
  brideNguHanh: string | null;
  contentJson: unknown;
  ogImage: string | null;
  ogTitle: string | null;
  ogDescription: string | null;
  theme: {
    code: string;
    name: string;
    tier: string;
  };
  wishes: Array<{
    id: string;
    guestName: string;
    message: string;
    createdAt: string;
  }>;
}

export function isWeddingExpired(wedding: Pick<CachedPublicWedding, "expiresAt">): boolean {
  if (!wedding.expiresAt) return false;
  return new Date(wedding.expiresAt).getTime() < Date.now();
}

export async function getCachedPublicWedding(slug: string): Promise<CachedPublicWedding | null> {
  const cacheKey = `wedding:public:${slug}`;
  const cached = await getCachedJson<CachedPublicWedding>(cacheKey);
  if (cached) {
    return cached;
  }

  const wedding = await prisma.wedding
    .findUnique({
      where: { slug },
      select: {
        id: true,
        slug: true,
        status: true,
        packageTier: true,
        expiresAt: true,
        groomName: true,
        brideName: true,
        groomZodiac: true,
        brideZodiac: true,
        groomNguHanh: true,
        brideNguHanh: true,
        contentJson: true,
        ogImage: true,
        ogTitle: true,
        ogDescription: true,
        theme: { select: { code: true, name: true, tier: true } },
        wishes: {
          where: { isApproved: true },
          orderBy: { createdAt: "desc" },
          take: 50,
          select: { id: true, guestName: true, message: true, createdAt: true },
        },
      },
    })
    .catch(() => null);

  if (!wedding || wedding.status === "ARCHIVED") {
    return null;
  }

  const serialized: CachedPublicWedding = {
    ...wedding,
    expiresAt: wedding.expiresAt ? wedding.expiresAt.toISOString() : null,
    wishes: wedding.wishes.map((w) => ({
      ...w,
      createdAt: w.createdAt.toISOString(),
    })),
  };

  await setCachedJson(cacheKey, serialized, 120);
  return serialized;
}

export async function lookupPublicGuest(
  weddingId: string,
  guestCode: string,
): Promise<{ name: string; code: string; group: string | null } | null> {
  const foundGuest = await prisma.guest
    .findUnique({
      where: { weddingId_code: { weddingId, code: guestCode } },
      select: { id: true, name: true, code: true, group: true, openedAt: true },
    })
    .catch(() => null);

  if (!foundGuest) return null;

  if (!foundGuest.openedAt) {
    prisma.guest
      .update({ where: { id: foundGuest.id }, data: { openedAt: new Date() } })
      .catch(() => undefined);
  }

  return {
    name: foundGuest.name,
    code: foundGuest.code,
    group: foundGuest.group,
  };
}
