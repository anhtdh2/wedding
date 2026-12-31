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

export const OpeningStyleSchema = z.enum(["ENVELOPE", "WAX_SEAL", "STAR_MAP", "CURTAIN", "MIRROR", "SIGNATURE", "NONE"]);
export type OpeningStyle = z.infer<typeof OpeningStyleSchema>;

/** Decoration that keeps moving over the page. */
export const AmbientEffectSchema = z.enum(["NONE", "PETALS", "SPARKLES", "FILM_GRAIN"]);
export type AmbientEffect = z.infer<typeof AmbientEffectSchema>;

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
  // Rendered as a link for guests, so other schemes (e.g. `javascript:`) must not get through
  mapsUrl: z
    .string()
    .url()
    .regex(/^https?:\/\//i)
    .optional()
    .or(z.literal("")),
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

export const DRESS_CODE_COLORS = { min: 3, max: 5 };

export const DressCodeSchema = z.object({
  title: z.string().max(80),
  note: z.string().max(300).default(""),
  colors: z
    .array(z.string().regex(/^#[0-9a-f]{6}$/i))
    .min(DRESS_CODE_COLORS.min)
    .max(DRESS_CODE_COLORS.max),
});
export type DressCode = z.infer<typeof DressCodeSchema>;

/** The parents who send the invitation, one per line. */
export const FamiliesSchema = z.object({
  groomParents: z.string().max(200).default(""),
  brideParents: z.string().max(200).default(""),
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
  // Added after the first invitations were saved: these must stay optional or have a default
  ambientEffect: AmbientEffectSchema.default("NONE"),
  dressCode: DressCodeSchema.optional(),
  families: FamiliesSchema.optional(),
});

export type WeddingContent = z.infer<typeof WeddingContentSchema>;

export function createDefaultWeddingContent(params: {
  groomName: string;
  brideName: string;
  astrologyBadge?: string;
  colorPalette?: Partial<z.infer<typeof ColorPaletteSchema>>;
  fonts?: Partial<z.infer<typeof FontsSchema>>;
  openingStyle?: OpeningStyle;
  ambientEffect?: AmbientEffect;
  sectionOrder?: SectionId[];
  enabledSections?: Partial<Record<SectionId, boolean>>;
}): WeddingContent {
  const defaultEnabled: Record<SectionId, boolean> = {
    hero: true,
    countdown: true,
    loveStory: true,
    eventInfo: true,
    gallery: true,
    rsvp: true,
    guestbook: true,
    weddingGift: true,
    ...params.enabledSections,
  };

  return WeddingContentSchema.parse({
    ceremonyMode: "COMBINED",
    openingStyle: params.openingStyle ?? "WAX_SEAL",
    ambientEffect: params.ambientEffect,
    ...(params.sectionOrder && params.sectionOrder.length > 0
      ? { sectionOrder: params.sectionOrder }
      : {}),
    enabledSections: defaultEnabled,
    colorPalette: params.colorPalette ?? {},
    fonts: params.fonts ?? {},
    heroData: {
      groomName: params.groomName,
      brideName: params.brideName,
      weddingDateLabel: "21 . 11 . 2027",
      weddingDateIso: "2027-11-21T18:00:00+07:00",
      tagline: "Trân trọng kính mời tới dự lễ cưới của chúng mình",
      astrologyBadge: params.astrologyBadge,
    },
    events: [
      {
        side: "BRIDE",
        title: "Lễ Vu Quy — Nhà Gái",
        dateIso: "2027-11-20T09:00:00+07:00",
        lunarDateLabel: "23 tháng 10 năm Đinh Mùi",
        timeLabel: "09:00 — Thứ Bảy, 20/11/2027",
        venueName: "Tư gia Nhà Gái",
        address: "Quận 1, TP. Hồ Chí Minh",
        mapsUrl: "",
      },
      {
        side: "GROOM",
        title: "Lễ Thành Hôn — Nhà Trai",
        dateIso: "2027-11-21T18:00:00+07:00",
        lunarDateLabel: "24 tháng 10 năm Đinh Mùi",
        timeLabel: "18:00 — Chủ Nhật, 21/11/2027",
        venueName: "Trung tâm Hội nghị Tiệc cưới",
        address: "Quận 3, TP. Hồ Chí Minh",
        mapsUrl: "",
      },
    ],
    loveStory: [
      {
        id: "story-1",
        dateLabel: "Mùa Thu 2023",
        title: "Lần đầu gặp gỡ",
        story: "Gặp nhau ở tiệc sinh nhật một người bạn, nói chuyện tới lúc quán dọn bàn mới chịu về.",
      },
      {
        id: "story-2",
        dateLabel: "Mùa Xuân 2027",
        title: "Lời cầu hôn",
        story: "Anh hỏi, em gật đầu. Hai đứa gọi về báo ba mẹ ngay tối hôm đó.",
      },
    ],
    gallery: [],
    vietQrData: [],
  });
}
