interface Constellation {
  /** Stars in a 100 × 100 box. */
  stars: ReadonlyArray<readonly [x: number, y: number]>;
  /** Pairs of star indexes joined by a line. */
  lines: ReadonlyArray<readonly [from: number, to: number]>;
}

/** Simplified figures, keyed by the sign names used in the invitation's astrology badge. */
const ZODIAC_CONSTELLATIONS: Record<string, Constellation> = {
  "Bạch Dương": {
    stars: [[8, 34], [52, 40], [80, 56], [88, 72]],
    lines: [[0, 1], [1, 2], [2, 3]],
  },
  "Kim Ngưu": {
    stars: [[6, 14], [40, 42], [12, 4], [46, 50], [54, 56], [50, 46], [80, 72], [94, 88]],
    lines: [[0, 1], [2, 5], [1, 3], [5, 4], [3, 4], [4, 6], [6, 7]],
  },
  "Song Tử": {
    stars: [[28, 8], [58, 4], [32, 34], [60, 32], [24, 62], [64, 60], [14, 88], [34, 92], [58, 90], [80, 84]],
    lines: [[0, 2], [1, 3], [2, 3], [2, 4], [3, 5], [4, 6], [4, 7], [5, 8], [5, 9]],
  },
  "Cự Giải": {
    stars: [[48, 6], [50, 40], [46, 56], [14, 88], [84, 90]],
    lines: [[0, 1], [1, 2], [2, 3], [2, 4]],
  },
  "Sư Tử": {
    stars: [[6, 66], [28, 48], [30, 72], [68, 38], [76, 62], [64, 22], [74, 8], [88, 14]],
    lines: [[0, 1], [0, 2], [1, 2], [1, 3], [2, 4], [3, 4], [3, 5], [5, 6], [6, 7]],
  },
  "Xử Nữ": {
    stars: [[4, 40], [26, 46], [46, 34], [50, 62], [70, 28], [92, 12], [66, 82], [30, 92]],
    lines: [[0, 1], [1, 2], [1, 3], [2, 4], [4, 5], [3, 6], [3, 7]],
  },
  "Thiên Bình": {
    stars: [[50, 6], [18, 38], [78, 36], [12, 78], [28, 90], [84, 80]],
    lines: [[0, 1], [0, 2], [1, 2], [1, 3], [3, 4], [2, 5]],
  },
  "Bọ Cạp": {
    stars: [[86, 8], [92, 26], [82, 42], [66, 34], [54, 46], [44, 66], [38, 84], [22, 92], [8, 80], [12, 66]],
    lines: [[0, 3], [1, 3], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9]],
  },
  "Nhân Mã": {
    stars: [[88, 46], [66, 30], [66, 66], [44, 40], [40, 62], [22, 52], [18, 74], [50, 8]],
    lines: [[0, 1], [0, 2], [1, 2], [1, 3], [3, 4], [2, 4], [3, 5], [5, 6], [6, 4], [1, 7]],
  },
  "Ma Kết": {
    stars: [[6, 26], [16, 34], [46, 50], [92, 38], [82, 58], [58, 86], [40, 82]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 0]],
  },
  "Bảo Bình": {
    stars: [[4, 48], [28, 30], [48, 22], [56, 32], [66, 24], [60, 56], [44, 74], [84, 60], [92, 86]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [3, 5], [5, 6], [4, 7], [7, 8]],
  },
  "Song Ngư": {
    stars: [[12, 6], [22, 20], [8, 26], [30, 56], [40, 90], [62, 74], [82, 60], [94, 66], [90, 48]],
    lines: [[0, 1], [1, 2], [2, 0], [1, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 6]],
  },
};

/** For invitations without an astrology badge. */
const HEART: Constellation = {
  stars: [[50, 28], [32, 10], [10, 20], [12, 48], [50, 92], [88, 48], [90, 20], [68, 10]],
  lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 0]],
};

/** The couple's signs in the order the badge names them; the same sign twice is drawn once. */
export function findConstellations(astrologyBadge = ""): Constellation[] {
  const found = Object.entries(ZODIAC_CONSTELLATIONS)
    .map(([name, constellation]) => ({ position: astrologyBadge.indexOf(name), constellation }))
    .filter((match) => match.position !== -1)
    .sort((a, b) => a.position - b.position)
    .map((match) => match.constellation);
  return found.length > 0 ? found : [HEART];
}
