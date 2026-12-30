import Link from "next/link";
import { CheckCircle2, Clock, XCircle } from "lucide-react";
import { Button, Card } from "@happywed/ui";
import { ProofButton } from "@/components/orders/ProofButton";
import { BRAND_NAME } from "@/lib/brand";
import type { OrderRecord } from "@/lib/order-records";

/** What became of an order whose receipt has been sent. */
export function OrderResult({ order, onRetry }: { order: OrderRecord; onRetry: () => void }) {
  const ordersLink = (
    <Button variant="outline" asChild>
      <Link href="/dashboard/orders">Xem đơn hàng</Link>
    </Button>
  );

  return (
    <Card className="px-6 py-12 text-center" role="status">
      {order.status === "WAITING_VERIFY" && (
        <>
          <Clock className="mx-auto h-10 w-10 text-amber-700" />
          <h2 className="mt-4 text-xl font-medium">Đơn {order.orderCode} đang chờ duyệt</h2>
          <p className="mx-auto mt-2 max-w-md text-stone-600">
            {BRAND_NAME} đã nhận biên lai và đang đối chiếu giao dịch. Thiệp sẽ tự động xuất bản ngay khi
            đơn được duyệt, bạn có thể đóng trang này.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <ProofButton orderId={order.id} orderCode={order.orderCode} />
            <Button size="sm" variant="outline" asChild>
              <Link href="/dashboard/orders">Xem đơn hàng</Link>
            </Button>
          </div>
        </>
      )}
      {order.status === "APPROVED" && (
        <>
          <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-700" />
          <h2 className="mt-4 text-xl font-medium">Thiệp đã được xuất bản</h2>
          <p className="mx-auto mt-2 max-w-md text-stone-600">
            Đơn {order.orderCode} đã được duyệt. Khách mời có thể xác nhận tham dự và gửi lời chúc.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <Button asChild>
              <a href={`/${order.wedding.slug}`} target="_blank" rel="noreferrer">
                Xem thiệp
              </a>
            </Button>
            {ordersLink}
          </div>
        </>
      )}
      {order.status === "REJECTED" && (
        <>
          <XCircle className="mx-auto h-10 w-10 text-red-700" />
          <h2 className="mt-4 text-xl font-medium">Đơn {order.orderCode} bị từ chối</h2>
          {order.rejectReason && (
            <p className="mx-auto mt-2 max-w-md break-words text-stone-600">
              Lý do: {order.rejectReason}
            </p>
          )}
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <Button onClick={onRetry}>Tạo đơn mới</Button>
            {ordersLink}
          </div>
        </>
      )}
    </Card>
  );
}
