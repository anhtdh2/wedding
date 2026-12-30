import { toPackageTier } from "./package-tiers";

export const SIGNATURE_RETENTION_YEARS = 2;

const DATE_FORMAT = new Intl.DateTimeFormat("vi-VN", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: "Asia/Ho_Chi_Minh",
});

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function toTimes(values: unknown[]): number[] {
  return values
    .map((value) => (typeof value === "string" ? Date.parse(value) : NaN))
    .filter(Number.isFinite);
}

/** The last ceremony, or the date on the cover when no ceremony has one. Null when there is neither. */
function getLatestCeremonyTime(contentJson: unknown): number | null {
  if (!isRecord(contentJson)) return null;
  const events = Array.isArray(contentJson.events) ? contentJson.events.filter(isRecord) : [];
  const ceremonies = toTimes(events.map((event) => event.dateIso));
  if (ceremonies.length > 0) return Math.max(...ceremonies);
  const hero = isRecord(contentJson.heroData) ? contentJson.heroData : {};
  return toTimes([hero.weddingDateIso])[0] ?? null;
}

/**
 * When a paid invitation stops being shown; null means never. Signature lasts two years from the
 * wedding, or from the approval when the wedding is already over.
 *
 * `contentJson` is read as it is stored: a detail the schema refuses must not cost the couple time.
 */
export function computeWeddingExpiry(
  packageTier: string,
  approvedAt: Date,
  contentJson: unknown,
): Date | null {
  if (toPackageTier(packageTier) !== "SIGNATURE") return null;
  const expiry = new Date(
    Math.max(approvedAt.getTime(), getLatestCeremonyTime(contentJson) ?? -Infinity),
  );
  expiry.setUTCFullYear(expiry.getUTCFullYear() + SIGNATURE_RETENTION_YEARS);
  return expiry;
}

/** "Giữ đến 21/11/2029"; null for an invitation nobody has paid for. */
export function getRetentionLabel(wedding: {
  packageTier: string;
  expiresAt: string | Date | null;
}): string | null {
  if (toPackageTier(wedding.packageTier) === "FREE") return null;
  if (!wedding.expiresAt) return "Lưu mãi mãi";
  const expiresAt = new Date(wedding.expiresAt);
  const isOver = expiresAt.getTime() < Date.now();
  return `${isOver ? "Đã hết hạn lưu" : "Giữ đến"} ${DATE_FORMAT.format(expiresAt)}`;
}
