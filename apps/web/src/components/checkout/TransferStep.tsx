"use client";

import * as React from "react";
import { ImagePlus } from "lucide-react";
import { Button, Card } from "@happywed/ui";
import { FieldError } from "@/components/builder/fields";
import { CopyButton } from "@/components/shared/CopyButton";
import { toErrorNotice } from "@/components/shared/notice";
import { requestApi } from "@/lib/api-client";
import { BRAND_NAME } from "@/lib/brand";
import { formatVnd } from "@/lib/format";
import type { OrderRecord } from "@/lib/order-records";
import { formatTransferNote } from "@/lib/orders";
import { PACKAGE_NAMES, toPackageTier } from "@/lib/package-tiers";
import type { PriceQuote } from "@/lib/pricing";
import type { PaymentDetails } from "./CheckoutFlow";
import { PriceBreakdown } from "./PriceBreakdown";

interface TransferStepProps {
  order: OrderRecord;
  /** How the amount was worked out. */
  quote: PriceQuote | null;
  payment: PaymentDetails;
  weddingId: string;
  onBack: () => void;
  onSubmitted: (order: OrderRecord) => void;
}

interface Receipt {
  /** Storage key, to attach to the order. */
  key: string;
  previewUrl: string;
}

function Detail({ label, value, action }: { label: string; value: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3">
      <div className="min-w-0">
        <dt className="text-xs text-stone-500">{label}</dt>
        <dd className="font-medium break-words">{value}</dd>
      </div>
      {action}
    </div>
  );
}

export function TransferStep({
  order,
  quote,
  payment,
  weddingId,
  onBack,
  onSubmitted,
}: TransferStepProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [receipt, setReceipt] = React.useState<Receipt | null>(null);
  const [busy, setBusy] = React.useState<"uploading" | "submitting" | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const transferNote = formatTransferNote(payment.transferNote, order.orderCode);

  const previewUrl = receipt?.previewUrl;
  React.useEffect(() => {
    if (!previewUrl) return;
    return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  async function run(task: "uploading" | "submitting", action: () => Promise<void>) {
    setBusy(task);
    setError(null);
    try {
      await action();
    } catch (caught) {
      setError(toErrorNotice(caught).text);
    } finally {
      setBusy(null);
    }
  }

  const uploadReceipt = (file: File) =>
    run("uploading", async () => {
      const body = new FormData();
      body.set("file", file);
      body.set("type", "QR_PROOF");
      body.set("weddingId", weddingId);
      const asset = await requestApi<{ originalUrl: string }>("/api/v1/media/upload", {
        method: "POST",
        body,
      });
      setReceipt({ key: asset.originalUrl, previewUrl: URL.createObjectURL(file) });
    });

  const submit = () =>
    run("submitting", async () => {
      if (!receipt) return;
      const updated = await requestApi<OrderRecord>(`/api/v1/orders/${order.id}/proof`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ proofImageUrl: receipt.key }),
      });
      onSubmitted(updated);
    });

  return (
    <div className="space-y-5">
      <Card className="grid gap-6 p-5 sm:grid-cols-[minmax(0,18rem)_1fr] sm:p-6">
        <div>
          <img
            src={payment.qrImageUrl}
            alt={`Mã QR chuyển khoản tới ${payment.accountName}, ${payment.bankName}`}
            className="mx-auto w-full max-w-72 rounded-xl border border-stone-200"
          />
        </div>
        <div className="min-w-0">
          <h2 className="text-lg font-medium">Quét QR và chuyển khoản</h2>
          {quote?.amount === order.amount && <PriceBreakdown quote={quote} className="mt-3" />}
          <dl className="mt-1 divide-y divide-stone-100">
            <Detail
              label={`Số tiền, gói ${PACKAGE_NAMES[toPackageTier(order.packageTier)]}`}
              value={formatVnd(order.amount)}
            />
            <Detail
              label="Nội dung chuyển khoản"
              value={transferNote}
              action={<CopyButton text={transferNote} label="Sao chép nội dung CK" />}
            />
            <Detail
              label="Số tài khoản"
              value={payment.accountNumber}
              action={<CopyButton text={payment.accountNumber} label="Sao chép STK" />}
            />
            <Detail label="Chủ tài khoản" value={payment.accountName} />
            <Detail label="Ngân hàng" value={payment.bankName} />
          </dl>
          <p className="mt-2 text-sm text-stone-600">
            Hãy ghi đúng nội dung chuyển khoản để đơn được duyệt nhanh.
          </p>
        </div>
      </Card>

      <Card className="space-y-4 p-5 sm:p-6">
        <div>
          <h2 className="text-lg font-medium">Gửi ảnh biên lai</h2>
          <p className="text-sm text-stone-600">
            Chụp màn hình giao dịch thành công. Chỉ bạn và quản trị viên {BRAND_NAME} xem được ảnh này.
          </p>
        </div>
        {receipt && (
          <img
            src={receipt.previewUrl}
            alt="Ảnh biên lai bạn vừa tải lên"
            className="max-h-96 rounded-xl border border-stone-200"
          />
        )}
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          className="hidden"
          aria-label="Chọn ảnh biên lai"
          onChange={(event) => {
            const file = event.target.files?.[0];
            // Picking the same file again must trigger a change event
            event.target.value = "";
            if (file) void uploadReceipt(file);
          }}
        />
        <FieldError>{error}</FieldError>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant={receipt ? "outline" : "primary"}
            disabled={busy !== null}
            onClick={() => inputRef.current?.click()}
          >
            <ImagePlus className="h-4 w-4" />
            {busy === "uploading" ? "Đang tải lên..." : receipt ? "Đổi ảnh khác" : "Tải ảnh biên lai"}
          </Button>
          <Button
            type="button"
            disabled={!receipt || busy !== null}
            onClick={() => void submit()}
          >
            {busy === "submitting" ? "Đang gửi..." : "Tôi đã chuyển khoản"}
          </Button>
        </div>
      </Card>

      <Button variant="ghost" size="sm" className="-ml-3" disabled={busy !== null} onClick={onBack}>
        Chọn gói khác
      </Button>
    </div>
  );
}
