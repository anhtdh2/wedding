/** The Vietnamese part of names such as "Lunar Tide — Giao Hưởng Ánh Trăng". */
export function getShortThemeName(name: string): string {
  return name.split(" — ").at(-1) ?? name;
}

/** A real screenshot of the theme on a phone, 390:844. */
export function getThemePhoneImage(code: string): string {
  return `/themes/${code}-phone.webp`;
}

export function getCreateWeddingHref(themeCode: string): string {
  return `/dashboard/new?theme=${encodeURIComponent(themeCode)}`;
}
