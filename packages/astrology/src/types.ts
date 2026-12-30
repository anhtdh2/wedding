export type ZodiacSign =
  | "ARIES"
  | "TAURUS"
  | "GEMINI"
  | "CANCER"
  | "LEO"
  | "VIRGO"
  | "LIBRA"
  | "SCORPIO"
  | "SAGITTARIUS"
  | "CAPRICORN"
  | "AQUARIUS"
  | "PISCES";

export type WesternElement = "FIRE" | "EARTH" | "AIR" | "WATER";

export type NguHanh = "KIM" | "MOC" | "THUY" | "HOA" | "THO";

export interface ZodiacInfo {
  sign: ZodiacSign;
  nameVi: string;
  symbol: string;
  element: WesternElement;
  elementVi: string;
  aestheticKeywords: string[];
}

export interface LunarDate {
  day: number;
  month: number;
  year: number;
  isLeap: boolean;
}

export interface EasternAstrologyInfo {
  lunarDate: LunarDate;
  can: string;
  chi: string;
  canChi: string;
  zodiacAnimalVi: string;
  nguHanh: NguHanh;
  nguHanhVi: string;
  napAmVi: string;
}

export interface PersonAstrologyProfile {
  solarDate: string; // YYYY-MM-DD
  zodiac: ZodiacInfo;
  eastern: EasternAstrologyInfo;
}

export interface CoupleSynergyResult {
  groom: PersonAstrologyProfile;
  bride: PersonAstrologyProfile;
  headlineVi: string;
  poeticSummaryVi: string;
  nguHanhRelationVi: string;
  recommendedElements: WesternElement[];
  recommendedNguHanh: NguHanh[];
  artDirectionTags: string[];
}

export interface ThemeMatchCandidate {
  id: string;
  code: string;
  name: string;
  category: string;
  tier: string;
  previewImage: string;
  demoUrl?: string | null;
  elements: string[];
  nguHanh: string[];
  styleTags: string[];
}

export interface ScoredThemeRecommendation<T extends ThemeMatchCandidate = ThemeMatchCandidate> {
  theme: T;
  matchScore: number; // 0 - 100
  isRecommended: boolean;
  badgeLabel: string | null;
  matchReasons: string[];
}
