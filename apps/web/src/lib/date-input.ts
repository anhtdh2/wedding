import { convertSolarToLunar } from "@happywed/astrology";

export interface DayParts {
  year: number;
  /** 1 to 12. */
  month: number;
  day: number;
}

const pad = (value: number) => String(value).padStart(2, "0");

export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function toIsoDay({ year, month, day }: DayParts): string {
  return `${String(year).padStart(4, "0")}-${pad(month)}-${pad(day)}`;
}

export function parseIsoDay(value: string): DayParts | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!match) return null;
  const parts = { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) };
  const isReal = parts.month >= 1 && parts.month <= 12 && parts.day >= 1 && parts.day <= daysInMonth(parts.year, parts.month);
  return isReal ? parts : null;
}

/** "1996-08-05" -> "05/08/1996", the way dates are written in Vietnam. */
export function toTypedDay(value: string): string {
  const parts = parseIsoDay(value);
  return parts ? `${pad(parts.day)}/${pad(parts.month)}/${String(parts.year).padStart(4, "0")}` : "";
}

/** Puts the slashes in while a date is typed: "0508" -> "05/08", "5/8/1996" -> "05/08/1996". */
export function formatTypedDay(text: string): string {
  // A slash typed after one digit closes that part: 5/ means 05/
  const padded = text.replace(/(^|\/)(\d)(?=\/)/g, "$10$2");
  const digits = padded.replace(/\D/g, "").slice(0, 8);
  const parts = [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4)].filter(Boolean);
  const joined = parts.join("/");
  const isWaitingForNextPart = padded.endsWith("/") && (digits.length === 2 || digits.length === 4);
  return isWaitingForNextPart ? `${joined}/` : joined;
}

/** The ISO day of a finished "dd/mm/yyyy", or null while it is unfinished or impossible. */
export function readTypedDay(text: string): string | null {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text);
  if (!match) return null;
  const iso = `${match[3]}-${match[2]}-${match[1]}`;
  return parseIsoDay(iso) ? iso : null;
}

/** Moves by whole days, across months and years. */
export function addDays(parts: DayParts, days: number): DayParts {
  const date = new Date(Date.UTC(parts.year, parts.month - 1, parts.day + days));
  return { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate() };
}

/** Moves by whole months and stays inside the month it lands in: 31/01 + 1 month is 28/02. */
export function addMonths(parts: DayParts, months: number): DayParts {
  const index = parts.year * 12 + parts.month - 1 + months;
  const year = Math.floor(index / 12);
  const month = (index % 12) + 1;
  return { year, month, day: Math.min(parts.day, daysInMonth(year, month)) };
}

/** Empty places before the first of the month, in a week that starts on Monday. */
export function leadingBlanks(year: number, month: number): number {
  return (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 6) % 7;
}

/** The lunar day as printed small on Vietnamese calendars: the first of a month also names its month. */
export function lunarLabel({ year, month, day }: DayParts): string {
  const lunar = convertSolarToLunar(day, month, year);
  return lunar.day === 1 ? `1/${lunar.month}` : String(lunar.day);
}
