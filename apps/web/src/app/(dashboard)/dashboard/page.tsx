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
    <div className="mx-auto max-w-6xl px-5 py-10 sm:px-6 sm:py-14">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="headline text-4xl leading-[1.1] tracking-[-0.035em] sm:text-5xl">
            Thiệp cưới của bạn
          </h1>
          <p className="mt-3 text-lg text-ink-3">
            Sửa thiệp, thêm khách, hoặc nhân bản một thiệp riêng cho Nhà Trai, Nhà Gái.
          </p>
        </div>
        {weddings.length > 0 && (
          <Button asChild variant="brand">
            <Link href="/dashboard/new">
              <Plus className="h-4 w-4" /> Tạo thiệp mới
            </Link>
          </Button>
        )}
      </div>

      <dl className="mb-10 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="flex flex-col-reverse p-4 sm:p-5">
            <dt className="text-xs text-ink-3 sm:text-sm">{stat.label}</dt>
            <dd className="text-4xl font-semibold tracking-[-0.045em] tabular-nums">
              {stat.value}
            </dd>
          </Card>
        ))}
      </dl>

      {weddings.length === 0 ? (
        <Card className="px-6 py-20 text-center">
          <h2 className="headline text-3xl">
            Hai bạn chưa có thiệp nào
          </h2>
          <p className="mx-auto mt-3 max-w-md leading-relaxed text-ink-3">
            Điền tên và ngày sinh, {BRAND_NAME} gợi ý mẫu hợp cung mệnh. Làm nháp miễn phí, ưng rồi
            mới trả tiền.
          </p>
          <Button className="mt-7" size="lg" variant="brand" asChild>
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
