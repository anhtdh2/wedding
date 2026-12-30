import Link from "next/link";
import { Button, Card } from "@happywed/ui";
import { AdminHeading } from "@/components/admin/AdminHeading";
import { OrphanCleaner } from "@/components/admin/OrphanCleaner";
import { findAdminOrders, loadAdminOverview } from "@/lib/admin-data";
import { requireAdminPage } from "@/lib/admin-page";
import { formatDateTime, formatVnd } from "@/lib/format";
import { PACKAGE_NAMES, toPackageTier } from "@/lib/package-tiers";

const LISTED_ORDERS = 5;

export default async function AdminOverviewPage() {
  await requireAdminPage();
  const [overview, waiting] = await Promise.all([
    loadAdminOverview(),
    findAdminOrders({ status: "WAITING_VERIFY", query: "", page: 1 }),
  ]);

  const stats = [
    { label: "Doanh thu hôm nay", value: formatVnd(overview.revenueToday) },
    { label: "Doanh thu tháng này", value: formatVnd(overview.revenueThisMonth) },
    { label: "Đơn chờ duyệt", value: overview.waitingOrderCount },
    { label: "Tổng số thiệp", value: overview.weddingCount },
    { label: "Thiệp đã xuất bản", value: overview.publishedCount },
    { label: "Tệp mồ côi", value: overview.orphans.count },
  ];

  return (
    <>
      <AdminHeading title="Tổng quan" />
      <dl className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-3 lg:gap-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="flex flex-col-reverse justify-end p-4 sm:p-5">
            <dt className="text-xs text-stone-500 sm:text-sm">{stat.label}</dt>
            <dd className="text-xl font-light tabular-nums sm:text-3xl">{stat.value}</dd>
          </Card>
        ))}
      </dl>

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_22rem]">
        <Card>
          <div className="flex items-center justify-between gap-3 border-b border-stone-100 p-5">
            <h2 className="text-lg font-medium">Đơn chờ duyệt</h2>
            <Button size="sm" variant="outline" asChild>
              <Link href="/admin/orders?status=WAITING_VERIFY">Mở danh sách</Link>
            </Button>
          </div>
          {waiting.items.length === 0 ? (
            <p className="p-8 text-center text-sm text-stone-600">Không có đơn nào đang chờ.</p>
          ) : (
            <ul className="divide-y divide-stone-100">
              {waiting.items.slice(0, LISTED_ORDERS).map((order) => (
                <li key={order.id}>
                  <Link
                    href={`/admin/orders?status=WAITING_VERIFY&q=${order.orderCode}`}
                    className="flex items-center justify-between gap-4 p-5 hover:bg-stone-50"
                  >
                    <span className="min-w-0">
                      <span className="block font-medium tabular-nums">{order.orderCode}</span>
                      <span className="block truncate text-sm text-stone-600">
                        {order.wedding.coupleName}
                      </span>
                    </span>
                    <span className="shrink-0 text-right text-sm">
                      <span className="block">
                        {PACKAGE_NAMES[toPackageTier(order.packageTier)]}, {formatVnd(order.amount)}
                      </span>
                      <span className="block text-xs text-stone-500">
                        {formatDateTime(order.createdAt)}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <OrphanCleaner initial={overview.orphans} />
      </div>
    </>
  );
}
