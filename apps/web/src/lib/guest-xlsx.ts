import writeExcelFile from "write-excel-file/node";
import { escapeFormula } from "./csv";
import { formatDateTime } from "./format";
import {
  computeGuestStats,
  PENDING_LABEL,
  RSVP_LABELS,
  SIDE_LABELS,
  type GuestRecord,
} from "./guests";
import { buildGuestLink } from "./invite-message";

export const GUEST_SHEET_NAME = "Danh sách khách mời";
export const SUMMARY_SHEET_NAME = "Tổng hợp chốt bàn";

interface GuestWorkbookOptions {
  /** Site address the guests' links start with. */
  origin: string;
  slug: string;
  coupleName: string;
}

const HEADER_STYLE = {
  fontWeight: "bold",
  backgroundColor: "#1c1917",
  textColor: "#ffffff",
  alignVertical: "center",
  height: 24,
} as const;

/**
 * Text that Excel never runs: the "@" format keeps a cell text after it is edited, and the
 * apostrophe still protects whoever saves the sheet as CSV and opens that.
 */
function textCell(value: string) {
  return {
    type: String,
    value: escapeFormula(value),
    format: "@",
    wrap: true,
    alignVertical: "top",
  } as const;
}

function numberCell(value: number) {
  return { type: Number, value, align: "center", alignVertical: "top" } as const;
}

const GUEST_COLUMNS = [
  { title: "Tên khách", width: 28 },
  { title: "Nhóm", width: 16 },
  { title: "SĐT", width: 15 },
  { title: "Trạng thái", width: 17 },
  { title: "Số người", width: 10 },
  { title: "Dự tiệc", width: 16 },
  { title: "Ghi chú", width: 36 },
  { title: "Đã mở thiệp", width: 18 },
  { title: "Link cá nhân", width: 60 },
];

function buildGuestSheet(guests: GuestRecord[], { origin, slug }: GuestWorkbookOptions) {
  return [
    GUEST_COLUMNS.map(({ title }) => ({ ...HEADER_STYLE, value: title })),
    ...guests.map((guest) => {
      const isComing = guest.rsvpStatus !== null && guest.rsvpStatus !== "NOT_ATTENDING";
      return [
        textCell(guest.name),
        textCell(guest.group ?? ""),
        textCell(guest.phone ?? ""),
        textCell(guest.rsvpStatus ? RSVP_LABELS[guest.rsvpStatus] : PENDING_LABEL),
        isComing ? numberCell(guest.attendingCount) : null,
        textCell(isComing && guest.sideAttending ? SIDE_LABELS[guest.sideAttending] : ""),
        textCell(guest.note ?? ""),
        textCell(guest.openedAt ? formatDateTime(guest.openedAt) : "Chưa mở"),
        textCell(buildGuestLink(origin, slug, guest.code)),
      ];
    }),
  ];
}

function buildSummarySheet(guests: GuestRecord[], { coupleName }: GuestWorkbookOptions) {
  const stats = computeGuestStats(guests);
  const heading = (label: string) => [
    { ...HEADER_STYLE, value: label },
    { ...HEADER_STYLE, value: "Số lượng", align: "center" as const },
  ];
  const row = (label: string, value: number) => [textCell(label), numberCell(value)];
  return [
    [{ ...textCell(`Thiệp cưới ${coupleName}`), fontWeight: "bold" as const, fontSize: 14 }],
    [textCell(`Số liệu lúc ${formatDateTime(new Date())}`)],
    [],
    heading("Khách mời"),
    row("Tổng mời", stats.totalInvited),
    row("Đã mở thiệp", stats.openedCount),
    row("Đi", stats.attendingCount),
    row("Không đi", stats.notAttendingCount),
    row("Chưa chắc", stats.maybeCount),
    row("Chưa trả lời", stats.pendingCount),
    [],
    heading("Suất tiệc"),
    row("Tổng suất dự kiến", stats.expectedSeatsTotal),
    row("Tiệc Nhà Trai", stats.expectedSeatsGroom),
    row("Tiệc Nhà Gái", stats.expectedSeatsBride),
    row("Ghi chú ăn chay, dị ứng hoặc yêu cầu khác", stats.dietaryNotesCount),
    [],
    [
      textCell(
        "Suất tiệc chỉ tính khách đã báo đi. Khách dự cả hai tiệc cần một suất ở mỗi bên, nên hai bên cộng lại có thể lớn hơn tổng.",
      ),
    ],
  ];
}

/** The guest list and the seat count, as an Excel workbook. */
export function buildGuestWorkbook(
  guests: GuestRecord[],
  options: GuestWorkbookOptions,
): Promise<Buffer> {
  return writeExcelFile([
    {
      sheet: GUEST_SHEET_NAME,
      data: buildGuestSheet(guests, options),
      columns: GUEST_COLUMNS.map(({ width }) => ({ width })),
      stickyRowsCount: 1,
      orientation: "landscape",
    },
    {
      sheet: SUMMARY_SHEET_NAME,
      data: buildSummarySheet(guests, options),
      columns: [{ width: 46 }, { width: 14 }],
    },
  ]).toBuffer();
}
