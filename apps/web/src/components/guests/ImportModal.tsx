"use client";

import * as React from "react";
import { Download, FileUp } from "lucide-react";
import { Button } from "@happywed/ui";
import { FieldError } from "@/components/builder/fields";
import { Modal } from "@/components/shared/Modal";
import { toErrorNotice } from "@/components/shared/notice";
import { requestApi } from "@/lib/api-client";
import { parseGuestCsv, SAMPLE_GUEST_CSV } from "@/lib/guest-csv";

interface ImportModalProps {
  weddingId: string;
  onClose: () => void;
  onImported: (summary: string) => void;
}

const MAX_GUESTS = 500;
const PREVIEW_ROWS = 5;
const SAMPLE_URL = `data:text/csv;charset=utf-8,${encodeURIComponent(SAMPLE_GUEST_CSV)}`;

async function readGuestFile(file: File) {
  let text: string;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(await file.arrayBuffer());
  } catch {
    // Excel's plain "CSV" option drops Vietnamese accents
    throw new Error("File chưa đúng mã UTF-8. Trong Excel, hãy chọn lưu dạng “CSV UTF-8”.");
  }
  const parsed = parseGuestCsv(text);
  if (parsed.guests.length === 0) throw new Error("Không tìm thấy khách mời nào trong file.");
  if (parsed.guests.length > MAX_GUESTS) {
    throw new Error(`File có ${parsed.guests.length} khách. Mỗi lần nhập tối đa ${MAX_GUESTS}.`);
  }
  return parsed;
}

export function ImportModal({ weddingId, onClose, onImported }: ImportModalProps) {
  const [parsed, setParsed] = React.useState<ReturnType<typeof parseGuestCsv> | null>(null);
  const [fileName, setFileName] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [isImporting, setIsImporting] = React.useState(false);

  async function handleFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    setParsed(null);
    setFileName(file?.name ?? null);
    setError(null);
    if (!file) return;
    try {
      setParsed(await readGuestFile(file));
    } catch (caught) {
      setError(toErrorNotice(caught).text);
    }
  }

  async function handleImport() {
    if (!parsed) return;
    setIsImporting(true);
    setError(null);
    try {
      const result = await requestApi<{ importedCount: number; skippedCount: number }>(
        `/api/v1/weddings/${weddingId}/guests/import`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ guests: parsed.guests }),
        },
      );
      onImported(
        `Đã nhập ${result.importedCount} khách.${
          result.skippedCount > 0 ? ` Bỏ qua ${result.skippedCount} khách trùng mã.` : ""
        }`,
      );
    } catch (caught) {
      setError(toErrorNotice(caught).text);
      setIsImporting(false);
    }
  }

  return (
    <Modal title="Nhập khách từ CSV" onClose={onClose}>
      <div className="space-y-4 text-sm">
        <p className="text-ink-2">
          Cột cần có là tên khách. Số điện thoại, nhóm và mã khách có thể bỏ trống.
        </p>
        <Button size="sm" variant="outline" asChild>
          <a href={SAMPLE_URL} download="mau-khach-moi.csv">
            <Download className="h-3.5 w-3.5" /> Tải file mẫu
          </a>
        </Button>
        <label className="flex cursor-pointer flex-col items-center gap-2 rounded-2xl border border-dashed border-line-strong px-6 py-9 text-center transition-colors hover:border-brand hover:bg-brand-soft/40 has-focus-visible:border-brand has-focus-visible:ring-4 has-focus-visible:ring-brand/12">
          <FileUp aria-hidden="true" className="h-6 w-6 text-brand" />
          <span className="font-medium">{fileName ?? "Chọn file CSV"}</span>
          <span className="text-xs text-ink-3">{fileName ? "Bấm để đổi file khác" : "Lưu từ Excel hoặc Google Sheets đều được"}</span>
          <input type="file" accept=".csv,text/csv" onChange={handleFile} className="sr-only" />
        </label>
        {parsed && (
          <div className="rounded-xl bg-mist p-4">
            <p className="font-medium">
              Tìm thấy {parsed.guests.length} khách
              {parsed.skippedCount > 0 && `, bỏ qua ${parsed.skippedCount} dòng không có tên`}
            </p>
            <ul className="mt-2 space-y-1 text-ink-2">
              {parsed.guests.slice(0, PREVIEW_ROWS).map((guest, index) => (
                <li key={index} className="break-words">
                  {[guest.name, guest.phone, guest.group].filter(Boolean).join(" · ")}
                </li>
              ))}
              {parsed.guests.length > PREVIEW_ROWS && (
                <li>và {parsed.guests.length - PREVIEW_ROWS} khách khác</li>
              )}
            </ul>
          </div>
        )}
        <FieldError>{error}</FieldError>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Hủy
          </Button>
          <Button type="button" onClick={handleImport} disabled={!parsed || isImporting}>
            {isImporting ? "Đang nhập..." : "Nhập danh sách"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
