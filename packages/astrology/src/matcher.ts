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

/** What each pair of elements suggests for the look of the invitation. */
const ELEMENT_PAIR_ADVICE: Record<string, string> = {
  "FIRE+WATER":
    "Một người sôi nổi, một người dịu dàng. Màu ấm đi cùng ảnh nhẹ nhàng sẽ hợp với cả hai.",
  "FIRE+AIR":
    "Hai bạn đều thích sự mới mẻ. Mẫu kiểu tạp chí hoặc ảnh phim sẽ ra đúng chất hai bạn.",
  "FIRE+EARTH":
    "Nồng nhiệt mà vững vàng. Tông đỏ, cam đất và vàng đồng rất hợp để in tên hai bạn.",
  "FIRE+FIRE": "Hai người cùng rực rỡ. Cứ chọn màu nổi và một tấm ảnh thật lớn.",
  "WATER+EARTH": "Dịu dàng và đáng tin. Màu trầm, bố cục gọn gàng sẽ hợp với hai bạn.",
  "WATER+AIR": "Lãng mạn và nhẹ nhõm. Thiệp nhiều khoảng trống, màu trong trẻo là đẹp nhất.",
  "WATER+WATER": "Hai người cùng sống tình cảm. Xanh đêm, ánh trăng và nhạc chậm là của hai bạn.",
  "EARTH+AIR": "Người chỉn chu, người phóng khoáng. Mẫu tối giản, ít màu sẽ vừa ý cả hai.",
  "EARTH+EARTH": "Hai bạn đều thích sự chắc chắn. Mẫu truyền thống, màu đất ấm rất hợp.",
  "AIR+AIR": "Hai người cùng thích tự do. Mẫu sáng, thoáng, có chút dí dỏm là hợp nhất.",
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
    nguHanhRelationVi = `Hai bạn cùng mệnh ${NGU_HANH_LABELS_VI[gNh]}, dễ hợp nhau từ màu sắc tới nếp nhà.`;
  } else if (GENERATES[gNh] === bNh || GENERATES[bNh] === gNh) {
    const [giver, receiver] = GENERATES[gNh] === bNh ? [gNh, bNh] : [bNh, gNh];
    nguHanhRelationVi = `${NGU_HANH_LABELS_VI[giver]} sinh ${NGU_HANH_LABELS_VI[receiver]}: hai mệnh tương sinh, người này nâng đỡ người kia.`;
  } else {
    const bridge = HARMONIZING_BRIDGE[`${gNh}_${bNh}`];
    if (bridge) recommendedNguHanhSet.add(bridge);
    const pair = `${NGU_HANH_LABELS_VI[gNh]} và ${NGU_HANH_LABELS_VI[bNh]}`;
    nguHanhRelationVi = bridge
      ? `${pair} khác tính nhau, thêm chút màu của mệnh ${NGU_HANH_LABELS_VI[bridge]} là hài hòa.`
      : `${pair} đi cùng nhau.`;
  }

  const headlineVi = `Chú rể ${groom.zodiac.nameVi} (${ELEMENT_LABELS_VI[gEl]}), cô dâu ${bride.zodiac.nameVi} (${ELEMENT_LABELS_VI[bEl]})`;
  const poeticSummaryVi =
    ELEMENT_PAIR_ADVICE[getElementPairKey(gEl, bEl)] ??
    "Hai cá tính khác nhau, nên chọn mẫu mà cả hai cùng thích.";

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
    let score = 20; // Every theme starts here
    const matchReasons: string[] = [];

    const themeElements = new Set(theme.elements.map((e) => e.toUpperCase()));
    const themeNguHanh = new Set(theme.nguHanh.map((n) => n.toUpperCase()));

    // Western Elements matching (up to +40 points)
    const matchedElements = synergy.recommendedElements.filter((el) => themeElements.has(el));
    if (matchedElements.length === synergy.recommendedElements.length && matchedElements.length > 0) {
      score += 40;
      matchReasons.push(
        `Hợp cung của hai bạn (${matchedElements.map((e) => ELEMENT_LABELS_VI[e]).join(", ")})`,
      );
    } else if (matchedElements.length > 0) {
      score += 24;
      matchReasons.push(
        `Hợp nguyên tố ${matchedElements.map((e) => ELEMENT_LABELS_VI[e]).join(", ")}`,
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
        `Hợp mệnh ${Array.from(new Set(coreMatched))
          .map((n) => NGU_HANH_LABELS_VI[n])
          .join(", ")}`,
      );
    } else if (matchedNguHanh.length > 0) {
      score += 22;
      matchReasons.push(
        `Có màu của mệnh ${matchedNguHanh.map((n) => NGU_HANH_LABELS_VI[n]).join(", ")}`,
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
      badgeLabel: isRecommended ? "Hợp cung mệnh hai bạn" : null,
      matchReasons,
    };
  });

  return scored.sort((a, b) => b.matchScore - a.matchScore);
}
