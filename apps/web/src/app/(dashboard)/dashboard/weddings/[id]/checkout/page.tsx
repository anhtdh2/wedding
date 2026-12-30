import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@happywed/database";
import { CheckoutFlow } from "@/components/checkout/CheckoutFlow";
import { requireSession } from "@/lib/auth";
import { ORDER_SELECT, toOrderRecord } from "@/lib/order-records";
import { OPEN_ORDER_STATUSES } from "@/lib/orders";
import { canPublishTheme, includesPackage, toPackageTier } from "@/lib/package-tiers";

export const metadata: Metadata = { title: "Thanh toán" };

export default async function CheckoutPage(props: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ order?: string }>;
}) {
  const { id } = await props.params;
  const session = await requireSession();
  if (!session) {
    redirect(`/login?callbackUrl=${encodeURIComponent(`/dashboard/weddings/${id}/checkout`)}`);
  }

  const wedding = await prisma.wedding.findUnique({
    where: { id },
    select: {
      id: true,
      userId: true,
      slug: true,
      status: true,
      packageTier: true,
      groomName: true,
      brideName: true,
      theme: { select: { name: true, tier: true } },
    },
  });
  // Same answer for "missing" and "not yours", so ids of other couples cannot be probed
  if (!wedding || (wedding.userId !== session.user.id && session.user.role !== "ADMIN")) {
    notFound();
  }

  const { order: requestedId } = await props.searchParams;
  const [paymentConfig, openOrders] = await Promise.all([
    prisma.paymentConfig.findUnique({ where: { id: "default" } }),
    prisma.order.findMany({
      where: { weddingId: id, status: { in: [...OPEN_ORDER_STATUSES] } },
      orderBy: { createdAt: "desc" },
      select: ORDER_SELECT,
    }),
  ]);

  // Orders that could no longer be approved are left out: nobody should pay for them
  const payable = openOrders.filter(
    (order) =>
      order.status === "WAITING_VERIFY" ||
      (canPublishTheme(order.packageTier, wedding.theme.tier) &&
        !includesPackage(wedding.packageTier, toPackageTier(order.packageTier))),
  );
  const current =
    payable.find((order) => order.id === requestedId) ??
    payable.find((order) => order.status === "WAITING_VERIFY") ??
    payable[0];

  return (
    <CheckoutFlow
      key={wedding.id}
      wedding={{
        id: wedding.id,
        slug: wedding.slug,
        status: wedding.status,
        packageTier: wedding.packageTier,
        coupleName: `${wedding.groomName} & ${wedding.brideName}`,
        themeName: wedding.theme.name,
        themeTier: wedding.theme.tier,
      }}
      payment={
        paymentConfig?.isActive
          ? {
              qrImageUrl: paymentConfig.qrImageUrl,
              bankName: paymentConfig.bankName,
              accountNumber: paymentConfig.accountNumber,
              accountName: paymentConfig.accountName,
              transferNote: paymentConfig.transferNote,
            }
          : null
      }
      initialOrder={current ? toOrderRecord(current) : null}
    />
  );
}
