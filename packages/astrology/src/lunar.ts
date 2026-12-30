import type { EasternAstrologyInfo, LunarDate, NguHanh } from "./types";

const PI = Math.PI;
const VIETNAM_TIMEZONE = 7;

export const THIEN_CAN = [
  "Giáp",
  "Ất",
  "Bính",
  "Đinh",
  "Mậu",
  "Kỷ",
  "Canh",
  "Tân",
  "Nhâm",
  "Quý",
] as const;

export const DIA_CHI = [
  "Tý",
  "Sửu",
  "Dần",
  "Mão",
  "Thìn",
  "Tỵ",
  "Ngọ",
  "Mùi",
  "Thân",
  "Dậu",
  "Tuất",
  "Hợi",
] as const;

export const ZODIAC_ANIMALS_VI = [
  "Chuột",
  "Trâu",
  "Hổ",
  "Mèo",
  "Rồng",
  "Rắn",
  "Ngựa",
  "Dê",
  "Khỉ",
  "Gà",
  "Chó",
  "Lợn",
] as const;

export const NGU_HANH_LABELS_VI: Record<NguHanh, string> = {
  KIM: "Kim",
  MOC: "Mộc",
  THUY: "Thủy",
  HOA: "Hỏa",
  THO: "Thổ",
};

// 30 pairs of Luc Thap Hoa Giap (each pair covers 2 consecutive years in the 60-year cycle)
const NAP_AM_TABLE: ReadonlyArray<{ nguHanh: NguHanh; napAmVi: string }> = [
  { nguHanh: "KIM", napAmVi: "Hải Trung Kim" },
  { nguHanh: "HOA", napAmVi: "Lư Trung Hỏa" },
  { nguHanh: "MOC", napAmVi: "Đại Lâm Mộc" },
  { nguHanh: "THO", napAmVi: "Lộ Bàng Thổ" },
  { nguHanh: "KIM", napAmVi: "Kiếm Phong Kim" },
  { nguHanh: "HOA", napAmVi: "Sơn Đầu Hỏa" },
  { nguHanh: "THUY", napAmVi: "Giản Hạ Thủy" },
  { nguHanh: "THO", napAmVi: "Thành Đầu Thổ" },
  { nguHanh: "KIM", napAmVi: "Bạch Lạp Kim" },
  { nguHanh: "MOC", napAmVi: "Dương Liễu Mộc" },
  { nguHanh: "THUY", napAmVi: "Tuyền Trung Thủy" },
  { nguHanh: "THO", napAmVi: "Ốc Thượng Thổ" },
  { nguHanh: "HOA", napAmVi: "Tích Lịch Hỏa" },
  { nguHanh: "MOC", napAmVi: "Tùng Bách Mộc" },
  { nguHanh: "THUY", napAmVi: "Trường Lưu Thủy" },
  { nguHanh: "KIM", napAmVi: "Sa Trung Kim" },
  { nguHanh: "HOA", napAmVi: "Sơn Hạ Hỏa" },
  { nguHanh: "MOC", napAmVi: "Bình Địa Mộc" },
  { nguHanh: "THO", napAmVi: "Bích Thượng Thổ" },
  { nguHanh: "KIM", napAmVi: "Kim Bạch Kim" },
  { nguHanh: "HOA", napAmVi: "Phú Đăng Hỏa" },
  { nguHanh: "THUY", napAmVi: "Thiên Hà Thủy" },
  { nguHanh: "THO", napAmVi: "Đại Trạch Thổ" },
  { nguHanh: "KIM", napAmVi: "Thoa Xuyến Kim" },
  { nguHanh: "MOC", napAmVi: "Tang Đố Mộc" },
  { nguHanh: "THUY", napAmVi: "Đại Khê Thủy" },
  { nguHanh: "THO", napAmVi: "Sa Trung Thổ" },
  { nguHanh: "HOA", napAmVi: "Thiên Thượng Hỏa" },
  { nguHanh: "MOC", napAmVi: "Thạch Lựu Mộc" },
  { nguHanh: "THUY", napAmVi: "Đại Hải Thủy" },
];

// =========================================================================
// Vietnamese Astronomical Lunar Calendar Conversion (Ho Ngoc Duc algorithm)
// =========================================================================

function jdFromDate(dd: number, mm: number, yy: number): number {
  const a = Math.floor((14 - mm) / 12);
  const y = yy + 4800 - a;
  const m = mm + 12 * a - 3;
  let jd =
    dd +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045;
  if (jd < 2299161) {
    jd = dd + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - 32083;
  }
  return jd;
}

