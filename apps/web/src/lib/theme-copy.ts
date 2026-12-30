import { toThemeCode, type ThemeCode } from "@happywed/themes/registry";

/** One line under a theme's name, telling couples whether it is for them. */
const THEME_BLURBS: Record<ThemeCode, string> = {
  "seoul-lookbook-01": "Ảnh tan vào giấy, nắng xuyên qua kẽ lá. Hợp với bộ ảnh Hàn Quốc.",
  "royal-curtain-01": "Gấm đỏ, song hỷ vàng, mẫu đơn. Có chỗ ghi tên ba mẹ hai bên.",
  "quiet-luxury-01": "Mở thiệp là ảnh sáng dần lên như phim. Hợp tiệc tối ở khách sạn.",
  "vintage-film-01": "Tấm ảnh rửa màu nắng, góc in ngày cưới. Hợp ảnh ngoại cảnh.",
  "newsprint-gazette-01": "Chuyện tình kể như một số báo đặc biệt, có cả phiếu cắt để báo tham dự.",
  "coastal-passport-01": "Thiệp là tấm vé máy bay, khách xé cuống vé để nhận lời. Hợp cưới xa.",
  "zodiac-fire-01": "Vòng mặt trời vàng trên nền nâu ấm. Hợp mệnh Hỏa, mệnh Thổ.",
  "zodiac-water-01": "Chạm để nối sao trên trời đêm. Hợp mệnh Thủy, mệnh Kim.",
  "editorial-vogue-01": "Tên hai bạn lên bìa tạp chí, chuyện tình thành bài phỏng vấn.",
  "neo-traditional-01": "Giấy ngà, đầm sen vẽ tay, tên đỏ son. Trang trọng để mời họ hàng.",
  "letter-ivory-01": "Phong bì ngà cài lan hồ điệp và chuỗi ngọc trai, ảnh cưới thò ra từ bên trong.",
  "letter-blush-01": "Phong bì hồng phấn, mẫu đơn nở ở góc. Dịu và rất con gái.",
  "letter-sage-01": "Phong bì xanh xám, mẫu đơn trắng và khuynh diệp. Hợp cưới sân vườn.",
  "letter-navy-01": "Phong bì xanh đêm, lan trắng, sáp vàng. Lịch lãm mà vẫn mềm.",
  "letter-burgundy-01": "Phong bì đỏ rượu, mẫu đơn đỏ, ngọc trai. Ấm và sang để mời họ hàng.",
  "letter-cocoa-01": "Phong bì nâu ca cao với hoa trắng. Hợp đám cưới mùa thu, mùa đông.",
  "veil-ocean-01": "Một tấm ảnh thật lớn tan dần vào xanh biển, tên hai bạn đứng trên đó.",
  "veil-forest-01": "Ảnh ngoài trời tan vào xanh rừng. Hợp ảnh sân vườn, Đà Lạt.",
  "veil-mocha-01": "Ảnh cận mặt tan vào nâu ấm như ảnh phim. Gần gũi và tình cảm.",
  "veil-garnet-01": "Ảnh tan vào đỏ lựu. Hợp ảnh áo dài mà vẫn muốn nét hiện đại.",
  "antique-mirror-01": "Khách bước qua tấm gương mạ vàng của bà để vào thiệp. Hoài cổ, có ngọc trai.",
  "golden-joy-01": "Gấm kem, song hỷ vàng nổi khối và mẫu đơn hồng. Truyền thống mà sáng sủa.",
  "storybook-sakura-01": "Không cần ảnh cưới: đôi vẽ tay dưới tán đào, thiệp như chiếc vé.",
  "storybook-maple-01": "Không cần ảnh cưới: đôi vẽ tay dưới gốc phong lá đỏ.",
  "storybook-lotus-01": "Không cần ảnh cưới: chú rể khăn đóng, cô dâu áo dài đỏ bên đầm sen.",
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
