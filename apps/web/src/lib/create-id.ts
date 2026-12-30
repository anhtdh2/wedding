/** Id for a list item. `crypto.randomUUID` is missing when a phone opens the dev server over http. */
export function createId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
