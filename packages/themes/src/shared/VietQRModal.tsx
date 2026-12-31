"use client";

import * as React from "react";
import { Check, Copy, Download, X } from "lucide-react";
import type { WeddingContent } from "../schema";
import { copyText } from "./copy-text";
import { useEscape } from "./use-escape";

interface VietQRModalProps {
  open: boolean;
  onClose: () => void;
  accounts: WeddingContent["vietQrData"];
}

export function VietQRModal({ open, onClose, accounts }: VietQRModalProps) {
  const [copiedId, setCopiedId] = React.useState<string | null>(null);

  useEscape(open, onClose);

  if (!open) return null;

  // An account still being filled in has nothing a guest could use
  const usableAccounts = accounts.filter((acc) => acc.accountNumber || acc.qrImageUrl);

  async function handleCopy(accountNumber: string, key: string) {
    try {
      await copyText(accountNumber);
    } catch {
      return; // The number is on screen: the guest can still select it
    }
    setCopiedId(key);
    setTimeout(() => setCopiedId(null), 2000);
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="hw-vietqr-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 backdrop-blur-xs sm:items-center"
    >
      <div className="max-h-[85dvh] w-full max-w-md overflow-y-auto hw-paper rounded-3xl bg-(--hw-surface) p-6 text-(--hw-text) shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <h3 id="hw-vietqr-title" className="hw-display text-2xl leading-snug">
            Mừng cưới qua mã QR
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="-m-1 flex h-10 w-10 items-center justify-center rounded-full text-(--hw-muted) hover:bg-(--hw-text)/10"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {usableAccounts.length === 0 ? (
          <p className="py-6 text-center text-sm text-(--hw-muted)">
            Hai bạn chưa thêm tài khoản nhận mừng cưới.
          </p>
        ) : (
          <div className="space-y-4">
            {usableAccounts.map((acc) => {
              const key = `${acc.side}-${acc.accountNumber}`;
              return (
                <div key={key} className="rounded-xl border border-(--hw-text)/15 p-4">
                  <p className="text-xs text-(--hw-muted)">
                    {acc.label}
                  </p>
                  {acc.qrImageUrl && (
                    <div className="my-3 flex justify-center">
                      <img
                        src={acc.qrImageUrl}
                        alt={`QR ${acc.label}`}
                        loading="lazy"
                        className="h-44 w-44 rounded-lg bg-white object-contain p-1"
                      />
                    </div>
                  )}
                  <div className="space-y-1 text-sm">
                    <p className="font-semibold">{acc.bankName}</p>
                    <p className="font-mono text-base tracking-wide">{acc.accountNumber}</p>
                    <p className="text-(--hw-muted)">{acc.accountName}</p>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopy(acc.accountNumber, key)}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-full min-h-11 bg-(--hw-primary) px-3 py-2 text-xs font-medium text-(--hw-on-primary)"
                    >
                      {copiedId === key ? (
                        <>
                          <Check className="h-3.5 w-3.5" /> Đã sao chép
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" /> Sao chép STK
                        </>
                      )}
                    </button>
                    {acc.qrImageUrl && (
                      <a
                        href={acc.qrImageUrl}
                        target="_blank"
                        rel="noreferrer"
                        download={`vietqr-${acc.side.toLowerCase()}.png`}
                        className="flex items-center justify-center gap-1.5 rounded-full border border-(--hw-text)/25 px-3 py-2 text-xs font-medium "
                      >
                        <Download className="h-3.5 w-3.5" /> Tải QR
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
