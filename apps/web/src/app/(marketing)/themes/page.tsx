import Link from "next/link";
import { prisma } from "@happywed/database";
import { THEME_REGISTRY } from "@happywed/themes";
import { Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from "@happywed/ui";

// Themes can be switched off in /admin/themes at any time
export const dynamic = "force-dynamic";

export default async function ThemesCatalogPage() {
  const activeThemes = await prisma.theme.findMany({
    where: { isActive: true },
    select: { code: true },
  });
  const activeCodes = new Set(activeThemes.map((theme) => theme.code));
  const entries = Object.values(THEME_REGISTRY).filter((theme) => activeCodes.has(theme.code));

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <Badge variant="outline">Theme-as-Code Registry</Badge>
          <h1 className="mt-2 text-4xl font-light [font-family:var(--font-display-serif)]">
            Kho Mẫu Thiệp High-Art
          </h1>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link href="/astrology">Lọc theo Cung &amp; Mệnh</Link>
          </Button>
          <Button size="sm" asChild>
            <Link href="/">Trang chủ</Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        {entries.map((theme) => (
          <Card key={theme.code}>
            <CardHeader>
              <Badge variant="accent" className="w-fit">
                {theme.code}
              </Badge>
              <CardTitle className="mt-2">{theme.name}</CardTitle>
              <CardDescription>
                Kiến trúc Theme-as-Code chuẩn hóa CSS Variables &amp; Responsive Zalo-safe.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex gap-2">
              <Button size="sm" asChild>
                <Link href={`/builder/demo?theme=${encodeURIComponent(theme.code)}`}>
                  Mở trong Builder
                </Link>
              </Button>
              <Button size="sm" variant="outline" asChild>
                <Link href={`/demo-${theme.code.replace(/-01$/, "")}`}>Xem Demo Public</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
