const VIETNAM_OFFSET_MS = 7 * 60 * 60 * 1000;

/** ISO datetime -> `YYYY-MM-DDTHH:mm` in Vietnam time, the value of a date picker with a time. */
export function toVietnamDateTimeInput(iso: string): string {
  const time = new Date(iso).getTime();
  if (Number.isNaN(time)) return "";
  return new Date(time + VIETNAM_OFFSET_MS).toISOString().slice(0, 16);
}

/** `YYYY-MM-DDTHH:mm` (Vietnam time) -> stored ISO datetime plus its display label. */
export function fromVietnamDateTimeInput(value: string): { iso: string; label: string } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}:\d{2})/.exec(value);
  if (!match) return null;
  const [, year, month, day, time] = match;
  return {
    iso: `${year}-${month}-${day}T${time}:00+07:00`,
    label: `${day} . ${month} . ${year}`,
  };
}
