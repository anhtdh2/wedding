/** Names typed on the home page wait here until the couple creates their invitation. */
const STORAGE_KEY = "happywed:couple";

export interface CoupleDraft {
  groomName: string;
  brideName: string;
}

export function saveCoupleDraft(draft: CoupleDraft): void {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
  } catch {
    // Storage can be blocked: the couple types their names again
  }
}

export function readCoupleDraft(): CoupleDraft | null {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "null") as Partial<CoupleDraft>;
    return { groomName: String(saved?.groomName ?? ""), brideName: String(saved?.brideName ?? "") };
  } catch {
    return null;
  }
}
