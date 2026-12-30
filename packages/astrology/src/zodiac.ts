import type { WesternElement, ZodiacInfo, ZodiacSign } from "./types";

export const ELEMENT_LABELS_VI: Record<WesternElement, string> = {
  FIRE: "Lửa",
  EARTH: "Đất",
  AIR: "Khí",
  WATER: "Nước",
};

const ZODIAC_METADATA: Record<ZodiacSign, Omit<ZodiacInfo, "sign">> = {
  ARIES: {
    nameVi: "Bạch Dương",
    symbol: "♈",
    element: "FIRE",
    elementVi: "Lửa",
    aestheticKeywords: ["Ánh sáng mạnh mẽ", "Năng lượng tiên phong", "Tương phản sắc nét"],
  },
  TAURUS: {
    nameVi: "Kim Ngưu",
    symbol: "♉",
    element: "EARTH",
    elementVi: "Đất",
    aestheticKeywords: ["Chất liệu tự nhiên", "Sang trọng bền vững", "Tông ấm cổ điển"],
  },
  GEMINI: {
    nameVi: "Song Tử",
    symbol: "♊",
    element: "AIR",
    elementVi: "Khí",
    aestheticKeywords: ["Nhịp điệu linh hoạt", "Bố cục tạp chí", "Đương đại phóng khoáng"],
  },
  CANCER: {
    nameVi: "Cự Giải",
    symbol: "♋",
    element: "WATER",
    elementVi: "Nước",
    aestheticKeywords: ["Ánh trăng dịu nhẹ", "Cảm xúc hoài niệm", "Đường nét mềm mại"],
  },
  LEO: {
    nameVi: "Sư Tử",
    symbol: "♌",
    element: "FIRE",
    elementVi: "Lửa",
    aestheticKeywords: ["Hào quang rực rỡ", "Ánh vàng kim", "Dấu ấn hoàng gia"],
  },
  VIRGO: {
    nameVi: "Xử Nữ",
    symbol: "♍",
    element: "EARTH",
    elementVi: "Đất",
    aestheticKeywords: ["Tối giản tinh xảo", "Tỷ lệ hoàn mỹ", "Thanh lịch vượt thời gian"],
  },
  LIBRA: {
    nameVi: "Thiên Bình",
    symbol: "♎",
    element: "AIR",
    elementVi: "Khí",
    aestheticKeywords: ["Cân bằng nghệ thuật", "Haute Couture", "Lãng mạn duy mỹ"],
  },
  SCORPIO: {
    nameVi: "Bọ Cạp",
    symbol: "♏",
    element: "WATER",
    elementVi: "Nước",
    aestheticKeywords: ["Chiều sâu bí ẩn", "Điện ảnh tối giản", "Cảm xúc mãnh liệt"],
  },
  SAGITTARIUS: {
    nameVi: "Nhân Mã",
    symbol: "♐",
    element: "FIRE",
    elementVi: "Lửa",
    aestheticKeywords: ["Hành trình tự do", "Ánh hoàng hôn", "Phiêu lưu lãng mạn"],
  },
  CAPRICORN: {
    nameVi: "Ma Kết",
    symbol: "♑",
    element: "EARTH",
    elementVi: "Đất",
    aestheticKeywords: ["Kiến trúc kinh điển", "Vững chãi trang trọng", "Đơn sắc cao cấp"],
  },
  AQUARIUS: {
    nameVi: "Bảo Bình",
    symbol: "♒",
    element: "AIR",
    elementVi: "Khí",
    aestheticKeywords: ["Triển lãm đương đại", "Phá cách tinh tế", "Không gian thoáng mở"],
  },
  PISCES: {
    nameVi: "Song Ngư",
    symbol: "♓",
    element: "WATER",
    elementVi: "Nước",
    aestheticKeywords: ["Chất thơ mơ màng", "Chuyển động mềm mại", "Hiệu ứng màu nước"],
  },
};

export function getZodiacSign(month: number, day: number): ZodiacSign {
  if ((month === 3 && day >= 21) || (month === 4 && day <= 19)) return "ARIES";
  if ((month === 4 && day >= 20) || (month === 5 && day <= 20)) return "TAURUS";
  if ((month === 5 && day >= 21) || (month === 6 && day <= 20)) return "GEMINI";
  if ((month === 6 && day >= 21) || (month === 7 && day <= 22)) return "CANCER";
  if ((month === 7 && day >= 23) || (month === 8 && day <= 22)) return "LEO";
  if ((month === 8 && day >= 23) || (month === 9 && day <= 22)) return "VIRGO";
  if ((month === 9 && day >= 23) || (month === 10 && day <= 22)) return "LIBRA";
  if ((month === 10 && day >= 23) || (month === 11 && day <= 21)) return "SCORPIO";
  if ((month === 11 && day >= 22) || (month === 12 && day <= 21)) return "SAGITTARIUS";
  if ((month === 12 && day >= 22) || (month === 1 && day <= 19)) return "CAPRICORN";
  if ((month === 1 && day >= 20) || (month === 2 && day <= 18)) return "AQUARIUS";
  return "PISCES";
}

export function getZodiacInfo(month: number, day: number): ZodiacInfo {
  const sign = getZodiacSign(month, day);
  return {
    sign,
    ...ZODIAC_METADATA[sign],
  };
}
