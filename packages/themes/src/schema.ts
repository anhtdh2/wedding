import { z } from "zod";

export const SectionIdSchema = z.enum([
  "hero",
  "countdown",
  "loveStory",
  "eventInfo",
  "gallery",
  "rsvp",
  "guestbook",
  "weddingGift",
]);

export type SectionId = z.infer<typeof SectionIdSchema>;

export const OpeningStyleSchema = z.enum(["ENVELOPE", "WAX_SEAL", "STAR_MAP", "NONE"]);
export type OpeningStyle = z.infer<typeof OpeningStyleSchema>;

export const CeremonyModeSchema = z.enum(["COMBINED", "GROOM_ONLY", "BRIDE_ONLY"]);
export type CeremonyMode = z.infer<typeof CeremonyModeSchema>;

export const ColorPaletteSchema = z.object({
  bg: z.string().default("#FAF8F5"),
  surface: z.string().default("#FFFFFF"),
  primary: z.string().default("#1C1917"),
  accent: z.string().default("#A68B6A"),
  text: z.string().default("#1C1917"),
  muted: z.string().default("#78716C"),
});

export const FontsSchema = z.object({
  display: z.string().default("Cormorant Garamond"),
  body: z.string().default("Be Vietnam Pro"),
});

export const CeremonyEventSchema = z.object({
  side: z.enum(["GROOM", "BRIDE"]),
  title: z.string(), // e.g. "Lễ Thành Hôn (Nhà Trai)" or "Lễ Vu Quy (Nhà Gái)"
  dateIso: z.string(), // ISO datetime e.g. "2026-11-22T11:00:00+07:00"
  lunarDateLabel: z.string().optional(),
  timeLabel: z.string(), // e.g. "11:00 — Thứ Bảy"
  venueName: z.string(),
  address: z.string(),
  mapsUrl: z.string().url().optional().or(z.literal("")),
});

export const LoveStoryItemSchema = z.object({
  id: z.string(),
  dateLabel: z.string(),
  title: z.string(),
  story: z.string(),
  imageUrl: z.string().optional(),
});

export const GalleryImageSchema = z.object({
  id: z.string(),
  url: z.string(),
  thumbUrl: z.string().optional(),
  caption: z.string().optional(),
  aspectRatio: z.enum(["portrait", "landscape", "square"]).default("portrait"),
});

export const BankGiftInfoSchema = z.object({
  side: z.enum(["GROOM", "BRIDE"]),
  label: z.string(), // e.g. "Mừng cưới Nhà Trai"
  bankName: z.string(),
  accountNumber: z.string(),
  accountName: z.string(),
  qrImageUrl: z.string().optional(),
});

export const WeddingContentSchema = z.object({
  ceremonyMode: CeremonyModeSchema.default("COMBINED"),
  openingStyle: OpeningStyleSchema.default("WAX_SEAL"),
  sectionOrder: z
    .array(SectionIdSchema)
    .default([
      "hero",
      "countdown",
      "loveStory",
      "eventInfo",
      "gallery",
      "rsvp",
      "guestbook",
      "weddingGift",
    ]),
  enabledSections: z
    .record(SectionIdSchema, z.boolean())
    .default({
      hero: true,
      countdown: true,
      loveStory: true,
      eventInfo: true,
      gallery: true,
      rsvp: true,
      guestbook: true,
      weddingGift: true,
    }),
  colorPalette: ColorPaletteSchema.default({}),
  fonts: FontsSchema.default({}),
  musicUrl: z.string().optional().or(z.literal("")),
  heroData: z.object({
    groomName: z.string(),
    brideName: z.string(),
    weddingDateLabel: z.string(),
    weddingDateIso: z.string(),
    tagline: z.string().default("Trân trọng kính mời"),
    coverImageUrl: z.string().optional(),
    astrologyBadge: z.string().optional(),
  }),
  events: z.array(CeremonyEventSchema).default([]),
  loveStory: z.array(LoveStoryItemSchema).default([]),
  gallery: z.array(GalleryImageSchema).default([]),
  vietQrData: z.array(BankGiftInfoSchema).default([]),
});

export type WeddingContent = z.infer<typeof WeddingContentSchema>;

export function createDefaultWeddingContent(params: {
  groomName: string;
  brideName: string;
  astrologyBadge?: string;
  colorPalette?: Partial<z.infer<typeof ColorPaletteSchema>>;
  fonts?: Partial<z.infer<typeof FontsSchema>>;
  openingStyle?: OpeningStyle;
}): WeddingContent {
  return WeddingContentSchema.parse({
    ceremonyMode: "COMBINED",
    openingStyle: params.openingStyle ?? "WAX_SEAL",
    colorPalette: params.colorPalette ?? {},
    fonts: params.fonts ?? {},
    heroData: {
      groomName: params.groomName,
      brideName: params.brideName,
      weddingDateLabel: "22 . 11 . 2026",
      weddingDateIso: "2026-11-22T11:00:00+07:00",
      tagline: "Trân trọng kính mời tới chung vui lễ thành hôn",
      astrologyBadge: params.astrologyBadge,
    },
    events: [
      {
        side: "BRIDE",
        title: "Lễ Vu Quy — Nhà Gái",
        dateIso: "2026-11-21T09:00:00+07:00",
        lunarDateLabel: "12 tháng 10 năm Bính Ngọ",
        timeLabel: "09:00 — Thứ Sáu, 21/11/2026",
        venueName: "Tư gia Nhà Gái",
        address: "Quận 1, TP. Hồ Chí Minh",
        mapsUrl: "",
      },
      {
        side: "GROOM",
        title: "Lễ Thành Hôn — Nhà Trai",
        dateIso: "2026-11-22T18:00:00+07:00",
        lunarDateLabel: "13 tháng 10 năm Bính Ngọ",
        timeLabel: "18:00 — Thứ Bảy, 22/11/2026",
        venueName: "Trung tâm Hội nghị Tiệc cưới",
        address: "Quận 3, TP. Hồ Chí Minh",
        mapsUrl: "",
      },
    ],
    loveStory: [
      {
        id: "story-1",
        dateLabel: "Mùa Thu 2022",
        title: "Lần đầu gặp gỡ",
        story: "Một ánh nhìn tình cờ mở ra hành trình đồng hành thật dịu dàng.",
      },
      {
        id: "story-2",
        dateLabel: "Mùa Xuân 2026",
        title: "Lời cầu hôn",
        story: "Chúng tôi quyết định viết tiếp chương mới mang tên gia đình.",
      },
    ],
    gallery: [],
    vietQrData: [],
  });
}
