import { buildCsv, parseCsv } from "./csv";
import {
  normalizeGuestGroup,
  PENDING_LABEL,
  RSVP_LABELS,
  SIDE_LABELS,
  type GuestRecord,
} from "./guests";
import { slugifyVietnamese } from "./sanitize";

export interface ImportedGuest {
  name: string;
  phone?: string;
  group?: string;
  code?: string;
}

const COLUMN_ORDER = ["name", "phone", "group", "code"] as const;
type Column = (typeof COLUMN_ORDER)[number];

/** Header names accepted for each column, without accents. */
const COLUMN_NAMES: Record<Column, string[]> = {
  name: ["ten", "ten-khach", "ten-khach-moi", "ho-ten", "ho-va-ten", "danh-xung", "name"],
  phone: ["sdt", "so-dien-thoai", "dien-thoai", "phone"],
  group: ["nhom", "nhom-khach", "group"],
  code: ["ma", "ma-khach", "code"],
};

const DATE_FORMAT = new Intl.DateTimeFormat("vi-VN", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "Asia/Ho_Chi_Minh",
});

export const SAMPLE_GUEST_CSV = buildCsv([
  ["Tên khách mời", "Số điện thoại", "Nhóm", "Mã khách"],
  ["Anh Tuấn & Gia đình", "0912345678", "NHÀ TRAI", ""],
  ["Cô Hạnh, chú Bình", "0987654321", "NHÀ GÁI", ""],
  ["Nhóm bạn đại học", "", "BẠN BÈ", "ban-dai-hoc"],
]);

/** Excel drops the leading zero of a phone number it took for a number. */
function restorePhone(value: string): string {
  return /^\d{9}$/.test(value) ? `0${value}` : value;
}

/** Undoes the apostrophe that `buildCsv` puts before formula characters. */
function unescapeCell(value: string): string {
  return value.replace(/^'(?=\s*[=+\-@])/, "");
}

/** Reads a guest list. Without a header row, columns are name, phone, group, code in that order. */
export function parseGuestCsv(text: string): {
  guests: ImportedGuest[];
  /** Rows left out because they have no name. */
  skippedCount: number;
} {
  const rows = parseCsv(text);
  const header = (rows[0] ?? []).map(slugifyVietnamese);
  const headerColumns = header.map((title) =>
    COLUMN_ORDER.find((column) => COLUMN_NAMES[column].includes(title)),
  );
  const hasHeader = headerColumns.includes("name");
  const columns = hasHeader ? headerColumns : COLUMN_ORDER;

  const parsed = rows.slice(hasHeader ? 1 : 0).map((row) => {
    const read = (column: Column) => {
      const index = columns.indexOf(column);
      return unescapeCell(index === -1 ? "" : (row[index] ?? ""));
    };
    return {
      name: read("name"),
      phone: restorePhone(read("phone")) || undefined,
      group: normalizeGuestGroup(read("group")) ?? undefined,
      code: read("code") || undefined,
    };
  });
  const guests = parsed.filter((guest) => guest.name);
  return { guests, skippedCount: parsed.length - guests.length };
}

export function buildGuestCsv(guests: GuestRecord[]): string {
  return buildCsv([
    [
      "Tên khách mời",
      "Số điện thoại",
      "Nhóm",
      "Mã khách",
      "Phản hồi",
      "Số người",
      "Dự tiệc",
      "Ghi chú",
      "Mở thiệp lúc",
    ],
    ...guests.map((guest) => {
      const isComing = guest.rsvpStatus !== null && guest.rsvpStatus !== "NOT_ATTENDING";
      return [
        guest.name,
        guest.phone ?? "",
        guest.group ?? "",
        guest.code,
        guest.rsvpStatus ? RSVP_LABELS[guest.rsvpStatus] : PENDING_LABEL,
        isComing ? guest.attendingCount : "",
        isComing && guest.sideAttending ? SIDE_LABELS[guest.sideAttending] : "",
        guest.note ?? "",
        guest.openedAt ? DATE_FORMAT.format(new Date(guest.openedAt)) : "",
      ];
    }),
  ]);
}