function newMoon(k: number): number {
  const T = k / 1236.85;
  const T2 = T * T;
  const T3 = T2 * T;
  const dr = PI / 180;
  let Jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
  Jd1 += 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
  const M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
  const Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
  const F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
  let C1 = (0.1734 - 0.000393 * T) * Math.sin(M * dr) + 0.0021 * Math.sin(2 * dr * M);
  C1 -= 0.4068 * Math.sin(Mpr * dr) + 0.0161 * Math.sin(dr * 2 * Mpr);
  C1 -= 0.0004 * Math.sin(dr * 3 * Mpr);
  C1 += 0.0104 * Math.sin(dr * 2 * F) - 0.0051 * Math.sin(dr * (M + Mpr));
  C1 -= 0.0074 * Math.sin(dr * (M - Mpr)) + 0.0004 * Math.sin(dr * (2 * F + M));
  C1 -= 0.0004 * Math.sin(dr * (2 * F - M)) - 0.0006 * Math.sin(dr * (2 * F + Mpr));
  C1 += 0.001 * Math.sin(dr * (2 * F - Mpr)) + 0.0005 * Math.sin(dr * (2 * Mpr + M));
  const deltat =
    T < -11
      ? 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3
      : -0.000278 + 0.000265 * T + 0.000262 * T2;
  return Jd1 + C1 - deltat;
}

function sunLongitude(jdn: number): number {
  const T = (jdn - 2451545.0) / 36525;
  const T2 = T * T;
  const dr = PI / 180;
  const M = 357.5291 + 35999.0503 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
  const L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
  let DL = (1.9146 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M);
  DL += (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * M) + 0.00029 * Math.sin(dr * 3 * M);
  let L = (L0 + DL) * dr;
  L -= PI * 2 * Math.floor(L / (PI * 2));
  return L;
}

function getSunLongitude(dayNumber: number, timeZone: number): number {
  return Math.floor((sunLongitude(dayNumber - 0.5 - timeZone / 24) / PI) * 6);
}

function getNewMoonDay(k: number, timeZone: number): number {
  return Math.floor(newMoon(k) + 0.5 + timeZone / 24);
}

function getLunarMonth11(yy: number, timeZone: number): number {
  const off = jdFromDate(31, 12, yy) - 2415021;
  const k = Math.floor(off / 29.530588853);
  let nm = getNewMoonDay(k, timeZone);
  const sunLong = getSunLongitude(nm, timeZone);
  if (sunLong >= 9) {
    nm = getNewMoonDay(k - 1, timeZone);
  }
  return nm;
}

function getLeapMonthOffset(a11: number, timeZone: number): number {
  const k = Math.floor((a11 - 2415021.076998695) / 29.530588853 + 0.5);
  let last = 0;
  let i = 1;
  let arc = getSunLongitude(getNewMoonDay(k + i, timeZone), timeZone);
  do {
    last = arc;
    i++;
    arc = getSunLongitude(getNewMoonDay(k + i, timeZone), timeZone);
  } while (arc !== last && i < 14);
  return i - 1;
}

export function convertSolarToLunar(
  dd: number,
  mm: number,
  yy: number,
  timeZone = VIETNAM_TIMEZONE,
): LunarDate {
  const dayNumber = jdFromDate(dd, mm, yy);
  const k = Math.floor((dayNumber - 2415021.076998695) / 29.530588853);
  let monthStart = getNewMoonDay(k + 1, timeZone);
  if (monthStart > dayNumber) {
    monthStart = getNewMoonDay(k, timeZone);
  }
  let a11 = getLunarMonth11(yy, timeZone);
  let b11 = a11;
  let lunarYear: number;
  if (a11 >= monthStart) {
    lunarYear = yy;
    a11 = getLunarMonth11(yy - 1, timeZone);
  } else {
    lunarYear = yy + 1;
    b11 = getLunarMonth11(yy + 1, timeZone);
  }
  const lunarDay = dayNumber - monthStart + 1;
  const diff = Math.floor((monthStart - a11) / 29);
  let isLeap = false;
  let lunarMonth = diff + 11;
  if (b11 - a11 > 365) {
    const leapMonthDiff = getLeapMonthOffset(a11, timeZone);
    if (diff >= leapMonthDiff) {
      lunarMonth = diff + 10;
      if (diff === leapMonthDiff) {
        isLeap = true;
      }
    }
  }
  if (lunarMonth > 12) {
    lunarMonth -= 12;
  }
  if (lunarMonth >= 11 && diff < 4) {
    lunarYear -= 1;
  }
  return {
    day: lunarDay,
    month: lunarMonth,
    year: lunarYear,
    isLeap,
  };
}

export function getEasternAstrology(year: number, month: number, day: number): EasternAstrologyInfo {
  const lunarDate = convertSolarToLunar(day, month, year);
  const canIndex = (((lunarDate.year + 6) % 10) + 10) % 10;
  const chiIndex = (((lunarDate.year + 8) % 12) + 12) % 12;
  const cycleIndex = (((lunarDate.year - 4) % 60) + 60) % 60;
  const napAm = NAP_AM_TABLE[Math.floor(cycleIndex / 2)]!;

  const can = THIEN_CAN[canIndex]!;
  const chi = DIA_CHI[chiIndex]!;
  const zodiacAnimalVi = ZODIAC_ANIMALS_VI[chiIndex]!;

  return {
    lunarDate,
    can,
    chi,
    canChi: `${can} ${chi}`,
    zodiacAnimalVi,
    nguHanh: napAm.nguHanh,
    nguHanhVi: NGU_HANH_LABELS_VI[napAm.nguHanh],
    napAmVi: napAm.napAmVi,
  };
}
