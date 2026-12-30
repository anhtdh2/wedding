/** Keeps the page the visitor was going to while they move between sign-in and sign-up. */
export function withCallbackUrl(path: "/login" | "/register", callbackUrl: string | null): string {
  return callbackUrl ? `${path}?callbackUrl=${encodeURIComponent(callbackUrl)}` : path;
}
