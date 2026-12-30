import type { Guest } from "@happywed/database";
import { slugifyVietnamese } from "./sanitize";

export const GUEST_GROUPS = ["NHÀ TRAI", "NHÀ GÁI", "BẠN BÈ"] as const;

export const RSVP_LABELS = {
  ATTENDING: "Sẽ tham dự",
  MAYBE: "Chưa chắc",
  NOT_ATTENDING: "Không tham dự",
} as const;

export const PENDING_LABEL = "Chưa phản hồi";

export const SIDE_LABELS = {
  GROOM: "Tiệc Nhà Trai",
  BRIDE: "Tiệc Nhà Gái",
  BOTH: "Cả hai tiệc",
} as const;

export type RsvpStatus = keyof typeof RSVP_LABELS;
export type AttendingSide = keyof typeof SIDE_LABELS;

/** A guest as the dashboard receives it: dates are ISO strings. */
export interface GuestRecord {
  id: string;
  code: string;
  name: string;
  phone: string | null;
  group: string | null;
  rsvpStatus: RsvpStatus | null;
  attendingCount: number;
  sideAttending: AttendingSide | null;
  note: string | null;
  openedAt: string | null;
  createdAt: string;
}

export const GUEST_SELECT = {
  id: true,
  code: true,
  name: true,
  phone: true,
  group: true,
  rsvpStatus: true,
  attendingCount: true,
  sideAttending: true,
  note: true,
  openedAt: true,
  createdAt: true,
} as const;

function isAttendingSide(value: string | null): value is AttendingSide {
  return value !== null && Object.hasOwn(SIDE_LABELS, value);
}

export function toGuestRecord(guest: Pick<Guest, keyof typeof GUEST_SELECT>): GuestRecord {
  return {
    ...guest,
    sideAttending: isAttendingSide(guest.sideAttending) ? guest.sideAttending : null,
    openedAt: guest.openedAt?.toISOString() ?? null,
    createdAt: guest.createdAt.toISOString(),
  };
}

/** "nhà trai", "Nha Trai" -> "NHÀ TRAI"; a group of the couple's own is kept as typed. */
export function normalizeGuestGroup(value: string): string | null {
  const key = slugifyVietnamese(value);
  return GUEST_GROUPS.find((group) => slugifyVietnamese(group) === key) ?? (value.trim() || null);
}

export interface GuestStats {
  totalInvited: number;
  openedCount: number;
  attendingCount: number;
  notAttendingCount: number;
  maybeCount: number;
  pendingCount: number;
  /** People coming, each counted once. */
  expectedSeatsTotal: number;
  /** Seats at the groom's party. Someone going to both parties needs a seat at each. */
  expectedSeatsGroom: number;
  /** Seats at the bride's party. */
  expectedSeatsBride: number;
  /** Guests not declining who left a note, which is where the form asks about food. */
  dietaryNotesCount: number;
}

type GuestForStats = Pick<
  GuestRecord,
  "openedAt" | "rsvpStatus" | "attendingCount" | "sideAttending" | "note"
>;

export function computeGuestStats(guests: GuestForStats[]): GuestStats {
  const countStatus = (status: RsvpStatus | null) =>
    guests.filter((guest) => guest.rsvpStatus === status).length;
  const attending = guests.filter((guest) => guest.rsvpStatus === "ATTENDING");
  const sumSeats = (list: GuestForStats[]) =>
    list.reduce((sum, guest) => sum + guest.attendingCount, 0);

  return {
    totalInvited: guests.length,
    openedCount: guests.filter((guest) => guest.openedAt !== null).length,
    attendingCount: attending.length,
    notAttendingCount: countStatus("NOT_ATTENDING"),
    maybeCount: countStatus("MAYBE"),
    pendingCount: countStatus(null),
    expectedSeatsTotal: sumSeats(attending),
    expectedSeatsGroom: sumSeats(attending.filter((guest) => guest.sideAttending !== "BRIDE")),
    expectedSeatsBride: sumSeats(attending.filter((guest) => guest.sideAttending !== "GROOM")),
    dietaryNotesCount: guests.filter(
      (guest) => guest.rsvpStatus !== "NOT_ATTENDING" && guest.note?.trim(),
    ).length,
  };
}
