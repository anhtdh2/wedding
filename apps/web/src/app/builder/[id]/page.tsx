import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@happywed/database";
import {
  createDefaultWeddingContent,
  DEFAULT_THEME_CODE,
  THEME_REGISTRY,
  WeddingContentSchema,
} from "@happywed/themes";
import { BuilderWorkspace, type BuilderTheme } from "@/components/builder/BuilderWorkspace";
import { requireSession } from "@/lib/auth";
import { parseThemeDefaults } from "@/lib/theme-defaults";

export const metadata: Metadata = {
  title: "Trình tạo thiệp",
  robots: { index: false, follow: false },
};

const DEMO_ID = "demo";

/** Active themes, plus the one the invitation already uses even if it has since been retired. */
async function loadThemes(currentThemeId?: string): Promise<BuilderTheme[]> {
  const themes = await prisma.theme.findMany({
    where: currentThemeId
      ? { OR: [{ isActive: true }, { id: currentThemeId }] }
      : { isActive: true },
    select: { id: true, code: true, name: true, defaultConfig: true },
    orderBy: { createdAt: "asc" },
  });
  return themes.map(({ defaultConfig, ...theme }) => ({
    ...theme,
    defaults: parseThemeDefaults(defaultConfig),
  }));
}

async function DemoBuilder({ themeCode }: { themeCode?: string }) {
  // The demo must open even when the database is unreachable
  const dbThemes = await loadThemes().catch(() => []);
  const themes: BuilderTheme[] =
    dbThemes.length > 0
      ? dbThemes
      : Object.values(THEME_REGISTRY).map(({ code, name }) => ({ id: code, code, name, defaults: {} }));
  const theme =
    themes.find((item) => item.code === themeCode) ??
    themes.find((item) => item.code === DEFAULT_THEME_CODE) ??
    themes[0]!;

  return (
    <BuilderWorkspace
      wedding={null}
      themes={themes}
      initialThemeCode={theme.code}
      initialContent={createDefaultWeddingContent({
        groomName: "Tuấn Kiệt",
        brideName: "Minh Anh",
        astrologyBadge: "Sư Tử (Hỏa) × Song Ngư (Thủy)",
        ...theme.defaults,
      })}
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
      wedding={{ id: wedding.id, slug: wedding.slug, status: wedding.status }}
      themes={await loadThemes(wedding.themeId)}
      initialThemeCode={wedding.theme.code}
      initialContent={content}
      contentWasReset={!parsedContent.success}
    />
  );
}
