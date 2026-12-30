import { toThemeCode, type ThemeCode } from "@happywed/themes/registry";

/** One line under a theme's name, telling couples whether it is for them. */
const THEME_BLURBS: Record<ThemeCode, string> = {
  "seoul-lookbook-01": "Nhiều khoảng trắng, ảnh studio lên nguyên khung. Hợp với bộ ảnh Hàn Quốc.",
  "royal-curtain-01": "Kéo rèm nhung đỏ là thấy song hỷ. Có chỗ ghi tên ba mẹ hai bên.",
  "quiet-luxury-01": "Ảnh đen trắng, khách chạm vào là lên màu. Hợp tiệc tối ở khách sạn.",
  "vintage-film-01": "Cuộn phim, ảnh lấy ngay và chữ viết tay. Hợp ảnh ngoại cảnh, màu nắng.",
  "newsprint-gazette-01": "Chuyện tình kể như một số báo đặc biệt, có cả phiếu cắt để báo tham dự.",
  "coastal-passport-01": "Thiệp là tấm vé máy bay, khách xé cuống vé để nhận lời. Hợp cưới xa.",
  "zodiac-fire-01": "Vòng mặt trời vàng trên nền nâu ấm. Hợp mệnh Hỏa, mệnh Thổ.",
  "zodiac-water-01": "Chạm để nối sao trên trời đêm. Hợp mệnh Thủy, mệnh Kim.",
  "editorial-vogue-01": "Tên hai bạn lên bìa tạp chí, chuyện tình thành bài phỏng vấn.",
  "neo-traditional-01": "Giấy ngà, khung chữ triện, đỏ son. Trang trọng để mời họ hàng.",
};

export function getThemeBlurb(code: string): string {
  return THEME_BLURBS[toThemeCode(code)];
}

/** The Vietnamese part of names such as "Lunar Tide — Giao Hưởng Ánh Trăng". */
export function getShortThemeName(name: string): string {
  return name.split(" — ").at(-1) ?? name;
}

/** A real screenshot of the theme on a phone, 390:844. */
export function getThemePhoneImage(code: string): string {
  return `/themes/${toThemeCode(code)}-phone.webp`;
}

export function getCreateWeddingHref(themeCode: string): string {
  return `/dashboard/new?theme=${encodeURIComponent(themeCode)}`;
}
