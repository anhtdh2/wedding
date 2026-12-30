import type { ThemeVariantConfig } from "../variant";
import { CEREMONY_FIRST, definePresets } from "./define";

export const NEO_TRADITIONAL_PRESETS = definePresets<ThemeVariantConfig>("neo-traditional")({
  "neo-traditional-01": {
    name: "Son Sắt — Tân Cổ Điển Đông Dương",
    blurb: "Giấy ngà, đầm sen vẽ tay, tên đỏ son. Trang trọng để mời họ hàng.",
    category: "NGU_HANH",
    elements: ["EARTH", "FIRE"],
    nguHanh: ["HOA", "MOC", "THO", "KIM"],
    styleTags: ["NEO_TRADITIONAL", "EXHIBITION"],
    colorTag: "RED",
    colors: ["#F8F2E7", "#FFFDF8", "#8B1E24", "#876620", "#2C1810", "#6E584B"],
    fonts: ["Cormorant Garamond", "Be Vietnam Pro"],
    opening: "WAX_SEAL",
    ambient: "PETALS",
    order: CEREMONY_FIRST,
    variant: {},
  },
});
