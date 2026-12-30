import { getEasternAstrology, NGU_HANH_LABELS_VI } from "./lunar";
import { ELEMENT_LABELS_VI, getZodiacInfo } from "./zodiac";
import type {
  CoupleSynergyResult,
  NguHanh,
  PersonAstrologyProfile,
  ScoredThemeRecommendation,
  ThemeMatchCandidate,
  WesternElement,
} from "./types";

// Ngũ Hành Tương Sinh: A generates B
const GENERATES: Record<NguHanh, NguHanh> = {
  MOC: "HOA",
  HOA: "THO",
  THO: "KIM",
  KIM: "THUY",
  THUY: "MOC",
};

// Bridge element that harmonizes two conflicting elements (Thông Quan)
const HARMONIZING_BRIDGE: Partial<Record<`${NguHanh}_${NguHanh}`, NguHanh>> = {
  KIM_MOC: "THUY",
  MOC_KIM: "THUY",
  MOC_THO: "HOA",
  THO_MOC: "HOA",
  THO_THUY: "KIM",
  THUY_THO: "KIM",
  THUY_HOA: "MOC",
  HOA_THUY: "MOC",
  HOA_KIM: "THO",
  KIM_HOA: "THO",
};

const ELEMENT_SYNERGY_POETRY: Record<string, string> = {
  "FIRE+WATER": "Cảm hứng ánh sáng rực rỡ giao thoa cùng chuyển động mềm mại đầy chất thơ",
  "FIRE+AIR": "Bản giao hưởng của đam mê rực cháy và nhịp điệu phóng khoáng hiện đại",
  "FIRE+EARTH": "Sự nồng ấm của ánh dương kết hợp vẻ đẹp vững chãi, sang trọng cổ điển",
  "FIRE+FIRE": "Nguồn năng lượng rực sáng, kiêu hãnh và đậm chất triển lãm nghệ thuật",
  "WATER+EARTH": "Vẻ đẹp dịu dàng sâu lắng neo đậu trên nền tảng tinh tế và bền vững",
  "WATER+AIR": "Chất thơ lãng mạn bay bổng hòa quyện cùng không gian tối giản thanh thoát",
  "WATER+WATER": "Chiều sâu cảm xúc tinh tế, mềm mại tựa ánh trăng và làn nước tĩnh lặng",
  "EARTH+AIR": "Cấu trúc biên tập chuẩn mực kết hợp sự thanh lịch tối giản vượt thời gian",
  "EARTH+EARTH": "Dấu ấn tinh xảo, trang trọng với gam màu tự nhiên ấm áp và trường tồn",
  "AIR+AIR": "Tinh thần đương đại bay bổng, bố cục tạp chí thanh thoát và giàu tính nghệ thuật",
};

function parseDateParts(input: Date | string): { year: number; month: number; day: number; iso: string } {
  if (typeof input === "string") {
    const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(input.trim());
    if (match) {
      const year = Number(match[1]);
      const month = Number(match[2]);
      const day = Number(match[3]);
      return {
        year,
        month,
        day,
        iso: `${match[1]}-${match[2]}-${match[3]}`,
      };
    }
  }
  const date = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(date.getTime())) {
    throw new Error(`Invalid date of birth: ${String(input)}`);
  }
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth() + 1;
  const day = date.getUTCDate();
  const iso = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  return { year, month, day, iso };
}

export function analyzePerson(dob: Date | string): PersonAstrologyProfile {
  const { year, month, day, iso } = parseDateParts(dob);
  return {
    solarDate: iso,
    zodiac: getZodiacInfo(month, day),
    eastern: getEasternAstrology(year, month, day),
  };
}

function getElementPairKey(a: WesternElement, b: WesternElement): string {
  const order: WesternElement[] = ["FIRE", "WATER", "EARTH", "AIR"];
  const sorted = [a, b].sort((x, y) => order.indexOf(x) - order.indexOf(y));
  return `${sorted[0]}+${sorted[1]}`;
}

