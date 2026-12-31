import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@happywed/database";
import { createDefaultWeddingContent, WeddingContentSchema } from "@happywed/themes";
import { getDemoSlug } from "@happywed/themes/families";
import { DEFAULT_THEME_CODE, isThemeCode, THEME_REGISTRY, THEMES } from "@happywed/themes/registry";
import { BuilderWorkspace } from "@/components/builder/BuilderWorkspace";
import type { BuilderTheme } from "@/components/builder/types";
import { requireSession } from "@/lib/auth";
import { getDemoWedding } from "@/lib/demo-weddings";
import { defaultOgTitle } from "@/lib/og";
import { parseThemeDefaults } from "@/lib/theme-defaults";
import { getThemeSongUrl } from "@/lib/theme-songs";

export const metadata: Metadata = {
  title: "Trình tạo thiệp",
  robots: { index: false, follow: false },
};

const DEMO_ID = "demo";
const DEMO_COUPLE = { groomName: "Tuấn Kiệt", brideName: "Minh Anh" };

/** What only the registry knows. A retired theme is drawn, and described, as the default one. */
function describeTheme(code: string): Pick<BuilderTheme, "family" | "colorTag" | "blurb" | "songUrl"> {
  const { family, colorTag, blurb } = THEME_REGISTRY[isThemeCode(code) ? code : DEFAULT_THEME_CODE];
  return { family, colorTag, blurb, songUrl: getThemeSongUrl(code) };
}

/** Active themes, plus the one the invitation already uses even if it has since been retired. */
async function loadThemes(currentThemeId?: string): Promise<BuilderTheme[]> {
  const themes = await prisma.theme.findMany({
    where: currentThemeId
      ? { OR: [{ isActive: true }, { id: currentThemeId }] }
      : { isActive: true },
    select: { id: true, code: true, name: true, tier: true, styleTags: true, defaultConfig: true },
    orderBy: { createdAt: "asc" },
  });
  return themes.map(({ defaultConfig, ...theme }) => ({
    ...theme,
    ...describeTheme(theme.code),
    defaults: parseThemeDefaults(defaultConfig),
  }));
}

async function DemoBuilder({ themeCode }: { themeCode?: string }) {
  // The demo must open even when the database is unreachable
  const dbThemes = await loadThemes().catch(() => []);
  const themes: BuilderTheme[] =
    dbThemes.length > 0
      ? dbThemes
      : THEMES.map(({ code, name, tier, styleTags, defaultConfig }) => ({
          id: code,
          code,
          name,
          tier,
          styleTags,
          ...describeTheme(code),
          defaults: defaultConfig,
        }));
  const theme =
    themes.find((item) => item.code === themeCode) ??
    themes.find((item) => item.code === DEFAULT_THEME_CODE) ??
    themes[0]!;

  const base = createDefaultWeddingContent({
    ...DEMO_COUPLE,
    astrologyBadge: "Sư Tử (Hỏa) × Song Ngư (Thủy)",
    ...theme.defaults,
  });
  // Sample photos, so that a visitor sees a finished invitation and not a page of empty frames
  const sample = getDemoWedding(getDemoSlug(theme.code))?.content;

  return (
    <BuilderWorkspace
      wedding={null}
      themes={themes}
      initialThemeCode={theme.code}
      initialContent={{
        ...base,
        musicUrl: theme.songUrl,
        ...(sample && {
          heroData: { ...base.heroData, coverImageUrl: sample.heroData.coverImageUrl },
          loveStory: sample.loveStory,
          gallery: sample.gallery,
        }),
      }}
      initialSettings={{
        ogTitle: defaultOgTitle(DEMO_COUPLE.groomName, DEMO_COUPLE.brideName),
        ogDescription: "",
        ogImage: `/themes/${theme.code}.webp`,
        moderateWishes: false,
      }}
    />
  );
}

export default async function BuilderPage(props: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ theme?: string }>;
}) {
  const { id } = await props.params;

  if (id === DEMO_ID) {
    const { theme } = await props.searchParams;
    return <DemoBuilder themeCode={theme} />;
  }

  const session = await requireSession();
  if (!session) redirect(`/login?callbackUrl=${encodeURIComponent(`/builder/${id}`)}`);

  const wedding = await prisma.wedding.findUnique({ where: { id }, include: { theme: true } });
  // Same answer for "missing" and "not yours", so ids of other couples cannot be probed
  if (!wedding || (wedding.userId !== session.user.id && session.user.role !== "ADMIN")) {
    notFound();
  }

  const parsedContent = WeddingContentSchema.safeParse(wedding.contentJson);
  const content = parsedContent.success
    ? parsedContent.data
    : createDefaultWeddingContent({
        groomName: wedding.groomName,
        brideName: wedding.brideName,
        ...parseThemeDefaults(wedding.theme.defaultConfig),
      });

  return (
    <BuilderWorkspace
      key={wedding.id}
      wedding={{
        id: wedding.id,
        slug: wedding.slug,
        status: wedding.status,
        packageTier: wedding.packageTier,
      }}
      themes={await loadThemes(wedding.themeId)}
      initialThemeCode={wedding.theme.code}
      initialContent={content}
      initialSettings={{
        ogTitle: wedding.ogTitle ?? "",
        ogDescription: wedding.ogDescription ?? "",
        ogImage: wedding.ogImage,
        moderateWishes: wedding.moderateWishes,
      }}
      contentWasReset={!parsedContent.success}
    />
  );
}
