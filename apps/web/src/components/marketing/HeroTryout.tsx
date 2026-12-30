"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Play } from "lucide-react";
import type { ThemeCode } from "@happywed/themes/registry";
import { cn } from "@happywed/ui";
import { coupleDraft, MAX_DRAFT_NAME_LENGTH } from "@/lib/couple-draft";
import { saveDesignDraft } from "@/lib/design-draft";
import { getCreateWeddingHref, getThemePhoneImage } from "@/lib/theme-copy";
import { PhoneFrame } from "./PhoneFrame";

const LiveInvitation = dynamic(() => import("./LiveInvitation"), { ssr: false });

/** The page is readable first; the working invitation is only fetched after this. */
const LIVE_DELAY_MS = 1500;
/** The picture stays on top until the invitation under it has finished its entrance. */
const SETTLE_MS = 1800;

export interface HeroStyle {
  code: ThemeCode;
  name: string;
  /** The sample couple of this theme, shown until the visitor types. */
  groomName: string;
  brideName: string;
  /** Stands behind the phone. */
  photo: string;
}

function HeroField({
  label,
  className,
  ...inputProps
}: React.ComponentProps<"input"> & { label: string }) {
  const id = React.useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-sm text-stone-600">
        {label}
      </label>
      <input
        id={id}
        autoComplete="off"
        className="h-12 w-full border-b border-stone-400 bg-transparent text-lg outline-none placeholder:text-stone-500 focus:border-stone-900"
        {...inputProps}
      />
    </div>
  );
}

/** Every picture shown so far stays mounted, so going back and forth is a plain cross-fade. */
function CrossFade({
  styles,
  current,
  getSrc,
  className,
}: {
  styles: HeroStyle[];
  current: HeroStyle;
  getSrc: (style: HeroStyle) => string;
  className: string;
}) {
  const [seen, setSeen] = React.useState<ThemeCode[]>([current.code]);
  if (!seen.includes(current.code)) setSeen([...seen, current.code]);
  return styles
    .filter((style) => seen.includes(style.code))
    .map((style) => (
      <img
        key={style.code}
        src={getSrc(style)}
        alt=""
        fetchPriority={style === styles[0] ? "high" : undefined}
        className={cn(
          "absolute inset-0 h-full w-full object-cover transition-opacity duration-700 starting:opacity-0",
          style.code === current.code ? "opacity-100" : "opacity-0",
          className,
        )}
      />
    ));
}