export function analyzeCouple(
  groomDob: Date | string,
  brideDob: Date | string,
): CoupleSynergyResult {
  const groom = analyzePerson(groomDob);
  const bride = analyzePerson(brideDob);

  const gEl = groom.zodiac.element;
  const bEl = bride.zodiac.element;
  const gNh = groom.eastern.nguHanh;
  const bNh = bride.eastern.nguHanh;

  const recommendedElements: WesternElement[] = Array.from(new Set([gEl, bEl]));
  const recommendedNguHanhSet = new Set<NguHanh>([gNh, bNh]);

  let nguHanhRelationVi: string;
  if (gNh === bNh) {
    nguHanhRelationVi = `Lưỡng ${NGU_HANH_LABELS_VI[gNh]} đồng hành — đồng điệu khí chất, tôn vinh bản sắc chung`;
  } else if (GENERATES[gNh] === bNh || GENERATES[bNh] === gNh) {
    nguHanhRelationVi = `${NGU_HANH_LABELS_VI[gNh]} – ${NGU_HANH_LABELS_VI[bNh]} Tương Sinh — nâng đỡ và lan tỏa vượng khí viên mãn`;
  } else {
    const bridge = HARMONIZING_BRIDGE[`${gNh}_${bNh}`];
    if (bridge) {
      recommendedNguHanhSet.add(bridge);
      nguHanhRelationVi = `${NGU_HANH_LABELS_VI[gNh]} – ${NGU_HANH_LABELS_VI[bNh]} giao hòa qua hành ${NGU_HANH_LABELS_VI[bridge]} — cân bằng sắc độ và chiều sâu thẩm mỹ`;
    } else {
      nguHanhRelationVi = `Hòa quyện ngũ hành ${NGU_HANH_LABELS_VI[gNh]} & ${NGU_HANH_LABELS_VI[bNh]}`;
    }
  }

  const pairKey = getElementPairKey(gEl, bEl);
  const poetry =
    ELEMENT_SYNERGY_POETRY[pairKey] ??
    "Sự hòa quyện tinh tế giữa cá tính riêng biệt và vẻ đẹp nghệ thuật đương đại";

  const headlineVi = `Sự giao thoa giữa ${ELEMENT_LABELS_VI[gEl]} (${groom.zodiac.nameVi}) & ${ELEMENT_LABELS_VI[bEl]} (${bride.zodiac.nameVi})`;
  const poeticSummaryVi = `${headlineVi} — ${poetry}.`;

  const artDirectionTags = Array.from(
    new Set([
      ...groom.zodiac.aestheticKeywords.slice(0, 2),
      ...bride.zodiac.aestheticKeywords.slice(0, 2),
    ]),
  );

  return {
    groom,
    bride,
    headlineVi,
    poeticSummaryVi,
    nguHanhRelationVi,
    recommendedElements,
    recommendedNguHanh: Array.from(recommendedNguHanhSet),
    artDirectionTags,
  };
}

export function rankThemesForCouple<T extends ThemeMatchCandidate>(
  synergy: CoupleSynergyResult,
  themes: T[],
): ScoredThemeRecommendation<T>[] {
  const scored = themes.map((theme) => {
    let score = 20; // Base score for all curated High-Art themes
    const matchReasons: string[] = [];

    const themeElements = new Set(theme.elements.map((e) => e.toUpperCase()));
    const themeNguHanh = new Set(theme.nguHanh.map((n) => n.toUpperCase()));

    // Western Elements matching (up to +40 points)
    const matchedElements = synergy.recommendedElements.filter((el) => themeElements.has(el));
    if (matchedElements.length === synergy.recommendedElements.length && matchedElements.length > 0) {
      score += 40;
      matchReasons.push(
        `Hợp trọn vẹn nguyên tố ${matchedElements.map((e) => ELEMENT_LABELS_VI[e]).join(" & ")}`,
      );
    } else if (matchedElements.length > 0) {
      score += 24;
      matchReasons.push(
        `Hài hòa nguyên tố ${matchedElements.map((e) => ELEMENT_LABELS_VI[e]).join(", ")}`,
      );
    }

    // Eastern Ngu Hanh matching (up to +35 points)
    const matchedNguHanh = synergy.recommendedNguHanh.filter((nh) => themeNguHanh.has(nh));
    const coreMatched = [synergy.groom.eastern.nguHanh, synergy.bride.eastern.nguHanh].filter(
      (nh) => themeNguHanh.has(nh),
    );
    if (coreMatched.length >= 2) {
      score += 35;
      matchReasons.push(
        `Tương hợp Ngũ hành ${Array.from(new Set(coreMatched))
          .map((n) => NGU_HANH_LABELS_VI[n])
          .join(" & ")}`,
      );
    } else if (matchedNguHanh.length > 0) {
      score += 22;
      matchReasons.push(
        `Cân bằng sắc độ hành ${matchedNguHanh.map((n) => NGU_HANH_LABELS_VI[n]).join(", ")}`,
      );
    }

    // Category synergy bonus (+5 points)
    if (theme.category === "ASTROLOGY" || theme.category === "NGU_HANH") {
      score += 5;
    }

    const clampedScore = Math.min(100, score);
    const isRecommended = clampedScore >= 60;

    return {
      theme,
      matchScore: clampedScore,
      isRecommended,
      badgeLabel: isRecommended ? "Gợi ý theo Cung & Mệnh của bạn" : null,
      matchReasons,
    };
  });

  return scored.sort((a, b) => b.matchScore - a.matchScore);
}
