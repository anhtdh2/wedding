import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import { buildThemeCssVars } from "@happywed/themes";
import type { ThemeCode } from "@happywed/themes/registry";
import { Button } from "@happywed/ui";
import { CoupleMatcher } from "@/components/astrology/CoupleMatcher";
import { FeaturedThemes } from "@/components/marketing/FeaturedThemes";
import { HeroTryout, type HeroStyle } from "@/components/marketing/HeroTryout";
import { ZaloStory } from "@/components/marketing/ZaloStory";
import { loadCatalogThemes } from "@/lib/catalog";
import { createDemoContent } from "@/lib/demo-weddings";
import { formatVnd } from "@/lib/format";
import { PACKAGE_PRICES_VND } from "@/lib/package-tiers";
import { SECOND_INVITATION_PRICE_VND } from "@/lib/pricing";
import { getShortThemeName } from "@/lib/theme-copy";

// Themes can be switched off in /admin/themes at any time
export const dynamic = "force-dynamic";

/** Five looks as far apart as possible. */
const HERO_THEMES: ThemeCode[] = [
  "royal-curtain-01",
  "seoul-lookbook-01",
  "quiet-luxury-01",
  "newsprint-gazette-01",
  "coastal-passport-01",
];

const FEATURED_COUNT = 6;

const HEADING =
  "text-4xl leading-tight font-light text-balance [font-family:var(--font-display-serif)] sm:text-5xl";

const STEPS = [
  {
    title: "Chọn mẫu, điền tên",
    text: "Thêm ngày giờ, địa điểm, vài tấm ảnh và bài nhạc hai bạn thích. Sửa tới đâu thấy tới đó.",
  },
  {
    title: "Dán danh sách khách",
    text: "Mỗi khách có một link ghi đúng tên. Bấm sao chép rồi gửi qua Zalo hay Messenger đều được.",
  },
  {
    title: "Ngồi chờ khách trả lời",
    text: "Ai đi, ai bận, đi mấy người, chúc những gì: tất cả nằm chung một chỗ.",
  },
];

const FAQS = [
  {
    question: "Gửi qua Zalo ảnh có bị vỡ không?",
    answer:
      "Không. Zalo chỉ nén ảnh gửi thẳng vào khung chat. Ảnh trong thiệp mở từ link nên vẫn nét, và đã được thu gọn sẵn để khách dùng 4G mở nhanh.",
  },
  {
    question: "Nhà Trai và Nhà Gái mời riêng thì làm sao?",
    answer: `Làm xong một thiệp, bạn bấm Nhân bản rồi chọn bản cho Nhà Trai hoặc Nhà Gái. Mỗi bên có link, giờ lễ và danh sách khách riêng. Khi một thiệp đã xuất bản, thiệp thứ hai gói Signature chỉ còn ${formatVnd(SECOND_INVITATION_PRICE_VND)}.`,
  },
  {
    question: "Đổi mẫu giữa chừng có mất ảnh không?",
    answer:
      "Không. Tên, ảnh, lịch cưới, danh sách khách và lời chúc đều giữ nguyên, chỉ giao diện thay đổi.",
  },
  {
    question: "Đã gửi link rồi mà đổi giờ, đổi nhà hàng thì sao?",
    answer: "Bạn sửa trên HappyWed là được. Link cũ giữ nguyên, khách mở lại sẽ thấy thông tin mới.",
  },
  {
    question: "Thiệp giữ được bao lâu?",
    answer:
      "Gói Signature giữ 2 năm tính từ ngày cưới, gói Couture giữ mãi mãi. Bản nháp thì miễn phí, bạn cứ làm thử thoải mái.",
  },
  {
    question: "Khách lớn tuổi có mở được không?",
    answer: "Được. Khách chỉ cần chạm vào link trong Zalo, không phải cài thêm ứng dụng hay đăng nhập.",
  },
];

export default async function HomePage() {
  const themes = await loadCatalogThemes();
  const heroStyles: HeroStyle[] = HERO_THEMES.flatMap((code) => {
    const theme = themes.find((item) => item.code === code);
    if (!theme) return [];
    const content = createDemoContent(code);
    return [
      {
        code,
        name: getShortThemeName(theme.name),
        groomName: content.heroData.groomName,
        brideName: content.heroData.brideName,
        cssVars: buildThemeCssVars(content),
      },
    ];
  });

  return (
    <>
      {heroStyles.length > 0 && <HeroTryout styles={heroStyles} />}

      <section className="mx-auto max-w-6xl px-4 pt-16 pb-14 sm:px-6 sm:pt-24">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <h2 className={HEADING}>Mỗi đám cưới một kiểu</h2>
          <Link
            href="/themes"
            className="inline-flex items-center gap-1.5 py-2 text-sm font-medium underline underline-offset-4"
          >
            Xem cả {themes.length} mẫu <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <FeaturedThemes themes={themes.slice(0, FEATURED_COUNT)} />
      </section>

      <section className="border-y border-stone-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <ZaloStory />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <CoupleMatcher
          limit={4}
          title={<h2 className={HEADING}>Chọn thiệp hợp mệnh hai bạn</h2>}
        >
          Cho HappyWed biết ngày sinh của hai người. Mình xem cung hoàng đạo và Ngũ Hành, rồi chọn ra
          mấy mẫu hợp nhất.
        </CoupleMatcher>
      </section>

      <section className="bg-stone-900 text-stone-50">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <h2 className={HEADING}>Làm xong trong một buổi tối</h2>
          <ol className="mt-10 grid gap-10 md:grid-cols-3 md:gap-12">
            {STEPS.map((step, index) => (
              <li key={step.title} className="border-t border-stone-600 pt-5">
                <span className="text-5xl font-light text-amber-200 [font-family:var(--font-display-serif)]">
                  {index + 1}
                </span>
                <h3 className="mt-3 text-lg font-medium">{step.title}</h3>
                <p className="mt-2 leading-relaxed text-stone-300">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-[1fr_1.6fr]">
        <div>
          <h2 className={HEADING}>Hỏi nhanh, đáp gọn</h2>
          <p className="mt-4 max-w-sm leading-relaxed text-stone-600">
            Làm thử miễn phí. Ưng rồi mới trả {formatVnd(PACKAGE_PRICES_VND.SIGNATURE)} để gửi khách.
          </p>
          <Button className="mt-6" size="lg" variant="outline" asChild>
            <Link href="/pricing">Xem bảng giá</Link>
          </Button>
        </div>
        <div className="divide-y divide-stone-200 border-y border-stone-200">
          {FAQS.map((faq) => (
            <details key={faq.question} className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-medium [&::-webkit-details-marker]:hidden">
                {faq.question}
                <ChevronDown className="h-5 w-5 shrink-0 text-stone-500 transition-transform group-open:rotate-180" />
              </summary>
              <p className="pb-6 leading-relaxed text-stone-600">{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
