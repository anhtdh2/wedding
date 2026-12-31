"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ExternalLink, Lock, LockOpen, PenLine } from "lucide-react";
import type { WeddingStatus } from "@happywed/database";
import { Badge, Button, Card } from "@happywed/ui";
import { useConfirm } from "@/components/shared/ConfirmDialog";
import { NoticeToast, toErrorNotice, useNotice } from "@/components/shared/notice";
import type { AdminWedding } from "@/lib/admin-data";
import { requestApi } from "@/lib/api-client";
import { formatDateTime } from "@/lib/format";
import { canPublishTheme } from "@/lib/package-tiers";
import { getRetentionLabel } from "@/lib/wedding-expiry";
import { WEDDING_STATUS_BADGES } from "@/lib/wedding-status";

/** An unlocked invitation goes live again only when its package still pays for its theme. */
function getUnlockedStatus(wedding: AdminWedding): WeddingStatus {
  return canPublishTheme(wedding.packageTier, wedding.themeTier) ? "PUBLISHED" : "DRAFT";
}

export function WeddingList({ weddings }: { weddings: AdminWedding[] }) {
  const router = useRouter();
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [notice, notify] = useNotice();
  const [confirmDialog, ask] = useConfirm();

  async function toggleLock(wedding: AdminWedding) {
    const isLocked = wedding.status === "ARCHIVED";
    const nextStatus = isLocked ? getUnlockedStatus(wedding) : "ARCHIVED";
    if (
      !isLocked &&
      !(await ask({
        title: `Khóa thiệp ${wedding.coupleName}?`,
        text: "Khách mời sẽ không mở được thiệp cho tới khi bạn mở khóa.",
        confirmLabel: "Khóa thiệp",
      }))
    ) {
      return;
    }
    setBusyId(wedding.id);
    try {
      await requestApi(`/api/v1/admin/weddings/${wedding.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      notify({
        text: isLocked
          ? `Đã mở khóa: ${WEDDING_STATUS_BADGES[nextStatus].label.toLowerCase()}.`
          : "Đã khóa thiệp.",
      });
      router.refresh();
    } catch (error) {
      notify(toErrorNotice(error));
    } finally {
      setBusyId(null);
    }
  }

  if (weddings.length === 0) {
    return (
      <Card className="mt-4 px-6 py-12 text-center text-sm text-ink-2">
        Không có thiệp nào phù hợp.
      </Card>
    );
  }

  return (
    <>
      <ul className="mt-4 divide-y divide-line rounded-2xl border border-line bg-white">
        {weddings.map((wedding) => {
          const status = WEDDING_STATUS_BADGES[wedding.status];
          const isLocked = wedding.status === "ARCHIVED";
          const retention = getRetentionLabel(wedding);
          const LockIcon = isLocked ? LockOpen : Lock;
          return (
            <li key={wedding.id} className="grid gap-3 p-5 lg:grid-cols-[1fr_auto] lg:items-center">
              <div className="min-w-0 space-y-1 text-sm">
                <p className="flex flex-wrap items-center gap-2">
                  <span className="text-base font-medium break-words">{wedding.coupleName}</span>
                  <Badge variant={status.variant}>{status.label}</Badge>
                  <Badge variant={wedding.packageTier === "FREE" ? "outline" : "accent"}>
                    {wedding.packageTier}
                  </Badge>
                </p>
                <p className="break-all text-ink-2">
                  /{wedding.slug}, {wedding.ownerEmail}
                </p>
                <p className="text-xs text-ink-3">
                  {wedding.themeName}. {wedding.viewCount} lượt xem. Tạo{" "}
                  {formatDateTime(wedding.createdAt)}.{" "}
                  {retention && <strong className="font-medium text-ink-2">{retention}</strong>}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant={wedding.packageTier === "COUTURE" ? "primary" : "outline"}
                  asChild
                >
                  <Link href={`/builder/${wedding.id}`}>
                    <PenLine className="h-3.5 w-3.5" /> Mở Builder hỗ trợ
                  </Link>
                </Button>
                {!isLocked && (
                  <Button size="sm" variant="outline" asChild>
                    <a href={`/${wedding.slug}`} target="_blank" rel="noreferrer">
                      <ExternalLink className="h-3.5 w-3.5" /> Xem thiệp
                    </a>
                  </Button>
                )}
                <Button
                  size="sm"
                  variant={isLocked ? "outline" : "destructive"}
                  disabled={busyId === wedding.id}
                  onClick={() => void toggleLock(wedding)}
                >
                  <LockIcon className="h-3.5 w-3.5" /> {isLocked ? "Mở khóa" : "Khóa thiệp"}
                </Button>
              </div>
            </li>
          );
        })}
      </ul>
      <NoticeToast notice={notice} />
      {confirmDialog}
    </>
  );
}
