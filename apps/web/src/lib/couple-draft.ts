import { createStoredValue } from "./stored-value";

export interface CoupleDraft {
  groomName: string;
  brideName: string;
}

export const MAX_DRAFT_NAME_LENGTH = 40;
/** Written on samples until the couple types their own names. */
export const SAMPLE_COUPLE: CoupleDraft = { groomName: "Hoàng Anh", brideName: "Hương" };
const NO_NAMES: CoupleDraft = { groomName: "", brideName: "" };

export function parseCoupleDraft(value: unknown): CoupleDraft | null {
  if (typeof value !== "object" || value === null) return null;
  const { groomName, brideName } = value as Record<string, unknown>;
  const toName = (name: unknown) => (typeof name === "string" ? name.slice(0, MAX_DRAFT_NAME_LENGTH) : "");
  return { groomName: toName(groomName), brideName: toName(brideName) };
}

/** Names typed anywhere on the site: every sample wears them, and the new invitation starts with them. */
export const coupleDraft = createStoredValue<CoupleDraft>({
  key: "thiephong:couple",
  empty: NO_NAMES,
  parse: parseCoupleDraft,
  readOld: () => sessionStorage.getItem("happywed:couple"),
});

/** "Hoàng Anh & Hương", or null until both names are there. */
export function formatCouple({ groomName, brideName }: CoupleDraft): string | null {
  return groomName.trim() && brideName.trim() ? `${groomName.trim()} & ${brideName.trim()}` : null;
}
