import {
  createDefaultWeddingContent,
  type OpeningStyle,
  type PublicWishItem,
  type WeddingContent,
} from "@happywed/themes";

interface DemoWedding {
  themeCode: string;
  groomName: string;
  brideName: string;
  openingStyle: OpeningStyle;
  fonts: WeddingContent["fonts"];
  palette: Partial<WeddingContent["colorPalette"]>;
}

const DEMO_WEDDINGS: Record<string, DemoWedding> = {
  "demo-zodiac-fire": {
    themeCode: "zodiac-fire-01",
    groomName: "Tuấn Kiệt",
    brideName: "Minh Anh",
    openingStyle: "WAX_SEAL",
    fonts: { display: "Cormorant Garamond", body: "Be Vietnam Pro" },
    palette: {
      bg: "#1A120E",
      surface: "#261B15",
      primary: "#D97742",
      accent: "#F4C27F",
      text: "#FAF3EB",
      muted: "#C4A894",
    },
  },
  "demo-zodiac-water": {
    themeCode: "zodiac-water-01",
    groomName: "Hoàng Nam",
    brideName: "Khánh Linh",
    openingStyle: "STAR_MAP",
    fonts: { display: "Playfair Display", body: "Be Vietnam Pro" },
    palette: {
      bg: "#0F1722",
      surface: "#162233",
      primary: "#7DA2C4",
      accent: "#DCE8F2",
      text: "#F4F8FC",
      muted: "#96AEC4",
    },
  },
  "demo-editorial-vogue": {
    themeCode: "editorial-vogue-01",
    groomName: "Minh Quân",
    brideName: "Ngọc Hân",
    openingStyle: "ENVELOPE",
    fonts: { display: "Prata", body: "Plus Jakarta Sans" },
    palette: {
      bg: "#FAF8F5",
      surface: "#FFFFFF",
      primary: "#1C1917",
      accent: "#A68B6A",
      text: "#1C1917",
      muted: "#78716C",
    },
  },
  "demo-neo-traditional": {
    themeCode: "neo-traditional-01",
    groomName: "Gia Bảo",
    brideName: "Thảo Vy",
    openingStyle: "WAX_SEAL",
    fonts: { display: "Cormorant Garamond", body: "Be Vietnam Pro" },
    palette: {
      bg: "#F8F2E7",
      surface: "#FFFDF8",
      primary: "#8B1E24",
      accent: "#C59B49",
      text: "#2C1810",
      muted: "#6E584B",
    },
  },
};

// Original artwork: the demos must not show the photos of a real couple
const DEMO_GALLERY: WeddingContent["gallery"] = [
  { id: "demo-1", url: "/demo/rings.webp", caption: "Cặp nhẫn của hai đứa", aspectRatio: "landscape" },
  { id: "demo-2", url: "/demo/flowers.webp", caption: "Bó hoa ngày dạm ngõ", aspectRatio: "portrait" },
  { id: "demo-3", url: "/demo/arch.webp", caption: "Khung cửa Hội An", aspectRatio: "portrait" },
  { id: "demo-4", url: "/demo/sea.webp", caption: "Đêm trăng ở Quy Nhơn", aspectRatio: "landscape" },
  { id: "demo-5", url: "/demo/table.webp", caption: "Mâm quả ngày cưới", aspectRatio: "square" },
  { id: "demo-6", url: "/demo/cover.webp", caption: "Chiều hoàng hôn cầu hôn", aspectRatio: "portrait" },
];

const DEMO_STORY_IMAGES = ["/demo/arch.webp"];

const DEMO_WISHES: PublicWishItem[] = [
  {
    id: "demo-wish-1",
    guestName: "Anh Tuấn & Gia đình",
    message: "Chúc hai bạn trăm năm hạnh phúc, luôn ngập tràn tiếng cười!",
    createdAt: "2026-12-30T00:00:00.000Z",
  },
  {
    id: "demo-wish-2",
    guestName: "Cô Hạnh",
    message: "Mừng hai cháu nên duyên, mong các cháu luôn nhường nhịn và thương nhau.",
    createdAt: "2026-12-29T00:00:00.000Z",
  },
];

export function getDemoWedding(slug: string) {
  const demo = Object.hasOwn(DEMO_WEDDINGS, slug) ? DEMO_WEDDINGS[slug] : undefined;
  if (!demo) return null;

  const base = createDefaultWeddingContent({
    groomName: demo.groomName,
    brideName: demo.brideName,
    astrologyBadge: "Sư Tử (Lửa) × Song Ngư (Nước)",
    openingStyle: demo.openingStyle,
    fonts: demo.fonts,
    colorPalette: demo.palette,
  });
  const content: WeddingContent = {
    ...base,
    heroData: { ...base.heroData, coverImageUrl: "/demo/cover.webp" },
    loveStory: base.loveStory.map((chapter, index) => ({
      ...chapter,
      imageUrl: DEMO_STORY_IMAGES[index],
    })),
    gallery: DEMO_GALLERY,
  };
  return { ...demo, content, wishes: DEMO_WISHES };
}
