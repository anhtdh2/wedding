import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { after } from "next/server";
import { ThemeRenderer } from "@/components/themes/ThemeRenderer";
import { getClientIp } from "@/lib/api-response";
import { BRAND_NAME } from "@/lib/brand";
import { loadInvitation } from "@/lib/invitation";
import { recordWeddingView } from "@/lib/public-wedding";

export async function generateMetadata(props: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ g?: string }>;
}): Promise<Metadata> {
  const { slug } = await props.params;
  const { g } = await props.searchParams;
  const record = await loadInvitation(slug, g);

  if (!record) {
    return { title: "Không tìm thấy thiệp cưới" };
  }

  const title = record.guest
    ? `Kính mời ${record.guest.name} — ${record.ogTitle}`
    : record.ogTitle;

  return {
    title,
    description: record.ogDescription,
    // Keep personal addresses & VietQR bank numbers out of search engines while preserving Zalo/Messenger OG tags
    robots: { index: false, follow: false },
    openGraph: {
      title,
      description: record.ogDescription,
      siteName: BRAND_NAME,
      locale: "vi_VN",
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
  const record = await loadInvitation(slug, g);

  if (!record) {
    notFound();
  }

  if (record.isExpired || !record.content) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-[#FAF8F5] px-6 text-center">
        <div className="max-w-md space-y-3 rounded-2xl border border-stone-200 bg-white p-8 shadow-sm">
          <p className="text-xs tracking-[0.12em] text-stone-500">{BRAND_NAME}</p>
          <h1 className="text-2xl font-light [font-family:var(--font-display-serif)]">
            {record.ogTitle}
          </h1>
          <p className="text-sm text-stone-600">
            Thiệp này đã hết hạn lưu trên {BRAND_NAME}. Bạn nhắn cô dâu chú rể nếu muốn xem lại nhé.
          </p>
        </div>
      </div>
    );
  }

  if (record.weddingId) {
    const { weddingId } = record;
    const ip = getClientIp(await headers());
    after(() => recordWeddingView(weddingId, ip));
  }

  return (
    <ThemeRenderer
      code={record.themeCode}
      data={record.content}
      guest={record.guest}
      slug={record.slug}
      isPreview={record.isDemo}
      isDraft={record.isDraft}
      showOpening
      wishes={record.wishes}
    />
  );
}
