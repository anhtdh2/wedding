"use client";

import * as React from "react";
import {
  Download,
  Link2,
  MessageSquareText,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  Upload,
} from "lucide-react";
import { Badge, Button, Card, type BadgeProps } from "@happywed/ui";
import { TextAreaField } from "@/components/builder/fields";
import { toErrorNotice, type Notify } from "@/components/shared/notice";
import { requestApi } from "@/lib/api-client";
import { copyText } from "@happywed/themes/copy-text";
import {
  computeGuestStats,
  GUEST_GROUPS,
  PENDING_LABEL,
  RSVP_LABELS,
  SIDE_LABELS,
  type GuestRecord,
  type RsvpStatus,
} from "@/lib/guests";
import {
  buildGuestLink,
  DEFAULT_INVITE_TEMPLATE,
  formatInviteMessage,
} from "@/lib/invite-message";
import { slugifyVietnamese } from "@/lib/sanitize";
import { GuestFormModal } from "./GuestFormModal";
import { GuestStatsPanel } from "./GuestStatsPanel";
import { ImportModal } from "./ImportModal";
import type { ManagedWedding } from "./types";
import { useInviteTemplate } from "./use-invite-template";

interface GuestsTabProps {
  wedding: ManagedWedding;
  guests: GuestRecord[];
  setGuests: React.Dispatch<React.SetStateAction<GuestRecord[]>>;
  notify: Notify;
}

type OpenModal = { type: "form"; guest: GuestRecord | null } | { type: "import" };

const ALL = "ALL";
const NO_GROUP = "NO_GROUP";
const PENDING = "PENDING";

const RSVP_BADGES: Record<RsvpStatus, BadgeProps["variant"]> = {
  ATTENDING: "success",
  MAYBE: "warning",
  NOT_ATTENDING: "outline",
};

const FILTER_CLASSES =
  "h-10 rounded-full border border-stone-300 bg-white px-4 text-sm outline-none focus:border-stone-900";

const DATE_FORMAT = new Intl.DateTimeFormat("vi-VN", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "Asia/Ho_Chi_Minh",
});

function describeRsvp(guest: GuestRecord): string | null {
  if (!guest.rsvpStatus || guest.rsvpStatus === "NOT_ATTENDING") return null;
  const side = guest.sideAttending ? `, ${SIDE_LABELS[guest.sideAttending].toLowerCase()}` : "";
  return `${guest.attendingCount} người${side}`;
}

