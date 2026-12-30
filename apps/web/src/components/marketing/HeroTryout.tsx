"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Play } from "lucide-react";
import type { ThemeCode } from "@happywed/themes/registry";
import { cn } from "@happywed/ui";
import { saveCoupleDraft } from "@/lib/couple-draft";
import { getCreateWeddingHref, getThemePhoneImage } from "@/lib/theme-copy";
import { PhoneFrame } from "./PhoneFrame";

const LiveInvitation = dynamic(() => import("./LiveInvitation"), { ssr: false });

/** The page is readable first; the working invitation is only fetched after this. */
const LIVE_DELAY_MS = 1200;

export interface HeroStyle {
  code: ThemeCode;
  name: string;
  /** The sample couple of this theme, shown until the visitor types. */
  groomName: string;
  brideName: string;
  /** The theme's colors and fonts: the whole hero wears them. */
  cssVars: React.CSSProperties;
}

function HeroField({
  label,
  className,
  ...inputProps
}: React.ComponentProps<"input"> & { label: string }) {
  const id = React.useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm text-(--hw-muted)">
        {label}
      </label>
      <input
        id={id}
        autoComplete="off"
        className="h-12 w-full rounded-xl border border-(--hw-muted)/50 bg-(--hw-surface) px-3.5 text-base text-(--hw-text) outline-none placeholder:text-(--hw-muted) focus:border-(--hw-accent) focus:ring-1 focus:ring-(--hw-accent)"
        {...inputProps}
      />
    </div>
  );
}

export function HeroTryout({ styles }: { styles: HeroStyle[] }) {
  const router = useRouter();
  const formId = React.useId();
  const formRef = React.useRef<HTMLFormElement>(null);
  const [style, setStyle] = React.useState(styles[0]!);
  const [groomName, setGroomName] = React.useState("");
  const [brideName, setBrideName] = React.useState("");
  const [guestName, setGuestName] = React.useState("");
  const [isLive, setIsLive] = React.useState(false);
  const [openingRun, setOpeningRun] = React.useState(0);
  // Typing stays quick: the invitation catches up right after
  const names = React.useDeferredValue(
    React.useMemo(() => ({ groomName, brideName, guestName }), [groomName, brideName, guestName]),
  );

  React.useEffect(() => {
    const timer = setTimeout(() => setIsLive(true), LIVE_DELAY_MS);
    return () => clearTimeout(timer);
  }, []);

  function chooseStyle(next: HeroStyle) {
    setStyle(next);
    setOpeningRun(0);
    setIsLive(true);
  }

  function handleFocus(event: React.FocusEvent) {
    setIsLive(true);
    const isTyping = event.target instanceof HTMLInputElement;
    if (!isTyping || !window.matchMedia("(max-width: 1023px) and (pointer: coarse)").matches) return;
    // Bring the phone above the keyboard, once the keyboard has opened
    setTimeout(() => formRef.current?.scrollIntoView({ block: "start", behavior: "smooth" }), 350);
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    saveCoupleDraft({ groomName: groomName.trim(), brideName: brideName.trim() });
    router.push(getCreateWeddingHref(style.code));
  }

  return (
    <section
      style={style.cssVars}
      className="overflow-hidden bg-(--hw-bg) text-(--hw-text) transition-colors duration-700"
    >
      <div className="mx-auto grid max-w-6xl items-center gap-7 px-4 pt-10 pb-14 sm:px-6 lg:min-h-[46rem] lg:grid-cols-[1.15fr_1fr] lg:grid-rows-[auto_auto] lg:content-center lg:gap-x-16 lg:gap-y-8 lg:py-16">
        <div className="min-w-0 lg:self-end">
          <h1 className="max-w-xl text-[2.6rem] leading-[1.1] font-light text-balance [font-family:var(--font-display-serif)] sm:text-6xl">
            Thiệp cưới gửi qua Zalo, ghi đúng tên từng khách
          </h1>
          <p className="mt-4 max-w-md text-base leading-relaxed text-(--hw-muted)">
            Khách chạm mở thiệp, nghe nhạc nhẹ, bấm báo đi hay không. Hai bạn thử điền tên xem.
          </p>

          <form
            ref={formRef}
            id={formId}
            onSubmit={handleSubmit}
            onFocus={handleFocus}
            className="mt-7 max-w-lg scroll-mt-20"
          >
            <div className="grid grid-cols-2 gap-3">
              <HeroField
                label="Chú rể"
                value={groomName}
                maxLength={40}
                placeholder={style.groomName}
                onChange={(event) => setGroomName(event.target.value)}
              />
              <HeroField
                label="Cô dâu"
                value={brideName}
                maxLength={40}
                placeholder={style.brideName}
                onChange={(event) => setBrideName(event.target.value)}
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

            <fieldset className="mt-5">
              <legend className="mb-2 text-sm text-(--hw-muted)">Đổi kiểu thiệp</legend>
              <div className="-mx-4 flex gap-2 overflow-x-auto px-4 py-0.5 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
                {styles.map((item) => (
                  <button
                    key={item.code}
                    type="button"
                    aria-pressed={item.code === style.code}
                    onClick={() => chooseStyle(item)}
                    className={cn(
                      "flex h-11 shrink-0 items-center gap-2 rounded-full border pr-4 pl-2 text-sm whitespace-nowrap",
                      item.code === style.code
                        ? "border-(--hw-accent) ring-1 ring-(--hw-accent)"
                        : "border-(--hw-muted)/50 hover:border-(--hw-text)",
                    )}
                  >
                    <span
                      aria-hidden="true"
                      style={item.cssVars}
                      className="h-7 w-7 rounded-full border border-(--hw-accent) bg-linear-135 from-(--hw-bg) from-50% to-(--hw-accent) to-50%"
                    />
                    {item.name}
                  </button>
                ))}
              </div>
            </fieldset>
          </form>
        </div>

        <div className="flex flex-col items-center gap-5 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <PhoneFrame className="w-[17.5rem] sm:w-[19rem]">
            <img
              src={getThemePhoneImage(style.code)}
              alt={`Thiệp mẫu ${style.name}`}
              fetchPriority="high"
              className="absolute inset-0 h-full w-full object-cover"
            />
            {isLive && (
              <LiveInvitation
                key={`${style.code}-${openingRun}`}
                themeCode={style.code}
                {...names}
                showOpening={openingRun > 0}
                isTouchScrollable={false}
              />
            )}
          </PhoneFrame>
          <button
            type="button"
            onClick={() => {
              setIsLive(true);
              setOpeningRun((run) => run + 1);
            }}
            className="inline-flex h-11 items-center gap-2 rounded-full border border-(--hw-muted)/50 px-5 text-sm hover:border-(--hw-text)"
          >
            <Play className="h-4 w-4" /> Xem lúc khách mở thiệp
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 lg:justify-start lg:self-start">
          <button
            type="submit"
            form={formId}
            className="inline-flex h-12 items-center gap-2 rounded-full bg-(--hw-text) px-6 text-base font-medium text-(--hw-bg) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--hw-accent)"
          >
            Làm thiệp này <ArrowRight className="h-4 w-4" />
          </button>
          <Link
            href={`/builder/demo?theme=${style.code}`}
            className="py-2 text-sm underline underline-offset-4"
          >
            Sửa thử, chưa cần tài khoản
          </Link>
        </div>
      </div>
    </section>
  );
}
