import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@happywed/ui";
import { AdminHeading } from "@/components/admin/AdminHeading";
import { OrderReviewList } from "@/components/admin/OrderReviewList";
import { buildAdminUrl, Pagination } from "@/components/admin/Pagination";
import { SearchForm } from "@/components/admin/SearchForm";
import { countOrdersByStatus, findAdminOrders, parsePageNumber } from "@/lib/admin-data";
import { requireAdminPage } from "@/lib/admin-page";
import { ORDER_STATUS_LABELS, ORDER_STATUSES } from "@/lib/orders";

export const metadata: Metadata = { title: "Đơn hàng" };

export default async function AdminOrdersPage(props: {
  searchParams: Promise<{ status?: string; q?: string; page?: string }>;
}) {
  await requireAdminPage();
  const params = await props.searchParams;
  const status = ORDER_STATUSES.find((item) => item === params.status);
  const query = String(params.q ?? "").trim();
  const page = parsePageNumber(params.page);
  const [counts, orders] = await Promise.all([
    countOrdersByStatus(),
    findAdminOrders({ status, query, page }),
  ]);

  const tabs = [
    { status: undefined, label: "Tất cả", count: Object.values(counts).reduce((a, b) => a + b, 0) },
    ...ORDER_STATUSES.map((item) => ({
      status: item,
      label: ORDER_STATUS_LABELS[item],
      count: counts[item],
    })),
  ];

  return (
    <>
      <AdminHeading
        title="Đơn hàng"
        description="Đối chiếu mã đơn trong nội dung chuyển khoản với sao kê ngân hàng trước khi duyệt."
      />
      <nav aria-label="Lọc trạng thái" className="mb-4 flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <Button
            key={tab.label}
            size="sm"
            variant={tab.status === status ? "primary" : "outline"}
            asChild
          >
            <Link
              href={buildAdminUrl("/admin/orders", { status: tab.status, q: query })}
              aria-current={tab.status === status ? "page" : undefined}
            >
              {tab.label} ({tab.count})
            </Link>
          </Button>
        ))}
      </nav>
      <SearchForm
        key={query}
        placeholder="Mã đơn hoặc email"
        defaultValue={query}
        hiddenFields={{ status }}
      />
      <OrderReviewList orders={orders.items} />
      <Pagination
        page={orders.page}
        pageCount={orders.pageCount}
        getHref={(target) =>
          buildAdminUrl("/admin/orders", { status, q: query, page: String(target) })
        }
      />
    </>
  );
}