export function HeroTryout({ styles }: { styles: HeroStyle[] }) {
  const router = useRouter();
  const formRef = React.useRef<HTMLFormElement>(null);
  const [style, setStyle] = React.useState(styles[0]!);
  const [isNaming, setIsNaming] = React.useState(false);
  const { groomName, brideName } = coupleDraft.useValue();
  const [guestName, setGuestName] = React.useState("");
  const [stage, setStage] = React.useState<"picture" | "loading" | "live">("picture");
  const [openingRun, setOpeningRun] = React.useState(0);
  // Typing stays quick: the invitation catches up right after
  const names = React.useDeferredValue(
    React.useMemo(() => ({ groomName, brideName, guestName }), [groomName, brideName, guestName]),
  );

  React.useEffect(() => {
    if (stage === "live") return;
    const timer = setTimeout(
      () => setStage(stage === "picture" ? "loading" : "live"),
      stage === "picture" ? LIVE_DELAY_MS : SETTLE_MS,
    );
    return () => clearTimeout(timer);
  }, [stage, style]);

  function chooseStyle(next: HeroStyle) {
    if (next.code === style.code) return;
    setStyle(next);
    setOpeningRun(0);
    setStage("picture");
  }

  function startNaming() {
    setIsNaming(true);
    setStage((current) => (current === "picture" ? "loading" : current));
  }

  function handleFocus(event: React.FocusEvent) {
    const isTyping = event.target instanceof HTMLInputElement;
    if (!isTyping || !window.matchMedia("(max-width: 1023px) and (pointer: coarse)").matches) return;
    // Bring the phone above the keyboard, once the keyboard has opened
    setTimeout(() => formRef.current?.scrollIntoView({ block: "start", behavior: "smooth" }), 350);
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    saveDesignDraft(style.code, {});
    router.push(getCreateWeddingHref(style.code));
  }

  return (
    <section className="relative overflow-hidden bg-[#F8F3EA] text-stone-900">
      <div aria-hidden="true" className="hw-paper absolute inset-0" />
      <div className="relative grid items-center gap-9 pt-9 lg:min-h-[calc(100dvh-4rem)] lg:grid-cols-[1fr_1.05fr] lg:gap-14 lg:pt-0">
        <div className="min-w-0 px-5 sm:px-6 lg:py-16 lg:pl-[max(1.5rem,calc((100vw-72rem)/2+1.5rem))]">
          <h1 className="max-w-[11ch] text-[clamp(2.9rem,13vw,4.25rem)] leading-[1.06] font-light [font-family:var(--font-display-serif)] lg:text-[clamp(3.75rem,5.6vw,5.75rem)]">
            Ngày cưới bắt đầu từ <em>tấm thiệp</em>
          </h1>
          <p className="mt-5 max-w-md text-base leading-relaxed text-stone-600 sm:text-lg">
            Gửi qua Zalo, ghi đúng tên từng người thân. Khách chạm mở phong bì, nghe bài hát của
            hai bạn, rồi báo có tới hay không.
          </p>

          <form
            ref={formRef}
            onSubmit={handleSubmit}
            onFocus={handleFocus}
            className="mt-7 max-w-md scroll-mt-20"
          >
            {isNaming && (
              <div className="mb-7 grid grid-cols-2 gap-x-6 gap-y-5">
                <HeroField
                  label="Chú rể"
                  autoFocus
                  value={groomName}
                  maxLength={MAX_DRAFT_NAME_LENGTH}
                  placeholder={style.groomName}
                  onChange={(event) => coupleDraft.write({ groomName: event.target.value, brideName })}
                />
                <HeroField
                  label="Cô dâu"
                  value={brideName}
                  maxLength={MAX_DRAFT_NAME_LENGTH}
                  placeholder={style.brideName}
                  onChange={(event) => coupleDraft.write({ groomName, brideName: event.target.value })}
                />
                <HeroField
                  className="col-span-2"
                  label="Gửi tới khách"
                  value={guestName}
                  maxLength={60}
                  placeholder="Cô Hạnh và gia đình"
                  onChange={(event) => setGuestName(event.target.value)}
                />
              </div>
            )}
            <div className="flex flex-wrap items-center gap-x-7 gap-y-2">
              <button
                type="submit"
                className="inline-flex h-13 items-center gap-2 rounded-full bg-[#7A2430] px-7 text-base font-medium text-white transition-colors hover:bg-[#651B26] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A2430]"
              >
                Làm thiệp của hai bạn <ArrowRight className="h-4 w-4" />
              </button>
              {isNaming ? (
                <Link
                  href={`/builder/demo?theme=${style.code}`}
                  className="py-2.5 text-base underline underline-offset-4"
                >
                  Sửa thử, chưa cần tài khoản
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={startNaming}
                  className="py-2.5 text-base underline underline-offset-4"
                >
                  Thử với tên hai bạn
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="relative flex flex-col items-center gap-6 self-stretch px-5 pt-9 pb-9 lg:justify-center lg:py-6">
          <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
            <CrossFade
              styles={styles}
              current={style}
              getSrc={(item) => item.photo}
              className="scale-105 object-[50%_30%] blur-[3px]"
            />
            <div className="absolute inset-0 bg-[#F8F3EA]/25" />
            <div className="hw-leaf-light absolute -inset-10 opacity-60" />
          </div>

          <div className="relative">
            <PhoneFrame className="w-[17rem] sm:w-[19rem] lg:w-[clamp(14rem,calc((100dvh-19rem)*0.46),20rem)]">
              {stage !== "picture" && (
                <LiveInvitation
                  key={`${style.code}-${openingRun}`}
                  themeCode={style.code}
                  {...names}
                  showOpening={openingRun > 0}
                  isTouchScrollable={false}
                />
              )}
              <div
                className={cn(
                  "pointer-events-none absolute inset-0 transition-opacity duration-700",
                  stage === "live" && "opacity-0",
                )}
              >
                <CrossFade
                  styles={styles}
                  current={style}
                  getSrc={(item) => getThemePhoneImage(item.code)}
                  className="object-top"
                />
              </div>
            </PhoneFrame>
          </div>

          <div className="relative flex flex-col items-center gap-4 rounded-[1.75rem] bg-white/80 px-4 pt-4 pb-2 shadow-[0_18px_40px_-20px_rgb(70_45_25/0.5)] backdrop-blur-xl">
            <div role="group" aria-label="Đổi kiểu thiệp" className="flex gap-2.5">
              {styles.map((item) => (
                <button
                  key={item.code}
                  type="button"
                  aria-label={item.name}
                  aria-pressed={item.code === style.code}
                  onClick={() => chooseStyle(item)}
                  className={cn(
                    "h-19 w-12 overflow-hidden rounded-lg ring-offset-2 transition-transform duration-300",
                    item.code === style.code
                      ? "-translate-y-1 ring-2 ring-[#7A2430]"
                      : "ring-1 ring-stone-900/10 hover:-translate-y-0.5",
                  )}
                >
                  <img src={getThemePhoneImage(item.code)} alt="" className="h-full w-full object-cover object-top" />
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                setStage("live");
                setOpeningRun((run) => run + 1);
              }}
              className="inline-flex h-11 items-center gap-2 px-3 text-sm font-medium"
            >
              <Play className="h-4 w-4" /> Xem lúc khách mở thiệp
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
