import Link from "next/link";
import { Plus } from "lucide-react";
import type { ThemeCode } from "@happywed/themes/registry";
import { Button } from "@happywed/ui";
import { CoupleMatcher } from "@/components/astrology/CoupleMatcher";
import { FeatureBento } from "@/components/marketing/FeatureBento";
import { HeroTryout, type HeroStyle } from "@/components/marketing/HeroTryout";
import { ThemeStage } from "@/components/marketing/ThemeStage";
import { BRAND_NAME } from "@/lib/brand";
import { loadCatalogThemes } from "@/lib/catalog";
import { createDemoContent } from "@/lib/demo-weddings";
import { formatVnd } from "@/lib/format";
import { PACKAGE_PRICES_VND } from "@/lib/package-tiers";
import { SECOND_INVITATION_PRICE_VND } from "@/lib/pricing";
import { getShortThemeName } from "@/lib/theme-copy";

// Themes can be switched off in /admin/themes at any time
export const dynamic = "force-dynamic";

/** Looks as far apart as possible: the first one works in the middle of the screen, the others wait beside it. */
const HERO_THEMES: ThemeCode[] = [
  "letter-blush-01",
  "quiet-luxury-01",
  "neo-traditional-01",
  "antique-mirror-01",
  "seoul-lookbook-01",
];

/** Five places on the stage, chosen for their looks and for how differently they move. */
const STAGE_THEMES: ThemeCode[] = [
  "storybook-sakura-01",
  "popup-garden-01",
  "lantern-hoian-01",
  "letter-blush-01",
  "orbit-ocean-01",
];

const HEADING = "headline text-[clamp(2rem,4.4vw,3.25rem)] leading-[1.1] tracking-[-0.035em]";

const STEPS = [
  {
    title: "Chọn mẫu, điền tên",
    text: "Thêm ngày giờ, địa điểm, vài tấm ảnh và bài nhạc hai bạn thích. Sửa tới đâu thấy tới đó.",
  },
  {
    title: "Dán danh sách khách",
    text: "Mỗi khách có một link ghi đúng tên. Bấm sao chép rồi gửi ở đâu cũng được.",
  },
  {
    title: "Ngồi chờ khách trả lời",
    text: "Ai đi, ai bận, đi mấy người, chúc những gì: tất cả nằm chung một chỗ.",
  },
];

const FAQS = [
  {
    question: "Ảnh trong thiệp có bị vỡ, mở có chậm không?",
    answer: "Không. Ảnh nằm trong thiệp nên vẫn nét, và đã được thu gọn sẵn để khách dùng 4G mở nhanh.",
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
    answer: `Bạn sửa trên ${BRAND_NAME} là được. Link cũ giữ nguyên, khách mở lại sẽ thấy thông tin mới.`,
  },
  {
    question: "Thiệp giữ được bao lâu?",
    answer:
      "Gói Signature giữ 2 năm tính từ ngày cưới, gói Couture giữ mãi mãi. Bản nháp thì miễn phí, bạn cứ làm thử thoải mái.",
  },
  {
    question: "Khách lớn tuổi có mở được không?",
    answer: "Được. Khách chỉ cần chạm vào link, không phải cài thêm ứng dụng hay đăng nhập.",
  },
];

