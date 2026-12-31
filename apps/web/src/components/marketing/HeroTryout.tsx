"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { Play } from "lucide-react";
import type { ThemeCode } from "@happywed/themes/registry";
import { Button, cn } from "@happywed/ui";
import { FirecrackerString } from "@/components/festive/FirecrackerString";
import { celebrate } from "@/lib/celebrate";
import { coupleDraft, formatCouple, MAX_DRAFT_NAME_LENGTH } from "@/lib/couple-draft";
import { saveDesignDraft } from "@/lib/design-draft";
import { getCreateWeddingHref, getThemePhoneImage } from "@/lib/theme-copy";
import { PhoneFrame } from "./PhoneFrame";

const LiveInvitation = dynamic(() => import("./LiveInvitation"), { ssr: false });

/** The page is readable first; the working invitation is only fetched after this. */
const LIVE_DELAY_MS = 1500;
/** The picture stays on top until the invitation under it has finished its entrance. */
const SETTLE_MS = 1800;

const WELCOME_DELAY_MS = 600;

export interface HeroStyle {
  code: ThemeCode;
  name: string;
  /** The sample couple of this theme, shown until the visitor types. */
  groomName: string;
  brideName: string;
}

function NameField({ label, ...inputProps }: React.ComponentProps<"input"> & { label: string }) {
  return (
    <label className="flex min-w-0 flex-1 flex-col px-4 py-2 text-left sm:px-5">
      <span className="text-xs text-ink-3">{label}</span>
      <input
        autoComplete="off"
        maxLength={MAX_DRAFT_NAME_LENGTH}
        className="w-full bg-transparent text-lg font-medium tracking-[-0.01em] outline-none placeholder:font-normal placeholder:text-ink-4"
        {...inputProps}
      />
    </label>
  );
}

/** Every picture shown so far stays mounted, so going back and forth is a plain cross-fade. */
function PhonePicture({ styles, current }: { styles: HeroStyle[]; current: HeroStyle }) {
  const [seen, setSeen] = React.useState<ThemeCode[]>([current.code]);
  if (!seen.includes(current.code)) setSeen([...seen, current.code]);
  return styles
    .filter((style) => seen.includes(style.code))
    .map((style) => (
      <img
        key={style.code}
        src={getThemePhoneImage(style.code)}
        alt=""
        fetchPriority={style === styles[0] ? "high" : undefined}
        className={cn(
          "absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-500 starting:opacity-0",
          style.code === current.code ? "opacity-100" : "opacity-0",
        )}
      />
    ));
}

