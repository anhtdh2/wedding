/**
 * The layouts. A family is one component; its themes are colors, art and words given to that component.
 * This file is part of every invitation page, so it must stay small: presets belong in `presets/`.
 */
export const THEME_FAMILIES = {
  "arch-frame": { label: "Cổng vòm studio", prefix: "arch-" },
  "love-letter": { label: "Phong thư hoa", prefix: "letter-" },
  "imperial-lacquer": { label: "Sơn mài cung đình", prefix: "lacquer-" },
  "split-editorial": { label: "Trang đôi tạp chí", prefix: "split-" },
  "crystal-glass": { label: "Dạ tiệc pha lê", prefix: "crystal-" },
  "bento-grid": { label: "Ô ảnh trẻ trung", prefix: "bento-" },
  "minimal-type": { label: "Nghệ thuật chữ", prefix: "type-" },
  "color-veil": { label: "Màn sương", prefix: "veil-" },
  storybook: { label: "Tranh vẽ đôi mình", prefix: "storybook-" },
  "antique-mirror": { label: "Gương xưa", prefix: "antique-" },
  "vintage-film": { label: "Thước phim", prefix: "vintage-" },
  "seoul-lookbook": { label: "Nắng sớm Seoul", prefix: "seoul-" },
  "royal-curtain": { label: "Gấm và song hỷ", prefix: "royal-" },
  "coastal-passport": { label: "Vé máy bay", prefix: "coastal-" },
  "newsprint-gazette": { label: "Báo hỷ", prefix: "newsprint-" },
  "golden-joy": { label: "Song hỷ vàng", prefix: "golden-" },
  "editorial-vogue": { label: "Bìa tạp chí", prefix: "editorial-" },
  "quiet-luxury": { label: "Dạ tiệc điện ảnh", prefix: "quiet-" },
  "neo-traditional": { label: "Tân cổ điển", prefix: "neo-" },
  "zodiac-fire": { label: "Mặt trời", prefix: "zodiac-fire-" },
  "zodiac-water": { label: "Bầu trời sao", prefix: "zodiac-water-" },
  cinema: { label: "Màn ảnh rộng", prefix: "cinema-" },
  "lock-screen": { label: "Màn hình khóa", prefix: "lock-" },
  "pop-up": { label: "Thiệp nổi 3D", prefix: "popup-" },
  "kinetic-type": { label: "Chữ chuyển động", prefix: "kinetic-" },
  "ink-wash": { label: "Thủy mặc", prefix: "ink-" },
  "photo-orbit": { label: "Vòng ảnh 3D", prefix: "orbit-" },
  "vinyl-record": { label: "Đĩa than", prefix: "vinyl-" },
  "river-lantern": { label: "Đèn hoa đăng", prefix: "lantern-" },
} as const satisfies Record<string, { label: string; prefix: string }>;

export type ThemeFamily = keyof typeof THEME_FAMILIES;

const FAMILY_ENTRIES = Object.entries(THEME_FAMILIES) as Array<[ThemeFamily, { prefix: string }]>;

/** The family that draws a theme, read from its code. An unknown code gets the default theme's family. */
export function getThemeFamily(code: string): ThemeFamily {
  return FAMILY_ENTRIES.find(([, { prefix }]) => code.startsWith(prefix))?.[0] ?? "editorial-vogue";
}

/** The address of the theme's sample invitation: "demo-royal-curtain". */
export function getDemoSlug(code: string): string {
  return `demo-${code.replace(/-\d+$/, "")}`;
}
