"use client";

import * as React from "react";
import { ImagePlus } from "lucide-react";
import { Button, Card } from "@happywed/ui";
import { FieldError, TextField } from "@/components/builder/fields";
import { NoticeToast, toErrorNotice, useNotice } from "@/components/shared/notice";
import { requestApi } from "@/lib/api-client";
import { formatTransferNote, ORDER_CODE_PLACEHOLDER } from "@/lib/orders";

interface PaymentConfigValues {
  qrImageUrl: string;
  bankName: string;
  accountNumber: string;
  accountName: string;
  transferNote: string;
  isActive: boolean;
}

const SAMPLE_ORDER_CODE = "HW849201";

export function PaymentConfigForm({ initial }: { initial: PaymentConfigValues }) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [values, setValues] = React.useState(initial);
  const [busy, setBusy] = React.useState<"uploading" | "saving" | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [notice, notify] = useNotice();

  const update = (patch: Partial<PaymentConfigValues>) =>
    setValues((prev) => ({ ...prev, ...patch }));

  async function run(task: "uploading" | "saving", action: () => Promise<void>) {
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

  const uploadQr = (file: File) =>
    run("uploading", async () => {
      const body = new FormData();
      body.set("file", file);
      body.set("type", "ADMIN_QR");
      const asset = await requestApi<{ originalUrl: string }>("/api/v1/media/upload", {
        method: "POST",
        body,
      });
      update({ qrImageUrl: asset.originalUrl });
    });

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!values.transferNote.includes(ORDER_CODE_PLACEHOLDER)) {
      setError(`Cú pháp chuyển khoản phải có ${ORDER_CODE_PLACEHOLDER}.`);
      return;
    }
    void run("saving", async () => {
      await requestApi("/api/v1/admin/payment-config", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      notify({ text: "Đã lưu cấu hình thanh toán." });
    });
  }

  return (
    <Card className="p-5 sm:p-6">
      <form onSubmit={handleSubmit} className="grid gap-6 md:grid-cols-[16rem_1fr]">
        <div className="space-y-3">
          {values.qrImageUrl ? (
            <img
              src={values.qrImageUrl}
              alt="Mã QR nhận tiền"
              className="w-full rounded-xl border border-stone-200"
            />
          ) : (
            <p className="flex aspect-square items-center justify-center rounded-xl bg-stone-100 p-4 text-center text-sm text-stone-600">
              Chưa có ảnh QR.
            </p>
          )}
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            className="hidden"
            aria-label="Chọn ảnh QR nhận tiền"
            onChange={(event) => {
              const file = event.target.files?.[0];
              // Picking the same file again must trigger a change event
              event.target.value = "";
              if (file) void uploadQr(file);
            }}
          />
          <Button
            type="button"
            variant="outline"
            className="w-full"
            disabled={busy !== null}
            onClick={() => inputRef.current?.click()}
          >
            <ImagePlus className="h-4 w-4" />
            {busy === "uploading" ? "Đang tải lên..." : "Tải ảnh QR mới"}
          </Button>
        </div>

        <div className="space-y-4">
          <TextField
            label="Ngân hàng"
            required
            minLength={2}
            maxLength={100}
            value={values.bankName}
            onChange={(event) => update({ bankName: event.target.value })}
          />
          <TextField
            label="Số tài khoản"
            required
            minLength={4}
            maxLength={40}
            value={values.accountNumber}
            onChange={(event) => update({ accountNumber: event.target.value })}
          />
          <TextField
            label="Chủ tài khoản"
            required
            minLength={2}
            maxLength={120}
            value={values.accountName}
            onChange={(event) => update({ accountName: event.target.value })}
          />
          <TextField
            label="Cú pháp chuyển khoản"
            required
            maxLength={80}
            value={values.transferNote}
            onChange={(event) => update({ transferNote: event.target.value })}
            hint={`Ví dụ khách sẽ thấy: ${formatTransferNote(values.transferNote, SAMPLE_ORDER_CODE)}`}
          />
          <label className="flex items-center gap-3 text-sm">
            <input
              type="checkbox"
              checked={values.isActive}
              onChange={(event) => update({ isActive: event.target.checked })}
              className="h-5 w-5 accent-stone-900"
            />
            Cho phép khách thanh toán
          </label>
          <FieldError>{error}</FieldError>
          <Button type="submit" disabled={busy !== null || !values.qrImageUrl}>
            {busy === "saving" ? "Đang lưu..." : "Lưu cấu hình"}
          </Button>
        </div>
      </form>
      <NoticeToast notice={notice} />
    </Card>
  );
}