export default async function HomePage() {
  const themes = await loadCatalogThemes();
  const heroStyles: HeroStyle[] = HERO_THEMES.flatMap((code) => {
    const theme = themes.find((item) => item.code === code);
    if (!theme) return [];
    const { groomName, brideName } = createDemoContent(code).heroData;
    return [{ code, name: getShortThemeName(theme.name), groomName, brideName }];
  });
  const stage = STAGE_THEMES.flatMap((code) => themes.find((item) => item.code === code) ?? []);

  return (
    <>
      {heroStyles.length > 0 && <HeroTryout styles={heroStyles} />}

      <ThemeStage
        themes={stage.length > 0 ? stage : themes.slice(0, STAGE_THEMES.length)}
        title="Mỗi đám cưới là một câu chuyện riêng thật đẹp"
      />

      <section className="mx-auto max-w-[80rem] px-5 pt-20 sm:px-8 sm:pt-28">
        <h2 className={`${HEADING} rise mb-9 text-center sm:mb-12`}>Để hai bạn thảnh thơi tới ngày cưới</h2>
        <FeatureBento />
      </section>

      <section className="mx-auto max-w-[80rem] px-3 pt-20 sm:px-8 sm:pt-28">
        <div className="sheet rounded-[2.25rem] px-5 py-10 sm:rounded-[3rem] sm:px-12 sm:py-14">
          <CoupleMatcher limit={4} title={<h2 className={HEADING}>Hai ngày sinh, một câu chuyện</h2>}>
            Mỗi người có một cách thương riêng. Cho {BRAND_NAME} biết ngày sinh, bạn sẽ đọc được chuyện của từng người,
            chuyện của hai người, và mấy mẫu thiệp hợp nhất.
          </CoupleMatcher>
        </div>
      </section>

      <section className="mx-auto max-w-[80rem] px-5 pt-20 sm:px-8 sm:pt-28">
        <h2 className={`${HEADING} rise text-center`}>Làm xong trong một buổi tối</h2>
        <div className="grow mt-10 overflow-hidden rounded-[2rem] sm:mt-14">
          <img
            src="/demo/pine-forest.webp"
            alt="Cô dâu chú rể trong rừng thông lúc nắng chiều"
            loading="lazy"
            className="aspect-[4/5] w-full object-cover object-[50%_88%] sm:aspect-[2/1]"
          />
        </div>
        <ol className="relative mx-auto -mt-8 grid max-w-6xl gap-4 px-3 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <li key={step.title} className="sheet rounded-3xl p-6">
              <h3 className="headline text-xl">
                <span className="text-brand tabular-nums">{index + 1}</span> {step.title}
              </h3>
              <p className="mt-2 leading-relaxed text-ink-3">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="px-5 pt-20 sm:px-6 sm:pt-28">
        <div className="mx-auto max-w-3xl">
          <h2 className={`${HEADING} text-center`}>Hỏi nhanh, đáp gọn</h2>
          <div className="sheet mt-9 divide-y divide-line rounded-[2rem] px-5 sm:px-8">
            {FAQS.map((faq) => (
              <details key={faq.question} className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-medium tracking-[-0.01em] [&::-webkit-details-marker]:hidden">
                  {faq.question}
                  <Plus className="h-5 w-5 shrink-0 text-ink-3 transition-transform duration-300 group-open:rotate-45" />
                </summary>
                <p className="max-w-2xl pb-6 leading-relaxed text-ink-2">{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="relative isolate overflow-hidden px-5 pt-24 pb-28 text-center sm:pt-32 sm:pb-36">
        <img
          src="/art/peony-crimson.webp"
          alt=""
          loading="lazy"
          className="breathe pointer-events-none absolute -bottom-8 -left-10 -z-10 w-[clamp(11rem,28vw,26rem)] origin-bottom-left"
        />
        <img
          src="/art/peony-blush.webp"
          alt=""
          loading="lazy"
          className="breathe pointer-events-none absolute -right-10 -bottom-8 -z-10 w-[clamp(11rem,28vw,26rem)] -scale-x-100 [animation-delay:-3s] max-sm:hidden"
        />
        <h2 className={`${HEADING} rise mx-auto max-w-3xl`}>Làm thử miễn phí, ưng rồi mới trả</h2>
        <p className="mx-auto mt-4 max-w-lg text-lg leading-relaxed text-ink-2">
          Gửi khách chỉ {formatVnd(PACKAGE_PRICES_VND.SIGNATURE)} một thiệp. Không giới hạn số khách, không giới hạn lượt
          xem.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button size="lg" variant="brand" asChild>
            <Link href="/themes">Chọn mẫu thiệp</Link>
          </Button>
          <Button size="lg" variant="secondary" asChild>
            <Link href="/pricing">Xem bảng giá</Link>
          </Button>
        </div>
      </section>
    </>
  );
}
