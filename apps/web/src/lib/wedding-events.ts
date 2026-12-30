import { getEasternAstrology } from "@happywed/astrology";
import type { WeddingContent } from "@happywed/themes";
import { fromVietnamDateTimeInput, toVietnamDateTimeInput } from "./wedding-date";

export type CeremonyEvent = WeddingContent["events"][number];
export type FamilySide = CeremonyEvent["side"];

const WEEKDAYS_VI = ["Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];

const EVENT_TEMPLATES: Record<FamilySide, Pick<CeremonyEvent, "title" | "venueName">> = {
  BRIDE: { title: "Lễ Vu Quy — Nhà Gái", venueName: "Tư gia Nhà Gái" },
  GROOM: { title: "Lễ Thành Hôn — Nhà Trai", venueName: "Tư gia Nhà Trai" },
};

/** `YYYY-MM-DDTHH:mm` (Vietnam time) -> stored date, its display line and the lunar date. */
export function describeEventDate(
  value: string,
): Required<Pick<CeremonyEvent, "dateIso" | "timeLabel" | "lunarDateLabel">> | null {
  const parsed = fromVietnamDateTimeInput(value);
  if (!parsed) return null;

  const [year, month, day] = value.slice(0, 10).split("-").map(Number) as [number, number, number];
  const weekday = WEEKDAYS_VI[new Date(Date.UTC(year, month - 1, day)).getUTCDay()];
  const { lunarDate, canChi } = getEasternAstrology(year, month, day);

  return {
    dateIso: parsed.iso,
    timeLabel: `${value.slice(11, 16)} — ${weekday}, ${value.slice(8, 10)}/${value.slice(5, 7)}/${year}`,
    lunarDateLabel: `${lunarDate.day} tháng ${lunarDate.month}${lunarDate.isLeap ? " nhuận" : ""} năm ${canChi}`,
  };
}

function isSameMoment(isoA: string, isoB: string): boolean {
  return new Date(isoA).getTime() === new Date(isoB).getTime();
}

/** The ceremony whose date is "the wedding date": the family shown, or the groom's when both are. */
export function findMainEventIndex(content: WeddingContent): number {
  const side: FamilySide = content.ceremonyMode === "BRIDE_ONLY" ? "BRIDE" : "GROOM";
  const index = content.events.findIndex((event) => event.side === side);
  return index === -1 && content.ceremonyMode === "COMBINED" && content.events.length > 0
    ? 0
    : index;
}

export function isHeroDateInSync(content: WeddingContent): boolean {
  const mainEvent = content.events[findMainEventIndex(content)];
  return !mainEvent || isSameMoment(mainEvent.dateIso, content.heroData.weddingDateIso);
}

function withHeroDate(content: WeddingContent, dateIso: string): WeddingContent {
  const next = fromVietnamDateTimeInput(toVietnamDateTimeInput(dateIso));
  if (!next) return content;
  return {
    ...content,
    heroData: { ...content.heroData, weddingDateIso: next.iso, weddingDateLabel: next.label },
  };
}

export function syncHeroDateWithMainEvent(content: WeddingContent): WeddingContent {
  const mainEvent = content.events[findMainEventIndex(content)];
  return mainEvent ? withHeroDate(content, mainEvent.dateIso) : content;
}

/** Edits one ceremony. The cover date follows the main ceremony as long as the two matched. */
export function updateEvent(
  content: WeddingContent,
  index: number,
  patch: Partial<CeremonyEvent>,
): WeddingContent {
  const next = {
    ...content,
    events: content.events.map((event, i) => (i === index ? { ...event, ...patch } : event)),
  };
  const movesCoverDate =
    patch.dateIso !== undefined && index === findMainEventIndex(content) && isHeroDateInSync(content);
  return movesCoverDate ? syncHeroDateWithMainEvent(next) : next;
}

/** Edits the cover date. The main ceremony moves with it as long as the two matched. */
export function updateHeroDate(content: WeddingContent, value: string): WeddingContent {
  const date = describeEventDate(value);
  if (!date) return content;

  const next = withHeroDate(content, date.dateIso);
  if (!isHeroDateInSync(content)) return next;
  const mainIndex = findMainEventIndex(content);
  return {
    ...next,
    events: next.events.map((event, i) => (i === mainIndex ? { ...event, ...date } : event)),
  };
}

export function createEvent(content: WeddingContent, side: FamilySide): CeremonyEvent {
  const date = describeEventDate(toVietnamDateTimeInput(content.heroData.weddingDateIso));
  return {
    side,
    ...EVENT_TEMPLATES[side],
    ...(date ?? { dateIso: content.heroData.weddingDateIso, timeLabel: "", lunarDateLabel: "" }),
    address: "",
    mapsUrl: "",
  };
}
