"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { Button, Card } from "@happywed/ui";
import { useConfirm } from "@/components/shared/ConfirmDialog";
import { NoticeToast, toErrorNotice, useNotice } from "@/components/shared/notice";
import { requestApi } from "@/lib/api-client";
import { formatMegabytes } from "@/lib/format";
import type { CleanupResult, OrphanSummary } from "@/lib/orphan-cleanup";

function describeResult({ deletedCount, freedBytes, failedCount, remaining }: CleanupResult): string {
  return [
    `Đã xóa ${deletedCount} tệp, giải phóng ${formatMegabytes(freedBytes)}.`,
    failedCount > 0 ? `${failedCount} tệp không xóa được, xem log máy chủ.` : "",
    remaining.count > failedCount ? `Còn ${remaining.count} tệp, hãy bấm dọn tiếp.` : "",
  ]
    .filter(Boolean)
    .join(" ");
}

export function OrphanCleaner({ initial }: { initial: OrphanSummary }) {
  const router = useRouter();
  const [orphans, setOrphans] = React.useState(initial);
  const [isCleaning, setIsCleaning] = React.useState(false);
  const [notice, notify] = useNotice();
  const [confirmDialog, ask] = useConfirm();

  async function clean() {
    const isSure = await ask({
      title: `Xóa ${orphans.count} tệp mồ côi?`,
      text: `Giải phóng ${formatMegabytes(orphans.totalBytes)}. Tệp đã xóa không lấy lại được.`,
      confirmLabel: "Xóa vĩnh viễn",
    });
    if (!isSure) return;
    setIsCleaning(true);
    try {
      const result = await requestApi<CleanupResult>("/api/v1/admin/media/orphans", {
        method: "DELETE",
      });
      setOrphans(result.remaining);
      notify({ text: describeResult(result), isError: result.failedCount > 0 });
      router.refresh();
    } catch (error) {
      notify(toErrorNotice(error));
    } finally {
      setIsCleaning(false);
    }
  }

  return (
    <Card className="p-5">
      <h2 className="text-lg font-medium">Tệp mồ côi</h2>
      <p className="mt-1 text-sm text-ink-2">
        Ảnh và nhạc không còn thiệp nào sử dụng. Mã QR nhận tiền và biên lai không nằm trong số này.
      </p>
      <dl className="mt-4 flex gap-8">
        <div>
          <dt className="text-xs text-ink-3">Số tệp</dt>
          <dd className="text-2xl font-semibold tracking-[-0.03em] tabular-nums">{orphans.count}</dd>
        </div>
        <div>
          <dt className="text-xs text-ink-3">Dung lượng</dt>
          <dd className="text-2xl font-semibold tracking-[-0.03em] tabular-nums">{formatMegabytes(orphans.totalBytes)}</dd>
        </div>
      </dl>
      <Button
        className="mt-4"
        variant="destructive"
        disabled={orphans.count === 0 || isCleaning}
        onClick={() => void clean()}
      >
        <Trash2 className="h-4 w-4" /> {isCleaning ? "Đang dọn..." : "Dọn tệp mồ côi"}
      </Button>
      <NoticeToast notice={notice} />
      {confirmDialog}
    </Card>
  );
}
