export interface Hsl {
  /** 0 to 360. */
  h: number;
  /** 0 to 100. */
  s: number;
  l: number;
}

export const HEX_COLOR = /^#[0-9a-f]{6}$/i;

export function hexToHsl(hex: string): Hsl {
  const [r, g, b] = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16) / 255) as [number, number, number];
  const max = Math.max(r, g, b);
  const range = max - Math.min(r, g, b);
  const l = max - range / 2;
  if (range === 0) return { h: 0, s: 0, l: Math.round(l * 100) };
  const sector = max === r ? ((g - b) / range + 6) % 6 : max === g ? (b - r) / range + 2 : (r - g) / range + 4;
  return {
    h: Math.round(sector * 60) % 360,
    s: Math.round((range / (1 - Math.abs(2 * l - 1))) * 100),
    l: Math.round(l * 100),
  };
}

export function hslToHex({ h, s, l }: Hsl): string {
  const light = l / 100;
  const reach = (s / 100) * Math.min(light, 1 - light);
  const channel = (offset: number) => {
    const k = (offset + h / 30) % 12;
    const value = light - reach * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(value * 255)
      .toString(16)
      .padStart(2, "0");
  };
  return `#${channel(0)}${channel(8)}${channel(4)}`.toUpperCase();
}
