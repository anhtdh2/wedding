import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  createDefaultWeddingContent,
  getThemeEntry,
  WeddingContentSchema,
  type OpeningStyle,
  type WeddingContent,
} from "@happywed/themes";
import { defaultOgTitle, DEFAULT_OG_DESCRIPTION } from "@/lib/og";
import {
  getCachedPublicWedding,
  isWeddingExpired,
  lookupPublicGuest,
} from "@/lib/public-wedding";

const DEMO_SLUGS: Record<
  string,
  {
    themeCode: string;
    groomName: string;
    brideName: string;
    openingStyle: OpeningStyle;
    fonts: WeddingContent["fonts"];
    palette: Partial<WeddingContent["colorPalette"]>;
  }
> = {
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
    fonts: { display: "Bodoni Moda", body: "Plus Jakarta Sans" },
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

async function loadPublicWedding(slug: string, guestCode?: string) {
  if (slug in DEMO_SLUGS) {
    const demo = DEMO_SLUGS[slug]!;
    return {
      isDemo: true,
      isDraft: false,
      isExpired: false,
      slug,
      themeCode: demo.themeCode,
      ogTitle: `Thiệp cưới ${demo.groomName} & ${demo.brideName}`,
      ogDescription: "Trân trọng kính mời bạn tới chung vui lễ thành hôn của chúng tôi.",
      ogImage: `/themes/${demo.themeCode}.webp`,
      content: createDefaultWeddingContent({
        groomName: demo.groomName,
        brideName: demo.brideName,
        astrologyBadge: "Sư Tử (Lửa) × Song Ngư (Nước)",
        openingStyle: demo.openingStyle,
        fonts: demo.fonts,
        colorPalette: demo.palette,
      }),
      guest: guestCode
        ? { name: decodeURIComponent(guestCode).replace(/-/g, " "), code: guestCode }
        : undefined,
      wishes: [
        {
          id: "demo-wish-1",
          guestName: "Anh Tuấn & Gia đình",
          message: "Chúc hai bạn trăm năm hạnh phúc, luôn ngập tràn tiếng cười!",
          createdAt: "2026-12-30T00:00:00.000Z",
        },
      ],
    };
  }

  // Redis-cached lookup (ready for high concurrency on wedding day)
  const wedding = await getCachedPublicWedding(slug);
  if (!wedding) {
    return null;
  }

  if (isWeddingExpired(wedding)) {
    return {
      isDemo: false,
      isDraft: false,
      isExpired: true,
      slug: wedding.slug,
      themeCode: wedding.theme.code,
      ogTitle: wedding.ogTitle || defaultOgTitle(wedding.groomName, wedding.brideName),
      ogDescription: "Thiệp cưới đã hết thời hạn lưu trữ.",
      ogImage: wedding.ogImage,
      content: null,
      guest: undefined,
      wishes: [],
    };
  }

  const guest = guestCode ? (await lookupPublicGuest(wedding.id, guestCode)) ?? undefined : undefined;

  const parsedContent = WeddingContentSchema.safeParse(wedding.contentJson);
  const content = parsedContent.success
    ? parsedContent.data
    : createDefaultWeddingContent({
        groomName: wedding.groomName,
        brideName: wedding.brideName,
      });

  return {
    isDemo: false,
    isDraft: wedding.status === "DRAFT",
    isExpired: false,
    slug: wedding.slug,
    themeCode: wedding.theme.code,
    ogTitle: wedding.ogTitle || defaultOgTitle(wedding.groomName, wedding.brideName),
    ogDescription: wedding.ogDescription || DEFAULT_OG_DESCRIPTION,
    ogImage: wedding.ogImage,
    content,
    guest: guest ? { name: guest.name, code: guest.code } : undefined,
    wishes: wedding.wishes,
  };
}

export async function generateMetadata(props: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ g?: string }>;
}): Promise<Metadata> {
  const { slug } = await props.params;
  const { g } = await props.searchParams;
  const record = await loadPublicWedding(slug, g);

  if (!record) {
    return { title: "Không tìm thấy thiệp cưới" };
  }

  const title = record.guest
    ? `Kính mời ${record.guest.name} — ${record.ogTitle}`
    : record.ogTitle;

  return {
    title,
    description: record.ogDescription,
    ...(record.isDraft || record.isDemo || record.isExpired
      ? { robots: { index: false, follow: false } }
      : {}),
    openGraph: {
      title,
      description: record.ogDescription,
      type: "website",
      ...(record.ogImage
        ? {
            images: [
              {
                url: record.ogImage,
                width: 1200,
                height: 630,
                alt: record.ogTitle,
              },
            ],
          }
        : {}),
    },
  };
}

export default async function PublicWeddingPage(props: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ g?: string }>;
}) {
  const { slug } = await props.params;
  const { g } = await props.searchParams;
  const record = await loadPublicWedding(slug, g);

  if (!record) {
    notFound();
  }

  if (record.isExpired || !record.content) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-[#FAF8F5] px-6 text-center">
        <div className="max-w-md space-y-3 rounded-2xl border border-stone-200 bg-white p-8 shadow-sm">
          <p className="text-xs uppercase tracking-[0.25em] text-stone-400">HappyWed</p>
          <h1 className="text-2xl font-light [font-family:var(--font-display-serif)]">
            {record.ogTitle}
          </h1>
          <p className="text-sm text-stone-600">
            Thiệp cưới này đã hết thời hạn lưu trữ công khai. Vui lòng liên hệ cặp đôi hoặc gia hạn
            trên HappyWed để mở lại.
          </p>
        </div>
      </div>
    );
  }

  const entry = getThemeEntry(record.themeCode);
  const ThemeComponent = entry.component;

  return (
    <ThemeComponent
      data={record.content}
      guest={record.guest}
      slug={record.slug}
      isPreview={record.isDemo}
      isDraft={record.isDraft}
      wishes={record.wishes}
    />
  );
}
