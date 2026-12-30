import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@happywed/database";
import {
  createDefaultWeddingContent,
  getThemeEntry,
  WeddingContentSchema,
  type WeddingContent,
} from "@happywed/themes";

const DEMO_SLUGS: Record<
  string,
  { themeCode: string; groomName: string; brideName: string; palette?: Partial<WeddingContent["colorPalette"]> }
> = {
  "demo-zodiac-fire": {
    themeCode: "zodiac-fire-01",
    groomName: "Tuấn Kiệt",
    brideName: "Minh Anh",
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
      slug,
      themeCode: demo.themeCode,
      ogTitle: `Thiệp cưới ${demo.groomName} & ${demo.brideName}`,
      ogDescription: "Trân trọng kính mời bạn tới chung vui lễ thành hôn của chúng tôi.",
      ogImage: null as string | null,
      content: createDefaultWeddingContent({
        groomName: demo.groomName,
        brideName: demo.brideName,
        astrologyBadge: "Sư Tử (Lửa) × Song Ngư (Nước)",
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
          createdAt: new Date().toISOString(),
        },
      ],
    };
  }

  const wedding = await prisma.wedding
    .findUnique({
      where: { slug },
      include: {
        theme: { select: { code: true } },
        wishes: {
          where: { isApproved: true },
          orderBy: { createdAt: "desc" },
          take: 50,
          select: { id: true, guestName: true, message: true, createdAt: true },
        },
      },
    })
    .catch(() => null);

  if (!wedding || wedding.status === "ARCHIVED") {
    return null;
  }

  let guest: { name: string; code: string } | undefined;
  if (guestCode) {
    const dbGuest = await prisma.guest
      .findUnique({
        where: { weddingId_code: { weddingId: wedding.id, code: guestCode } },
        select: { id: true, name: true, code: true, openedAt: true },
      })
      .catch(() => null);

    if (dbGuest) {
      guest = { name: dbGuest.name, code: dbGuest.code };
      if (!dbGuest.openedAt) {
        prisma.guest
          .update({ where: { id: dbGuest.id }, data: { openedAt: new Date() } })
          .catch(() => undefined);
      }
    }
  }

  const parsedContent = WeddingContentSchema.safeParse(wedding.contentJson);
  const content = parsedContent.success
    ? parsedContent.data
    : createDefaultWeddingContent({
        groomName: wedding.groomName,
        brideName: wedding.brideName,
      });

  return {
    isDemo: false,
    slug: wedding.slug,
    themeCode: wedding.theme.code,
    ogTitle: wedding.ogTitle || `Thiệp cưới ${wedding.groomName} & ${wedding.brideName}`,
    ogDescription:
      wedding.ogDescription || "Trân trọng kính mời bạn tới chung vui ngày trọng đại của chúng tôi.",
    ogImage: wedding.ogImage,
    content,
    guest,
    wishes: wedding.wishes.map((w) => ({
      ...w,
      createdAt: w.createdAt.toISOString(),
    })),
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

  const entry = getThemeEntry(record.themeCode);
  const ThemeComponent = entry.component;

  return (
    <ThemeComponent
      data={record.content}
      guest={record.guest}
      slug={record.slug}
      isPreview={record.isDemo}
      wishes={record.wishes}
    />
  );
}
