"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button, Card } from "@happywed/ui";
import { OrderStatusBadge } from "@/components/orders/OrderStatusBadge";
import { NoticeToast, useNotice } from "@/components/shared/notice";
import type { AdminOrder } from "@/lib/admin-data";
import { formatDateTime, formatVnd } from "@/lib/format";
import { canPublishTheme, PACKAGE_NAMES, toPackageTier } from "@/lib/package-tiers";
import { OrderReviewModal } from "./OrderReviewModal";

export function OrderReviewList({ orders }: { orders: AdminOrder[] }) {
  const router = useRouter();
  const [openOrder, setOpenOrder] = React.useState<AdminOrder | null>(null);
  const [notice, notify] = useNotice();

  return (
    <>
      {orders.length === 0 ? (
        <Card className="mt-4 px-6 py-12 text-center text-sm text-stone-600">
          Không có đơn nào phù hợp.
        </Card>
      ) : (
        <ul className="mt-4 divide-y divide-stone-100 rounded-2xl border border-stone-200 bg-white">
          {orders.map((order) => (
            <li
              key={order.id}
              className="grid gap-3 p-5 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1.2fr)_minmax(0,1.3fr)_auto] md:items-center"
            >
              <div className="space-y-1">
                <p className="flex flex-wrap items-center gap-2">
                  <span className="font-medium tabular-nums">{order.orderCode}</span>
                  <OrderStatusBadge status={order.status} />
                </p>
                <p className="text-sm text-stone-600">
                  {PACKAGE_NAMES[toPackageTier(order.packageTier)]}, {formatVnd(order.amount)}
                </p>
                <p className="text-xs text-stone-500">Tạo {formatDateTime(order.createdAt)}</p>
              </div>
              <div className="min-w-0 text-sm">
                <p className="font-medium break-words">{order.wedding.coupleName}</p>
                <p className="break-all text-stone-600">{order.customer.email}</p>
              </div>
              <div className="min-w-0 text-sm text-stone-600">
                {order.decision ? (
                  <>
                    <p className="break-words">
                      {order.decision.by}, {formatDateTime(order.decision.at)}
                    </p>
                    {order.adminNote && <p className="break-words">Ghi chú: {order.adminNote}</p>}
                  </>
                ) : (
                  <p>
                    {order.hasProof ? "Đã có biên lai" : "Chưa có biên lai"}
                    {!canPublishTheme(order.packageTier, order.wedding.themeTier) &&
                      ". Mẫu của thiệp cần gói Couture"}
                  </p>
                )}
              </div>
              <Button
                size="sm"
                variant={order.status === "WAITING_VERIFY" ? "primary" : "outline"}
                onClick={() => setOpenOrder(order)}
              >
                {order.status === "WAITING_VERIFY" ? "Duyệt đơn" : "Chi tiết"}
              </Button>
            </li>
          ))}
        </ul>
      )}

      {openOrder && (
        <OrderReviewModal
          order={openOrder}
          onClose={() => setOpenOrder(null)}
          onDecided={(message) => {
            setOpenOrder(null);
            notify({ text: message });
            router.refresh();
          }}
        />
      )}
      <NoticeToast notice={notice} />
    </>
  );
}
