"use client";

import * as React from "react";
import { Check, EyeOff, Trash2 } from "lucide-react";
import { Badge, Button, Card, cn } from "@happywed/ui";
import { useConfirm } from "@/components/shared/ConfirmDialog";
import { toErrorNotice, type Notify } from "@/components/shared/notice";
import { requestApi } from "@/lib/api-client";
import type { WishRecord } from "@/lib/wishes";

interface WishesTabProps {
  weddingId: string;
  wishes: WishRecord[];
  setWishes: React.Dispatch<React.SetStateAction<WishRecord[]>>;
  initialModerateWishes: boolean;
  notify: Notify;
}

type WishFilter = "ALL" | "PENDING" | "VISIBLE";

const FILTERS: Array<{ value: WishFilter; label: string; matches: (wish: WishRecord) => boolean }> = [
  { value: "ALL", label: "Tất cả", matches: () => true },
  { value: "PENDING", label: "Chờ duyệt", matches: (wish) => !wish.isApproved },
  { value: "VISIBLE", label: "Đang hiển thị", matches: (wish) => wish.isApproved },
];

const DATE_FORMAT = new Intl.DateTimeFormat("vi-VN", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "Asia/Ho_Chi_Minh",
});

const JSON_HEADERS = { "Content-Type": "application/json" };

export function WishesTab({
  weddingId,
  wishes,
  setWishes,
  initialModerateWishes,
  notify,
}: WishesTabProps) {
  const [filter, setFilter] = React.useState<WishFilter>("ALL");
  const [isModerated, setIsModerated] = React.useState(initialModerateWishes);
  const [isTogglingMode, setIsTogglingMode] = React.useState(false);

  const [confirmDialog, ask] = useConfirm();

  // Read again on every visit to this tab: guests keep writing while the page is open
  React.useEffect(() => {
    let isCurrent = true;
    requestApi<WishRecord[]>(`/api/v1/weddings/${weddingId}/wishes`, { cache: "no-store" })
      .then((latest) => isCurrent && setWishes(latest))
      .catch((error) => isCurrent && notify(toErrorNotice(error)));
    return () => {
      isCurrent = false;
    };
  }, [weddingId, setWishes, notify]);

  async function toggleModeration() {
    const next = !isModerated;
    setIsTogglingMode(true);
    try {
      await requestApi(`/api/v1/weddings/${weddingId}`, {
        method: "PATCH",
        headers: JSON_HEADERS,
        body: JSON.stringify({ moderateWishes: next }),
      });
      setIsModerated(next);
      notify({ text: next ? "Lời chúc mới sẽ chờ bạn duyệt." : "Lời chúc mới sẽ hiện ngay." });
    } catch (error) {
      notify(toErrorNotice(error));
    } finally {
      setIsTogglingMode(false);
    }
  }

  async function setApproval(wish: WishRecord, isApproved: boolean) {
    try {
      const updated = await requestApi<WishRecord>(
        `/api/v1/weddings/${weddingId}/wishes/${wish.id}`,
        { method: "PATCH", headers: JSON_HEADERS, body: JSON.stringify({ isApproved }) },
      );
      setWishes((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      notify({ text: isApproved ? "Lời chúc đã hiện trên thiệp." : "Đã ẩn lời chúc." });
    } catch (error) {
      notify(toErrorNotice(error));
    }
  }

  async function handleDelete(wish: WishRecord) {
    const isSure = await ask({
      title: "Xóa lời chúc này?",
      text: `Lời chúc của ${wish.guestName} sẽ mất hẳn, không lấy lại được.`,
      confirmLabel: "Xóa lời chúc",
    });
    if (!isSure) return;
    try {
      await requestApi(`/api/v1/weddings/${weddingId}/wishes/${wish.id}`, { method: "DELETE" });
      setWishes((prev) => prev.filter((item) => item.id !== wish.id));
      notify({ text: "Đã xóa lời chúc." });
    } catch (error) {
      notify(toErrorNotice(error));
    }
  }

  const activeFilter = FILTERS.find((item) => item.value === filter)!;
  const visibleWishes = wishes.filter(activeFilter.matches);

  return (
    <div className="space-y-5">
      {confirmDialog}
      <Card className="flex flex-wrap items-center justify-between gap-4 p-5">
        <div>
          <p className="font-medium">Duyệt lời chúc trước khi hiển thị</p>
          <p className="text-sm text-ink-2">
            {isModerated
              ? "Đang bật: lời chúc mới chỉ hiện sau khi bạn duyệt."
              : "Đang tắt: lời chúc mới hiện ngay trên thiệp."}
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={isModerated}
          aria-label="Duyệt lời chúc trước khi hiển thị"
          disabled={isTogglingMode}
          onClick={() => void toggleModeration()}
          className={cn(
            "relative h-7 w-12 shrink-0 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:opacity-60",
            isModerated ? "bg-ink" : "bg-line-strong",
          )}
        >
          <span
            className={cn(
              "absolute top-1 left-1 h-5 w-5 rounded-full bg-white transition-transform",
              isModerated && "translate-x-5",
            )}
          />
        </button>
      </Card>

      <div role="group" aria-label="Lọc lời chúc" className="flex flex-wrap gap-2">
        {FILTERS.map((item) => (
          <Button
            key={item.value}
            size="sm"
            variant={filter === item.value ? "primary" : "outline"}
            aria-pressed={filter === item.value}
            onClick={() => setFilter(item.value)}
          >
            {item.label} ({wishes.filter(item.matches).length})
          </Button>
        ))}
      </div>

      {visibleWishes.length === 0 ? (
        <Card className="px-6 py-12 text-center text-sm text-ink-2">
          {wishes.length === 0 ? "Chưa có lời chúc nào." : "Không có lời chúc nào ở mục này."}
        </Card>
      ) : (
        <ul className="divide-y divide-line rounded-2xl border border-line bg-white">
          {visibleWishes.map((wish) => (
            <li key={wish.id} className="grid gap-3 p-4 sm:grid-cols-[1fr_auto] sm:px-5">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-medium break-words">{wish.guestName}</p>
                  <Badge variant={wish.isApproved ? "success" : "warning"}>
                    {wish.isApproved ? "Đang hiển thị" : "Chờ duyệt"}
                  </Badge>
                </div>
                <p className="mt-1 text-sm break-words text-ink-2">{wish.message}</p>
                <p className="mt-1 text-xs text-ink-3">
                  {DATE_FORMAT.format(new Date(wish.createdAt))}
                </p>
              </div>
              <div className="flex items-start gap-1.5">
                <Button
                  size="sm"
                  variant={wish.isApproved ? "outline" : "primary"}
                  onClick={() => void setApproval(wish, !wish.isApproved)}
                >
                  {wish.isApproved ? (
                    <>
                      <EyeOff className="h-3.5 w-3.5" /> Ẩn
                    </>
                  ) : (
                    <>
                      <Check className="h-3.5 w-3.5" /> Duyệt
                    </>
                  )}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  aria-label={`Xóa lời chúc của ${wish.guestName}`}
                  onClick={() => void handleDelete(wish)}
                >
                  <Trash2 className="h-4 w-4 text-red-700" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
