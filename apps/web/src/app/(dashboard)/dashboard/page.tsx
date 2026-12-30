import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Plus } from "lucide-react";
import { prisma } from "@happywed/database";
import { CeremonyModeSchema } from "@happywed/themes";
import { Button, Card } from "@happywed/ui";
import { WeddingCard, type WeddingCardData } from "@/components/dashboard/WeddingCard";
import { requireSession } from "@/lib/auth";
import { BRAND_NAME } from "@/lib/brand";

export const metadata: Metadata = { title: "Thiệp của tôi" };

async function loadWeddings(userId: string): Promise<WeddingCardData[]> {
  const weddings = await prisma.wedding.findMany({
    where: { userId },
    select: {
      id: true,
      slug: true,
      status: true,
      packageTier: true,
      groomName: true,
      brideName: true,
      contentJson: true,
      updatedAt: true,
      expiresAt: true,
      theme: { select: { name: true, previewImage: true } },
      _count: { select: { guests: true, wishes: true } },
    },
    orderBy: { updatedAt: "desc" },
  });

  return weddings.map(({ contentJson, theme, _count, ...wedding }) => {
    const content = contentJson as { ceremonyMode?: unknown } | null;
    return {
      ...wedding,
      ceremonyMode: CeremonyModeSchema.catch("COMBINED").parse(content?.ceremonyMode),
      themeName: theme.name,
      previewImage: theme.previewImage,
      guestCount: _count.guests,
      wishCount: _count.wishes,
    };
  });
}

export default async function CoupleDashboardPage() {
  const session = await requireSession();
  if (!session) redirect("/login?callbackUrl=%2Fdashboard");

  const weddings = await loadWeddings(session.user.id);
  const stats = [
    { label: "Thiệp", value: weddings.length },
    { label: "Đã xuất bản", value: weddings.filter((w) => w.status === "PUBLISHED").length },
    { label: "Khách mời", value: weddings.reduce((sum, w) => sum + w.guestCount, 0) },
    { label: "Lời chúc", value: weddings.reduce((sum, w) => sum + w.wishCount, 0) },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-light sm:text-4xl [font-family:var(--font-display-serif)]">
            Thiệp cưới của bạn
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Sửa thiệp, thêm khách, hoặc nhân bản một thiệp riêng cho Nhà Trai, Nhà Gái.
          </p>
        </div>
        {weddings.length > 0 && (
          <Button asChild>
            <Link href="/dashboard/new">
              <Plus className="h-4 w-4" /> Tạo thiệp mới
            </Link>
          </Button>
        )}
      </div>

      <dl className="mb-8 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="flex flex-col-reverse p-4 sm:p-5">
            <dt className="text-xs text-stone-500 sm:text-sm">{stat.label}</dt>
            <dd className="text-3xl font-light tabular-nums">
              {stat.value}
            </dd>
          </Card>
        ))}
      </dl>

      {weddings.length === 0 ? (
        <Card className="px-6 py-14 text-center">
          <h2 className="text-2xl font-light [font-family:var(--font-display-serif)]">
            Hai bạn chưa có thiệp nào
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-stone-600">
            Điền tên và ngày sinh, {BRAND_NAME} gợi ý mẫu hợp cung mệnh. Làm nháp miễn phí, ưng rồi
            mới trả tiền.
          </p>
          <Button className="mt-6" asChild>
            <Link href="/dashboard/new">
              <Plus className="h-4 w-4" /> Tạo thiệp mới
            </Link>
          </Button>
        </Card>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {weddings.map((wedding) => (
            <WeddingCard key={wedding.id} wedding={wedding} />
          ))}
        </div>
      )}
    </div>
  );
}
