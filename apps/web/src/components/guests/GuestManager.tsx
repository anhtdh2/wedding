"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, ExternalLink, PenLine } from "lucide-react";
import { Button, cn } from "@happywed/ui";
import type { GuestRecord } from "@/lib/guests";
import type { WishRecord } from "@/lib/wishes";
import { GuestsTab } from "./GuestsTab";
import type { ManagedWedding, Notice } from "./types";
import { WishesTab } from "./WishesTab";

interface GuestManagerProps {
  wedding: ManagedWedding;
  initialGuests: GuestRecord[];
  initialWishes: WishRecord[];
  initialModerateWishes: boolean;
}

type ManagerTab = "guests" | "wishes";

const NOTICE_DURATION_MS = 5000;

export function GuestManager({
  wedding,
  initialGuests,
  initialWishes,
  initialModerateWishes,
}: GuestManagerProps) {
  const [tab, setTab] = React.useState<ManagerTab>("guests");
  const [guests, setGuests] = React.useState(initialGuests);
  const [wishes, setWishes] = React.useState(initialWishes);
  const [notice, setNotice] = React.useState<Notice | null>(null);

  React.useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), NOTICE_DURATION_MS);
    return () => clearTimeout(timer);
  }, [notice]);

  const pendingWishCount = wishes.filter((wish) => !wish.isApproved).length;
  const tabs: Array<{ id: ManagerTab; label: string }> = [
    { id: "guests", label: `Khách mời (${guests.length})` },
    {
      id: "wishes",
      label: `Lời chúc (${wishes.length}${pendingWishCount > 0 ? `, ${pendingWishCount} chờ duyệt` : ""})`,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
      <Button variant="ghost" size="sm" className="-ml-3" asChild>
        <Link href="/dashboard">
          <ArrowLeft className="h-4 w-4" /> Dashboard
        </Link>
      </Button>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-3xl font-light break-words sm:text-4xl [font-family:var(--font-display-serif)]">
            {wedding.coupleName}
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            {wedding.viewCount} lượt xem thiệp
            {wedding.status === "DRAFT" && ". Thiệp là bản nháp nên khách chưa gửi được phản hồi."}
          </p>
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" asChild>
            <Link href={`/builder/${wedding.id}`}>
              <PenLine className="h-3.5 w-3.5" /> Chỉnh sửa
            </Link>
          </Button>
          {wedding.status !== "ARCHIVED" && (
            <Button size="sm" variant="outline" asChild>
              <a href={`/${wedding.slug}`} target="_blank" rel="noreferrer">
                <ExternalLink className="h-3.5 w-3.5" /> Xem thiệp
              </a>
            </Button>
          )}
        </div>
      </div>

      <div role="tablist" className="mt-6 flex gap-6 border-b border-stone-200">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            id={`manager-tab-${item.id}`}
            aria-selected={tab === item.id}
            aria-controls="manager-panel"
            onClick={() => setTab(item.id)}
            className={cn(
              "-mb-px border-b-2 py-3 text-sm transition-colors",
              tab === item.id
                ? "border-stone-900 font-medium text-stone-900"
                : "border-transparent text-stone-500 hover:text-stone-900",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div role="tabpanel" id="manager-panel" aria-labelledby={`manager-tab-${tab}`} className="pt-6">
        {tab === "guests" ? (
          <GuestsTab wedding={wedding} guests={guests} setGuests={setGuests} notify={setNotice} />
        ) : (
          <WishesTab
            weddingId={wedding.id}
            wishes={wishes}
            setWishes={setWishes}
            initialModerateWishes={initialModerateWishes}
            notify={setNotice}
          />
        )}
      </div>

      <div
        role="status"
        className="pointer-events-none fixed inset-x-4 bottom-5 z-50 flex justify-center empty:hidden"
      >
        {notice && (
          <p
            className={cn(
              "max-w-md rounded-2xl px-5 py-3 text-sm text-white shadow-xl",
              notice.isError ? "bg-red-700" : "bg-stone-900",
            )}
          >
            {notice.text}
          </p>
        )}
      </div>
    </div>
  );
}
