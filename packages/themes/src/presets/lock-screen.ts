import type { ThemeVariantConfig } from "../variant";
import { definePresets } from "./define";

export const LOCK_SCREEN_PRESETS = definePresets<ThemeVariantConfig>("lock-screen")({
  "lock-daylight-01": {
    name: "Cuộc Gọi Từ Tụi Mình",
    blurb: "Hai bạn gọi, khách nghe máy, thiệp mở ra như màn hình điện thoại.",
    elements: ["AIR", "WATER"],
    nguHanh: ["KIM", "THUY"],
    styleTags: ["YOUTHFUL", "MINIMAL"],
    colorTag: "BLUE",
    colors: ["#EEF1F6", "#FFFFFF", "#0A60D0", "#0B5BC4", "#14161B", "#5A6070"],
    fonts: ["Inter", "Inter"],
    opening: "SIGNATURE",
    variant: {},
  },
  "lock-rose-01": {
    name: "Tin Nhắn Hồng",
    blurb: "Bong bóng chat màu hồng dâu, hợp đôi nhắn tin cả ngày không chán.",
    elements: ["FIRE", "WATER"],
    nguHanh: ["HOA", "THUY"],
    styleTags: ["YOUTHFUL", "ROMANTIC"],
    colorTag: "BLUSH",
    colors: ["#FBEFF2", "#FFFFFF", "#C2255C", "#B32053", "#2B1720", "#7A5665"],
    fonts: ["Inter", "Inter"],
    opening: "SIGNATURE",
    variant: {},
  },
  "lock-midnight-01": {
    name: "Gọi Lúc Nửa Đêm",
    blurb: "Chế độ tối, chữ sáng, cuộc gọi của người không muốn cúp máy trước.",
    elements: ["WATER", "AIR"],
    nguHanh: ["THUY", "MOC"],
    styleTags: ["YOUTHFUL", "MINIMAL"],
    colorTag: "DARK",
    colors: ["#0B0C10", "#1B1D24", "#2FBF71", "#53D28C", "#F3F5F8", "#A2A8B5"],
    fonts: ["Inter", "Inter"],
    opening: "SIGNATURE",
    variant: {},
  },
});
