"use client";

import * as React from "react";
import { ZoomIn, ZoomOut } from "lucide-react";
import { Button, cn } from "@happywed/ui";
import { useConfirm } from "@/components/shared/ConfirmDialog";
import { FieldError, TextAreaField } from "@/components/builder/fields";
import { OrderStatusBadge } from "@/components/orders/OrderStatusBadge";
import { Modal } from "@/components/shared/Modal";
import { toErrorNotice } from "@/components/shared/notice";
import type { AdminOrder } from "@/lib/admin-data";
import { requestApi } from "@/lib/api-client";
import { formatDateTime, formatVnd } from "@/lib/format";
import { canApplyOrderAction, type OrderAction } from "@/lib/orders";
import { canPublishTheme, PACKAGE_NAMES, toPackageTier } from "@/lib/package-tiers";

interface OrderReviewModalProps {
  order: AdminOrder;
  onClose: () => void;
  onDecided: (message: string) => void;
}

const DONE_MESSAGES: Record<OrderAction, string> = {
  APPROVED: "Đã duyệt, thiệp đã xuất bản.",
  REJECTED: "Đã từ chối đơn.",
  REVOKE: "Đã thu hồi đơn.",
};

function Receipt({ order }: { order: AdminOrder }) {
  const [isZoomed, setIsZoomed] = React.useState(false);

  if (!order.hasProof) {
    return (
      <p className="flex min-h-40 items-center justify-center rounded-xl bg-mist p-6 text-sm text-ink-2">
        Khách chưa gửi biên lai.
      </p>
    );
  }
  const Icon = isZoomed ? ZoomOut : ZoomIn;
  return (
    <div className="space-y-2">
      <div
        className={cn(
          "h-[60dvh] rounded-xl bg-mist",
          isZoomed ? "overflow-auto" : "flex items-center justify-center overflow-hidden",
        )}
      >
        <img
          src={`/api/v1/orders/${order.id}/proof`}
          alt={`Ảnh biên lai chuyển khoản đơn ${order.orderCode}`}
          className={isZoomed ? "w-[200%] max-w-none" : "max-h-full max-w-full object-contain"}
        />
      </div>
      <Button size="sm" variant="outline" onClick={() => setIsZoomed(!isZoomed)}>
        <Icon className="h-3.5 w-3.5" /> {isZoomed ? "Thu nhỏ" : "Phóng to"}
      </Button>
    </div>
  );
}

export function OrderReviewModal({ order, onClose, onDecided }: OrderReviewModalProps) {
  const [note, setNote] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [busyAction, setBusyAction] = React.useState<OrderAction | null>(null);
  const isCovered = canPublishTheme(order.packageTier, order.wedding.themeTier);
  const canDecide = canApplyOrderAction("APPROVED", order.status);
  const [confirmDialog, ask] = useConfirm();
  const canRevoke = canApplyOrderAction("REVOKE", order.status);

  async function decide(action: OrderAction) {
    if (action !== "APPROVED" && !note.trim()) {
      setError("Vui lòng nhập lý do, khách sẽ nhận được nội dung này.");
      return;
    }
    if (
      action === "REVOKE" &&
      !(await ask({
        title: "Thu hồi đơn này?",
        text: "Thiệp có thể trở về bản nháp ngay lập tức, khách mời sẽ không mở được nữa.",
        confirmLabel: "Thu hồi đơn",
      }))
    ) {
      return;
    }
    setBusyAction(action);
    setError(null);
    try {
      await requestApi(`/api/v1/admin/orders/${order.id}/verify`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, adminNote: note.trim() || undefined }),
      });
      onDecided(`${order.orderCode}: ${DONE_MESSAGES[action]}`);
    } catch (caught) {
      setError(toErrorNotice(caught).text);
      setBusyAction(null);
    }
  }

  const details = [
    { label: "Mã đơn cần khớp với sao kê", value: order.orderCode, isKey: true },
    { label: "Số tiền", value: formatVnd(order.amount), isKey: true },
    { label: "Gói", value: PACKAGE_NAMES[toPackageTier(order.packageTier)] },
    { label: "Thiệp", value: `${order.wedding.coupleName} (/${order.wedding.slug})` },
    { label: "Mẫu", value: order.wedding.themeName },
    {
      label: "Khách hàng",
      value: [order.customer.name, order.customer.email].filter(Boolean).join(", "),
    },
    { label: "Tạo lúc", value: formatDateTime(order.createdAt) },
  ];

  return (
    <Modal title={`Đơn ${order.orderCode}`} isWide onClose={onClose}>
      {confirmDialog}
      <div className="grid gap-6 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <Receipt order={order} />
        <div className="space-y-4">
          <OrderStatusBadge status={order.status} />
          <dl className="space-y-2 text-sm">
            {details.map(({ label, value, isKey }) => (
              <div key={label}>
                <dt className="text-xs text-ink-3">{label}</dt>
                <dd className={cn("break-words", isKey && "text-xl font-medium tabular-nums")}>
                  {value}
                </dd>
              </div>
            ))}
          </dl>

          {order.decision && (
            <div className="rounded-xl bg-mist p-4 text-sm">
              <p className="font-medium">Lần xử lý gần nhất</p>
              <p className="break-words text-ink-2">
                {order.decision.by}, {formatDateTime(order.decision.at)}
              </p>
              {order.adminNote && (
                <p className="mt-1 break-words text-ink-2">Ghi chú: {order.adminNote}</p>
              )}
            </div>
          )}

          {canDecide && !isCovered && (
            <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
              Thiệp đang dùng mẫu Couture nên không duyệt được gói Signature. Khách cần đổi mẫu hoặc
              đặt gói Couture.
            </p>
          )}

          {(canDecide || canRevoke) && (
            <>
              <TextAreaField
                label={
                  canRevoke
                    ? "Lý do thu hồi (bắt buộc, gửi cho khách)"
                    : "Ghi chú (khi từ chối: bắt buộc và gửi cho khách)"
                }
                maxLength={300}
                value={note}
                onChange={(event) => setNote(event.target.value)}
              />
              <FieldError>{error}</FieldError>
              <div className="flex flex-wrap gap-2">
                {canDecide && (
                  <>
                    <Button
                      disabled={busyAction !== null || !isCovered}
                      onClick={() => void decide("APPROVED")}
                    >
                      {busyAction === "APPROVED" ? "Đang duyệt..." : "Duyệt đơn"}
                    </Button>
                    <Button
                      variant="destructive"
                      disabled={busyAction !== null}
                      onClick={() => void decide("REJECTED")}
                    >
                      {busyAction === "REJECTED" ? "Đang từ chối..." : "Từ chối"}
                    </Button>
                  </>
                )}
                {canRevoke && (
                  <Button
                    variant="destructive"
                    disabled={busyAction !== null}
                    onClick={() => void decide("REVOKE")}
                  >
                    {busyAction === "REVOKE" ? "Đang thu hồi..." : "Thu hồi đơn"}
                  </Button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </Modal>
  );
}
