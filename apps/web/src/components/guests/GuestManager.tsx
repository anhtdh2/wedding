"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, ExternalLink, PenLine } from "lucide-react";
import { Button, cn } from "@happywed/ui";
import { NoticeToast, useNotice } from "@/components/shared/notice";
import type { GuestRecord } from "@/lib/guests";
import type { WishRecord } from "@/lib/wishes";
import { GuestsTab } from "./GuestsTab";
import type { ManagedWedding } from "./types";
import { WishesTab } from "./WishesTab";

interface GuestManagerProps {
  wedding: ManagedWedding;
  initialGuests: GuestRecord[];
  initialWishes: WishRecord[];
  initialModerateWishes: boolean;
}

type ManagerTab = "guests" | "wishes";

export function GuestManager({
  wedding,
  initialGuests,
  initialWishes,
  initialModerateWishes,
}: GuestManagerProps) {
  const [tab, setTab] = React.useState<ManagerTab>("guests");
  const [guests, setGuests] = React.useState(initialGuests);
  const [wishes, setWishes] = React.useState(initialWishes);
  const [notice, notify] = useNotice();

  const pendingWishCount = wishes.filter((wish) => !wish.isApproved).length;
  const tabs: Array<{ id: ManagerTab; label: string }> = [
    { id: "guests", label: `Khách mời (${guests.length})` },
    {
      id: "wishes",
      label: `Lời chúc (${wishes.length}${pendingWishCount > 0 ? `, ${pendingWishCount} chờ duyệt` : ""})`,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-5 py-8 sm:px-6 sm:py-12">
      <Button variant="ghost" size="sm" className="-ml-3" asChild>
        <Link href="/dashboard">
          <ArrowLeft className="h-4 w-4" /> Thiệp của tôi
        </Link>
      </Button>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="headline text-4xl leading-[1.1] tracking-[-0.035em] break-words sm:text-5xl">
            {wedding.coupleName}
          </h1>
          <p className="mt-2 text-ink-3">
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

      <div role="tablist" className="mt-8 inline-flex max-w-full overflow-x-auto rounded-2xl bg-fill p-1">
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
              "h-10 rounded-xl px-5 text-sm whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-brand",
              tab === item.id ? "bg-white font-medium text-ink shadow-card" : "text-ink-3 hover:text-ink",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div role="tabpanel" id="manager-panel" aria-labelledby={`manager-tab-${tab}`} className="pt-6">
        {tab === "guests" ? (
          <GuestsTab wedding={wedding} guests={guests} setGuests={setGuests} notify={notify} />
        ) : (
          <WishesTab
            weddingId={wedding.id}
            wishes={wishes}
            setWishes={setWishes}
            initialModerateWishes={initialModerateWishes}
            notify={notify}
          />
        )}
      </div>

      <NoticeToast notice={notice} />
    </div>
  );
}