export function GuestsTab({ wedding, guests, setGuests, notify }: GuestsTabProps) {
  const [search, setSearch] = React.useState("");
  const [group, setGroup] = React.useState(ALL);
  const [status, setStatus] = React.useState(ALL);
  const [modal, setModal] = React.useState<OpenModal | null>(null);
  const [template, setTemplate] = useInviteTemplate(wedding.id);

  const stats = React.useMemo(() => computeGuestStats(guests), [guests]);
  const groups = [
    ...new Set([...GUEST_GROUPS, ...guests.flatMap((guest) => guest.group ?? [])]),
  ];

  const query = slugifyVietnamese(search);
  const queryDigits = search.replace(/\D/g, "");
  const visibleGuests = guests.filter(
    (guest) =>
      (!query ||
        slugifyVietnamese(guest.name).includes(query) ||
        (queryDigits !== "" && (guest.phone ?? "").replace(/\D/g, "").includes(queryDigits))) &&
      (group === ALL || (guest.group ?? NO_GROUP) === group) &&
      (status === ALL || (guest.rsvpStatus ?? PENDING) === status),
  );

  async function reload(message: string) {
    try {
      const data = await requestApi<{ guests: GuestRecord[] }>(
        `/api/v1/weddings/${wedding.id}/guests`,
        { cache: "no-store" },
      );
      setGuests(data.guests);
      notify({ text: message });
    } catch (error) {
      notify(toErrorNotice(error));
    }
  }

  function handleSaved(saved: GuestRecord) {
    setGuests((prev) =>
      prev.some((guest) => guest.id === saved.id)
        ? prev.map((guest) => (guest.id === saved.id ? saved : guest))
        : [saved, ...prev],
    );
    setModal(null);
    notify({ text: `Đã lưu ${saved.name}.` });
  }

  async function handleDelete(guest: GuestRecord) {
    if (!window.confirm(`Xóa ${guest.name}? Phản hồi của khách này cũng bị xóa.`)) return;
    try {
      await requestApi(`/api/v1/weddings/${wedding.id}/guests/${guest.id}`, { method: "DELETE" });
      setGuests((prev) => prev.filter((item) => item.id !== guest.id));
      notify({ text: `Đã xóa ${guest.name}.` });
    } catch (error) {
      notify(toErrorNotice(error));
    }
  }

  async function copy(text: string, message: string) {
    try {
      await copyText(text);
      notify({ text: message });
    } catch {
      notify({ text: "Trình duyệt không cho sao chép. Vui lòng thử trình duyệt khác.", isError: true });
    }
  }

  const getLink = (guest: GuestRecord) =>
    buildGuestLink(window.location.origin, wedding.slug, guest.code);

  const getMessage = (guest: GuestRecord) =>
    formatInviteMessage(template, {
      guestName: guest.name,
      coupleName: wedding.coupleName,
      link: getLink(guest),
    });

  return (
    <div className="space-y-6">
      <GuestStatsPanel stats={stats} />

      <div className="flex flex-wrap gap-2">
        <Button onClick={() => setModal({ type: "form", guest: null })}>
          <Plus className="h-4 w-4" /> Thêm khách
        </Button>
        <Button variant="outline" onClick={() => setModal({ type: "import" })}>
          <Upload className="h-4 w-4" /> Nhập CSV
        </Button>
        <Button asChild>
          <a href={`/api/v1/weddings/${wedding.id}/guests/export?format=xlsx`} download>
            <Download className="h-4 w-4" /> Xuất Excel (.xlsx)
          </a>
        </Button>
        <Button variant="ghost" asChild>
          <a href={`/api/v1/weddings/${wedding.id}/guests/export?format=csv`} download>
            Xuất CSV
          </a>
        </Button>
        <Button variant="ghost" onClick={() => void reload("Đã cập nhật danh sách.")}>
          <RefreshCw className="h-4 w-4" /> Làm mới
        </Button>
      </div>

      <details className="rounded-2xl border border-stone-200 bg-white">
        <summary className="cursor-pointer px-5 py-3 text-sm font-medium">
          Mẫu tin nhắn mời qua Zalo
        </summary>
        <div className="space-y-2 border-t border-stone-100 p-5">
          <TextAreaField
            label="Các chỗ {guestName}, {coupleName}, {link} sẽ được thay bằng thông tin của từng khách"
            rows={7}
            value={template}
            onChange={(event) => setTemplate(event.target.value)}
          />
          {!template.includes("{link}") && (
            <p className="text-xs text-amber-800">Mẫu đang thiếu {"{link}"} nên khách sẽ không có link thiệp.</p>
          )}
          <Button size="sm" variant="ghost" onClick={() => setTemplate(DEFAULT_INVITE_TEMPLATE)}>
            Dùng lại mẫu ban đầu
          </Button>
        </div>
      </details>

      <div className="grid gap-2 sm:grid-cols-[1fr_auto_auto]">
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          aria-label="Tìm khách"
          placeholder="Tìm theo tên hoặc số điện thoại"
          className={FILTER_CLASSES}
        />
        <select
          value={group}
          onChange={(event) => setGroup(event.target.value)}
          aria-label="Lọc theo nhóm"
          className={FILTER_CLASSES}
        >
          <option value={ALL}>Mọi nhóm</option>
          {groups.map((name) => (
            <option key={name}>{name}</option>
          ))}
          <option value={NO_GROUP}>Chưa phân nhóm</option>
        </select>
        <select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          aria-label="Lọc theo phản hồi"
          className={FILTER_CLASSES}
        >
          <option value={ALL}>Mọi phản hồi</option>
          <option value={PENDING}>{PENDING_LABEL}</option>
          {Object.entries(RSVP_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>

      {visibleGuests.length === 0 ? (
        <Card className="px-6 py-12 text-center text-sm text-stone-600">
          {guests.length === 0
            ? "Chưa có khách mời. Hãy thêm từng khách hoặc nhập danh sách từ file CSV."
            : "Không có khách nào khớp bộ lọc."}
        </Card>
      ) : (
        <ul className="divide-y divide-stone-100 rounded-2xl border border-stone-200 bg-white">
          {visibleGuests.map((guest) => (
            <li
              key={guest.id}
              className="grid gap-3 p-4 sm:px-5 lg:grid-cols-[1.4fr_1.2fr_auto] lg:items-center"
            >
              <div className="min-w-0">
                <p className="font-medium break-words">{guest.name}</p>
                <p className="text-sm break-words text-stone-600">
                  {[guest.phone, guest.group].filter(Boolean).join(" · ") || "Chưa có SĐT và nhóm"}
                </p>
                <p className="text-xs text-stone-500">
                  {guest.openedAt
                    ? `Mở thiệp ${DATE_FORMAT.format(new Date(guest.openedAt))}`
                    : "Chưa mở thiệp"}
                </p>
              </div>
              <div className="min-w-0 text-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={guest.rsvpStatus ? RSVP_BADGES[guest.rsvpStatus] : "outline"}>
                    {guest.rsvpStatus ? RSVP_LABELS[guest.rsvpStatus] : PENDING_LABEL}
                  </Badge>
                  <span className="text-stone-600">{describeRsvp(guest)}</span>
                </div>
                {guest.note && (
                  <p className="mt-1 break-words text-stone-600">Ghi chú: {guest.note}</p>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => void copy(getLink(guest), `Đã sao chép link của ${guest.name}.`)}
                >
                  <Link2 className="h-3.5 w-3.5" /> Copy link
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    void copy(getMessage(guest), `Đã sao chép lời mời gửi ${guest.name}.`)
                  }
                >
                  <MessageSquareText className="h-3.5 w-3.5" /> Lời mời Zalo
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  aria-label={`Sửa ${guest.name}`}
                  onClick={() => setModal({ type: "form", guest })}
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  aria-label={`Xóa ${guest.name}`}
                  onClick={() => void handleDelete(guest)}
                >
                  <Trash2 className="h-4 w-4 text-red-700" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {modal?.type === "form" && (
        <GuestFormModal
          weddingId={wedding.id}
          guest={modal.guest}
          onClose={() => setModal(null)}
          onSaved={handleSaved}
        />
      )}
      {modal?.type === "import" && (
        <ImportModal
          weddingId={wedding.id}
          onClose={() => setModal(null)}
          onImported={(summary) => {
            setModal(null);
            void reload(summary);
          }}
        />
      )}
    </div>
  );
}