/** The first thing a visitor meets is the product itself: type two names and the invitation wears them. */
export function HeroTryout({ styles }: { styles: HeroStyle[] }) {
  const router = useRouter();

  const [style, setStyle] = React.useState(styles[0]!);
  const { groomName, brideName } = coupleDraft.useValue();
  const [stage, setStage] = React.useState<"picture" | "loading" | "live">("picture");
  const [openingRun, setOpeningRun] = React.useState(0);
  const celebrated = React.useRef("");
  // Typing stays quick: the invitation catches up right after
  const names = React.useDeferredValue(
    React.useMemo(() => ({ groomName, brideName }), [groomName, brideName]),
  );

  React.useEffect(() => {
    if (stage === "live") return;
    const timer = setTimeout(
      () => setStage(stage === "picture" ? "loading" : "live"),
      stage === "picture" ? LIVE_DELAY_MS : SETTLE_MS,
    );
    return () => clearTimeout(timer);
  }, [stage, style]);

  React.useEffect(() => {
    const timer = setTimeout(celebrate, WELCOME_DELAY_MS);
    return () => clearTimeout(timer);
  }, []);

  function choose(next: HeroStyle) {
    setStyle(next);
    setOpeningRun(0);
    setStage("picture");
  }

  function startTyping() {
    setStage((current) => (current === "picture" ? "loading" : current));
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    saveDesignDraft(style.code, {});
    router.push(getCreateWeddingHref(style.code));
  }

  /** Paper flies the first time both names are filled in, and again when they change. */
  function handleBlur(event: React.FocusEvent) {
    if (event.currentTarget.contains(event.relatedTarget)) return;
    const couple = formatCouple({ groomName, brideName });
    if (couple && groomName.trim() && brideName.trim() && couple !== celebrated.current) {
      celebrated.current = couple;
      celebrate();
    }
  }

  return (
    <section className="relative isolate -mt-(--bar) overflow-hidden pt-(--bar)">
      <img
        src="/art/branch-peach.webp"
        alt=""
        className="swing pointer-events-none absolute top-2 -right-10 -z-10 w-[clamp(11rem,30vw,30rem)] origin-top-right"
      />

      {/* One screen, whatever its size: the phone takes the height that is left */}
      <div className="mx-auto grid min-h-[calc(100svh-var(--bar))] max-w-[80rem] grid-cols-[minmax(0,1fr)_auto] content-center items-center gap-x-4 gap-y-[2.4svh] px-5 py-3 sm:px-8 split:grid-cols-[1.12fr_1fr] split:grid-rows-[auto_auto] split:gap-x-10 split:gap-y-[3.4svh]">
        <div className="stacked:col-span-2 split:self-end">
          <h1 className="headline text-[clamp(1.75rem,min(9vw,7svh),3.4rem)] leading-[1.14] tracking-[-0.045em] text-nowrap split:text-[clamp(1.75rem,min(5.8vw,11svh),5.75rem)]">
            Ngày vui pháo nồng
            <span className="block text-brand">Thiệp hồng trao tay</span>
          </h1>
          <p className="mt-[1.6svh] text-[clamp(1rem,2.6svh,1.3rem)] leading-normal text-pretty text-ink-2">
            Xem trước mẫu thiệp gắn với câu chuyện của 2 bạn
          </p>
        </div>

        <div className="min-w-0 split:max-w-[35rem] split:self-start">
          <form
            onSubmit={handleSubmit}
            onFocus={startTyping}
            onBlur={handleBlur}
            className="sheet flex rounded-[1.75rem] p-1.5 transition-shadow focus-within:ring-2 focus-within:ring-brand max-lg:flex-col lg:items-center lg:rounded-full"
          >
            <div className="flex min-w-0 flex-1 stacked:flex-col split:items-center">
              <NameField
                label="Chú rể"
                value={groomName}
                placeholder={style.groomName}
                onChange={(event) => coupleDraft.write({ groomName: event.target.value, brideName })}
              />
              <span aria-hidden="true" className="bg-line stacked:mx-4 stacked:h-px split:h-8 split:w-px" />
              <NameField
                label="Cô dâu"
                value={brideName}
                placeholder={style.brideName}
                onChange={(event) => coupleDraft.write({ groomName, brideName: event.target.value })}
              />
            </div>
            <Button type="submit" variant="brand" size="lg" className="max-lg:mt-1 stacked:px-2 stacked:text-[0.9375rem]">
              Làm thiệp này
            </Button>
          </form>

          <div className="mt-[3svh] flex flex-wrap items-center gap-x-5 gap-y-3 [@media(max-height:32rem)]:hidden">
            <div role="group" aria-label="Thử trên mẫu khác" className="flex gap-1 stacked:w-full sm:gap-2.5">
              {styles.map((item) => (
                <button
                  key={item.code}
                  type="button"
                  aria-pressed={item === style}
                  aria-label={`Thử mẫu ${item.name}`}
                  title={item.name}
                  onClick={() => choose(item)}
                  className={cn(
                    "stacked:last:hidden aspect-[9/16] w-[clamp(1.6rem,7svh,3.6rem)] min-w-0 overflow-hidden rounded-md stacked:flex-1 shadow-card ring-2 ring-white transition duration-300 ease-out-soft hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand sm:rounded-xl",
                    item === style && "-translate-y-1 ring-brand",
                  )}
                >
                  <img src={getThemePhoneImage(item.code)} alt="" className="h-full w-full object-cover object-top" />
                </button>
              ))}
            </div>
            <Button
              variant="ghost"
              className="[@media(max-height:36rem)]:hidden stacked:-ml-3 stacked:px-3"
              onClick={() => {
                setStage("live");
                setOpeningRun((run) => run + 1);
              }}
            >
              <Play className="h-4 w-4 fill-current" /> Xem mở thiệp
            </Button>
          </div>
        </div>

        <div className="relative isolate flex justify-center split:col-start-2 split:row-span-2 split:row-start-1">
          <div aria-hidden="true" className="absolute inset-0 -z-10 grid place-items-center">
            <div className="halo aspect-square w-[230%] max-w-[64rem] shrink-0 split:w-[165%]" />
          </div>
          <FirecrackerString className="absolute -top-10 left-0 z-10 h-[min(21rem,46svh)] stacked:hidden lg:left-2" />
          <div className="relative w-[min(44vw,calc((100svh-var(--bar)-11.5rem)*0.45))] split:w-[min(34vw,calc((100svh-var(--bar)-3.5rem)*0.45))]">
            <PhoneFrame
              className="stacked:rounded-[1.6rem] stacked:p-1"
              screenClassName="aspect-[390/844] rounded-[2.1rem] stacked:rounded-[1.4rem]"
            >
              {stage !== "picture" && (
                <LiveInvitation
                  key={`${style.code}-${openingRun}`}
                  themeCode={style.code}
                  {...names}
                  guestName="Cô Hạnh và gia đình"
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
                <PhonePicture styles={styles} current={style} />
              </div>
            </PhoneFrame>
            <img
              src="/art/peony-crimson.webp"
              alt=""
              className="breathe pointer-events-none absolute -bottom-[7%] -left-[48%] w-[74%] origin-bottom-left stacked:-bottom-[11%] stacked:-left-[16%] stacked:w-[52%]"
            />
            <img
              src="/art/peony-blush.webp"
              alt=""
              className="breathe pointer-events-none absolute -right-[50%] -bottom-[7%] w-[70%] -scale-x-100 [animation-delay:-3s] stacked:hidden"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
