import { prisma, type OrderStatus, type Prisma, type WeddingStatus } from "@happywed/database";
import { findOrphanMedia, summarizeOrphans, type OrphanSummary } from "./orphan-cleanup";
import { getVietnamPeriodStarts } from "./vietnam-time";

export const ADMIN_PAGE_SIZE = 30;

export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  pageCount: number;
}

export interface AdminOverview {
  revenueToday: number;
  revenueThisMonth: number;
  weddingCount: number;
  publishedCount: number;
  waitingOrderCount: number;
  orphans: OrphanSummary;
}

export interface AdminOrder {
  id: string;
  orderCode: string;
  packageTier: string;
  amount: number;
  status: OrderStatus;
  hasProof: boolean;
  adminNote: string | null;
  createdAt: string;
  customer: { email: string; name: string | null };
  wedding: {
    id: string;
    slug: string;
    status: WeddingStatus;
    coupleName: string;
    themeName: string;
    themeTier: string;
  };
  /** The last decision; null while nobody has decided. */
  decision: { by: string; at: string } | null;
}

export interface AdminWedding {
  id: string;
  slug: string;
  status: WeddingStatus;
  packageTier: string;
  coupleName: string;
  ownerEmail: string;
  themeName: string;
  themeTier: string;
  viewCount: number;
  expiresAt: string | null;
  createdAt: string;
}

export interface AdminTheme {
  id: string;
  code: string;
  name: string;
  tier: string;
  previewImage: string;
  elements: string[];
  nguHanh: string[];
  styleTags: string[];
  isActive: boolean;
  weddingCount: number;
}

/** A page number from a query string; anything unusable means the first page. */
export function parsePageNumber(value: string | null | undefined): number {
  const page = Number(value);
  return Number.isSafeInteger(page) && page > 0 ? Math.min(page, 100_000) : 1;
}

function toPage<T>(items: T[], total: number, page: number): Page<T> {
  return { items, total, page, pageCount: Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE)) };
}

function getPageRange(page: number) {
  return { skip: (page - 1) * ADMIN_PAGE_SIZE, take: ADMIN_PAGE_SIZE };
}

async function sumRevenueSince(since: Date): Promise<number> {
  const { _sum } = await prisma.order.aggregate({
    where: { status: "APPROVED", approvedAt: { gte: since } },
    _sum: { amount: true },
  });
  return _sum.amount ?? 0;
}

export async function loadAdminOverview(): Promise<AdminOverview> {
  const { dayStart, monthStart } = getVietnamPeriodStarts(new Date());
  const [revenueToday, revenueThisMonth, weddingCount, publishedCount, waitingOrderCount, orphans] =
    await Promise.all([
      sumRevenueSince(dayStart),
      sumRevenueSince(monthStart),
      prisma.wedding.count(),
      prisma.wedding.count({ where: { status: "PUBLISHED" } }),
      prisma.order.count({ where: { status: "WAITING_VERIFY" } }),
      findOrphanMedia(),
    ]);
  return {
    revenueToday,
    revenueThisMonth,
    weddingCount,
    publishedCount,
    waitingOrderCount,
    orphans: summarizeOrphans(orphans),
  };
}

