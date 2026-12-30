import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@happywed/database";
import { Button, Card } from "@happywed/ui";
import { OrderStatusBadge } from "@/components/orders/OrderStatusBadge";
import { ProofButton } from "@/components/orders/ProofButton";
import { requireSession } from "@/lib/auth";
import { formatDateTime, formatVnd } from "@/lib/format";
import { ORDER_SELECT, toOrderRecord, type OrderRecord } from "@/lib/order-records";
import { PACKAGE_NAMES, toPackageTier } from "@/lib/package-tiers";

export const metadata: Metadata = { title: "Đơn hàng" };

function OrderRow({ order }: { order: OrderRecord }) {
  return (
    <li className="grid gap-4 p-5 sm:grid-cols-[1fr_auto] sm:items-center">
      <div className="min-w-0 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-medium tabular-nums">{order.orderCode}</span>
          <OrderStatusBadge status={order.status} />
        </div>
        <p className="break-words">{order.wedding.coupleName}</p>
        <p className="text-sm text-stone-600">
          Gói {PACKAGE_NAMES[toPackageTier(order.packageTier)]}, {formatVnd(order.amount)}
        </p>
        <p className="text-xs text-stone-500">
          Tạo lúc {formatDateTime(order.createdAt)}
          {order.decidedAt &&
            `. ${order.status === "APPROVED" ? "Duyệt" : "Xử lý"} lúc ${formatDateTime(order.decidedAt)}`}
        </p>
        {order.rejectReason && (
          <p className="text-sm break-words text-red-800">Lý do: {order.rejectReason}</p>
        )}
      </div>
      <div className="flex flex-wrap gap-2 sm:justify-end">
        {order.hasProof && <ProofButton orderId={order.id} orderCode={order.orderCode} />}
        {order.status === "PENDING" && (
          <Button size="sm" asChild>
            <Link href={`/dashboard/weddings/${order.wedding.id}/checkout?order=${order.id}`}>
              Tiếp tục thanh toán
            </Link>
          </Button>
        )}
        {order.status === "APPROVED" && order.wedding.status === "PUBLISHED" && (
          <Button size="sm" variant="outline" asChild>
            <a href={`/${order.wedding.slug}`} target="_blank" rel="noreferrer">
              Xem thiệp
            </a>
          </Button>
        )}
      </div>
    </li>
  );
}

export default async function OrdersPage() {
  const session = await requireSession();
  if (!session) redirect("/login?callbackUrl=%2Fdashboard%2Forders");

  const orders = (
    await prisma.order.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      select: ORDER_SELECT,
    })
  ).map(toOrderRecord);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
      <h1 className="mb-6 text-3xl font-light sm:text-4xl [font-family:var(--font-display-serif)]">
        Đơn hàng của bạn
      </h1>
      {orders.length === 0 ? (
        <Card className="px-6 py-14 text-center">
          <p className="text-stone-600">
            Bạn chưa có đơn nào. Khi thiệp đã ưng ý, hãy chọn “Xuất bản” để thanh toán.
          </p>
          <Button className="mt-6" asChild>
            <Link href="/dashboard">Về danh sách thiệp</Link>
          </Button>
        </Card>
      ) : (
        <Card>
          <ul className="divide-y divide-stone-100">
            {orders.map((order) => (
              <OrderRow key={order.id} order={order} />
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
