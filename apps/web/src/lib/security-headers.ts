interface SecurityHeaderOptions {
  /** `R2_PUBLIC_URL`: where uploaded photos and music are served from. */
  mediaUrl?: string;
  isDevelopment: boolean;
}

/** The origin of a URL; null for one that is missing or unusable, which must not break the policy. */
function toOrigin(url: string | undefined): string | null {
  if (!url || !URL.canParse(url)) return null;
  const { origin, protocol } = new URL(url);
  return protocol === "https:" || protocol === "http:" ? origin : null;
}

export function buildContentSecurityPolicy({
  mediaUrl,
  isDevelopment,
}: SecurityHeaderOptions): string {
  const media = [toOrigin(mediaUrl)].filter((origin) => origin !== null);
  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    // Next.js starts each page with inline scripts. Their nonces would need every page, the static
    // ones too, to be built again on each visit
    "script-src": ["'self'", "'unsafe-inline'", ...(isDevelopment ? ["'unsafe-eval'"] : [])],
    // Themes and animations set inline styles
    "style-src": ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
    "font-src": ["'self'", "https://fonts.gstatic.com"],
    // blob: and data: are photos being cropped, before they are uploaded
    "img-src": [
      "'self'",
      "blob:",
      "data:",
      "https://img.vietqr.io",
      // Pictures of the songs in the builder
      "https://i.ytimg.com",
      "https://*.public.blob.vercel-storage.com",
      ...media,
    ],
    "media-src": ["'self'", "blob:", "https://*.public.blob.vercel-storage.com", ...media],
    // Wedding songs play from their official videos
    "frame-src": ["'self'", "https://www.youtube-nocookie.com"],
    "connect-src": ["'self'", ...(isDevelopment ? ["ws:"] : [])],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "frame-ancestors": ["'self'"],
  };
  return Object.entries(directives)
    .map(([name, sources]) => `${name} ${sources.join(" ")}`)
    .join("; ");
}

export function buildSecurityHeaders(options: SecurityHeaderOptions) {
  return [
    { key: "Content-Security-Policy", value: buildContentSecurityPolicy(options) },
    { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "X-Frame-Options", value: "SAMEORIGIN" },
  ];
}
