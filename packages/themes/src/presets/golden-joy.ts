import type { MirrorVariant } from "../variant";
import { CEREMONY_FIRST, definePresets } from "./define";

export const GOLDEN_JOY_PRESETS = definePresets<MirrorVariant>("golden-joy")({
  "golden-joy-01": {
    name: "Song Hỷ Vàng",
    blurb: "Gấm kem, song hỷ vàng nổi khối và mẫu đơn hồng. Truyền thống mà sáng sủa.",
    category: "NGU_HANH",
    elements: ["EARTH", "FIRE"],
    nguHanh: ["THO", "KIM", "HOA"],
    styleTags: ["TRADITIONAL", "NEO_TRADITIONAL"],
    colorTag: "GOLD",
    colors: ["#FBF5E6", "#FFFDF6", "#8F1D22", "#896724", "#3A2A14", "#74613C"],
    fonts: ["Pinyon Script", "Be Vietnam Pro"],
    opening: "WAX_SEAL",
    ambient: "PETALS",
    order: CEREMONY_FIRST,
    variant: { flower: "peony-blush" },
  },
});