export async function findAdminOrders(filter: {
  status?: OrderStatus;
  query: string;
  page: number;
}): Promise<Page<AdminOrder>> {
  const contains = { contains: filter.query, mode: "insensitive" } as const;
  const where: Prisma.OrderWhereInput = {
    ...(filter.status ? { status: filter.status } : {}),
    ...(filter.query ? { OR: [{ orderCode: contains }, { user: { email: contains } }] } : {}),
  };
  const [total, orders] = await Promise.all([
    prisma.order.count({ where }),
    prisma.order.findMany({
      where,
      ...getPageRange(filter.page),
      // The queue is served in order; everything else is newest first
      orderBy: { createdAt: filter.status === "WAITING_VERIFY" ? "asc" : "desc" },
      include: {
        user: { select: { email: true, name: true } },
        wedding: {
          select: {
            id: true,
            slug: true,
            status: true,
            groomName: true,
            brideName: true,
            theme: { select: { name: true, tier: true } },
          },
        },
      },
    }),
  ]);

  const deciders = await prisma.user.findMany({
    where: { id: { in: orders.flatMap((order) => order.approvedBy ?? []) } },
    select: { id: true, email: true, name: true },
  });
  const decidersById = new Map(deciders.map((user) => [user.id, user]));

  const items = orders.map((order): AdminOrder => {
    const decider = order.approvedBy ? decidersById.get(order.approvedBy) : undefined;
    return {
      id: order.id,
      orderCode: order.orderCode,
      packageTier: order.packageTier,
      amount: order.amount,
      status: order.status,
      hasProof: order.proofImageUrl !== null,
      adminNote: order.adminNote,
      createdAt: order.createdAt.toISOString(),
      customer: order.user,
      wedding: {
        id: order.wedding.id,
        slug: order.wedding.slug,
        status: order.wedding.status,
        coupleName: `${order.wedding.groomName} & ${order.wedding.brideName}`,
        themeName: order.wedding.theme.name,
        themeTier: order.wedding.theme.tier,
      },
      decision:
        order.approvedBy && order.approvedAt
          ? {
              by: decider ? [decider.name, decider.email].filter(Boolean).join(", ") : order.approvedBy,
              at: order.approvedAt.toISOString(),
            }
          : null,
    };
  });
  return toPage(items, total, filter.page);
}

export async function countOrdersByStatus(): Promise<Record<OrderStatus, number>> {
  const groups = await prisma.order.groupBy({ by: ["status"], _count: { _all: true } });
  const counts: Record<OrderStatus, number> = {
    PENDING: 0,
    WAITING_VERIFY: 0,
    APPROVED: 0,
    REJECTED: 0,
  };
  for (const group of groups) counts[group.status] = group._count._all;
  return counts;
}

export async function findAdminWeddings(filter: {
  query: string;
  page: number;
}): Promise<Page<AdminWedding>> {
  // "Đức Huy & Ánh Nguyệt" is stored as two names: every part has to match one of them
  const parts = filter.query.split("&").flatMap((part) => part.trim() || []);
  const contains = (value: string) => ({ contains: value, mode: "insensitive" }) as const;
  const where: Prisma.WeddingWhereInput = {
    AND: parts.map((part) => ({
      OR: [
        { slug: contains(part) },
        { groomName: contains(part) },
        { brideName: contains(part) },
        { user: { email: contains(part) } },
      ],
    })),
  };
  const [total, weddings] = await Promise.all([
    prisma.wedding.count({ where }),
    prisma.wedding.findMany({
      where,
      ...getPageRange(filter.page),
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        slug: true,
        status: true,
        packageTier: true,
        groomName: true,
        brideName: true,
        viewCount: true,
        expiresAt: true,
        createdAt: true,
        user: { select: { email: true } },
        theme: { select: { name: true, tier: true } },
      },
    }),
  ]);
  const items = weddings.map(
    ({ groomName, brideName, expiresAt, createdAt, user, theme, ...wedding }): AdminWedding => ({
      ...wedding,
      coupleName: `${groomName} & ${brideName}`,
      ownerEmail: user.email,
      themeName: theme.name,
      themeTier: theme.tier,
      expiresAt: expiresAt?.toISOString() ?? null,
      createdAt: createdAt.toISOString(),
    }),
  );
  return toPage(items, total, filter.page);
}

export async function findAdminThemes(): Promise<AdminTheme[]> {
  const themes = await prisma.theme.findMany({
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      code: true,
      name: true,
      tier: true,
      previewImage: true,
      elements: true,
      nguHanh: true,
      styleTags: true,
      isActive: true,
      _count: { select: { weddings: true } },
    },
  });
  return themes.map(({ _count, ...theme }) => ({ ...theme, weddingCount: _count.weddings }));
}
