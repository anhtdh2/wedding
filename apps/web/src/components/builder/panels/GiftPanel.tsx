"use client";

import type { WeddingContent } from "@happywed/themes";
import { Button } from "@happywed/ui";
import { buildVietQrUrl, isGeneratedQrUrl, VIET_QR_BANKS } from "@/lib/viet-qr";
import { SelectField, TextField } from "../fields";
import { ImageUploadButton } from "../ImageUploadButton";
import type { ContentPanelProps } from "../types";

type GiftAccount = WeddingContent["vietQrData"][number];

const SIDES: Array<{ side: GiftAccount["side"]; title: string }> = [
  { side: "GROOM", title: "Nhà Trai" },
  { side: "BRIDE", title: "Nhà Gái" },
];

function emptyAccount(side: GiftAccount["side"], title: string): GiftAccount {
  return { side, label: `Mừng cưới ${title}`, bankName: "", accountNumber: "", accountName: "" };
}

function isBlank(account: GiftAccount): boolean {
  return (
    !account.bankName && !account.accountNumber && !account.accountName && !account.qrImageUrl
  );
}

export function GiftPanel({ content, onChange }: ContentPanelProps) {
  function edit(fallback: GiftAccount, patch: Partial<GiftAccount>) {
    onChange((prev) => {
      const current = prev.vietQrData.find((item) => item.side === fallback.side) ?? fallback;
      const next = { ...current, ...patch };
      const hasOwnQr = next.qrImageUrl && !isGeneratedQrUrl(next.qrImageUrl);
      if (!hasOwnQr) next.qrImageUrl = buildVietQrUrl(next);

      const others = prev.vietQrData.filter((item) => item.side !== fallback.side);
      return {
        ...prev,
        vietQrData: isBlank(next)
          ? others
          : [...others, next].sort((a, b) => b.side.localeCompare(a.side)),
      };
    });
  }

  return (
    <>
      {SIDES.map(({ side, title }) => {
        const fallback = emptyAccount(side, title);
        const account = content.vietQrData.find((item) => item.side === side) ?? fallback;
        const isListedBank = VIET_QR_BANKS.some((bank) => bank.name === account.bankName);
        const hasOwnQr = Boolean(account.qrImageUrl) && !isGeneratedQrUrl(account.qrImageUrl);

        return (
          <fieldset key={side} className="space-y-3 rounded-xl border border-stone-200 p-3">
            <legend className="px-1 text-sm font-medium">{title}</legend>
            <SelectField
              label="Ngân hàng"
              value={account.bankName}
              onChange={(e) => edit(fallback, { bankName: e.target.value })}
            >
              <option value="">Chọn ngân hàng</option>
              {account.bankName && !isListedBank && (
                <option value={account.bankName}>{account.bankName}</option>
              )}
              {VIET_QR_BANKS.map((bank) => (
                <option key={bank.code} value={bank.name}>
                  {bank.name}
                </option>
              ))}
            </SelectField>
            <TextField
              label="Số tài khoản"
              value={account.accountNumber}
              maxLength={19}
              inputMode="numeric"
              autoComplete="off"
              onChange={(e) =>
                edit(fallback, { accountNumber: e.target.value.replace(/[^a-z0-9]/gi, "") })
              }
            />
            <TextField
              label="Chủ tài khoản"
              value={account.accountName}
              maxLength={80}
              autoComplete="off"
              placeholder="NGUYEN VAN A"
              onChange={(e) => edit(fallback, { accountName: e.target.value })}
            />
            <p className="text-xs text-stone-500">
              {hasOwnQr
                ? "Đang dùng ảnh QR bạn tải lên."
                : account.qrImageUrl
                  ? "Mã VietQR tự tạo từ thông tin trên. Hãy quét thử để kiểm tra tên người nhận."
                  : "Chọn ngân hàng và nhập số tài khoản để tự tạo mã VietQR."}
            </p>
            {hasOwnQr && (
              <img
                src={account.qrImageUrl}
                alt={`Mã QR ${title}`}
                className="h-32 w-32 rounded-lg border border-stone-200 object-contain"
              />
            )}
            <div className="flex flex-wrap gap-2">
              <ImageUploadButton
                label="Tải ảnh QR"
                type="GIFT_QR"
                onUploaded={(media) => edit(fallback, { qrImageUrl: media.originalUrl })}
              />
              {hasOwnQr && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => edit(fallback, { qrImageUrl: undefined })}
                >
                  Dùng mã tự tạo
                </Button>
              )}
            </div>
          </fieldset>
        );
      })}
    </>
  );
}
