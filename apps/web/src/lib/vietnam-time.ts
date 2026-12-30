// Vietnam has no daylight saving time
const VIETNAM_OFFSET_MS = 7 * 60 * 60 * 1000;

/** When the current day and month began in Vietnam. */
export function getVietnamPeriodStarts(now: Date): { dayStart: Date; monthStart: Date } {
  const local = new Date(now.getTime() + VIETNAM_OFFSET_MS);
  const year = local.getUTCFullYear();
  const month = local.getUTCMonth();
  return {
    dayStart: new Date(Date.UTC(year, month, local.getUTCDate()) - VIETNAM_OFFSET_MS),
    monthStart: new Date(Date.UTC(year, month, 1) - VIETNAM_OFFSET_MS),
  };
}
