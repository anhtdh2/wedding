"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Button, cn } from "@happywed/ui";
import type { CatalogTheme } from "@/lib/catalog";
import { getShortThemeName, getThemePhoneImage } from "@/lib/theme-copy";
import { PhoneFrame } from "./PhoneFrame";
import { QuickPreview } from "./QuickPreview";

const LiveInvitation = dynamic(() => import("./LiveInvitation"), { ssr: false });

const SPOTLIGHT_MS = 7000;
/** The picture stays on top until the working invitation under it has settled. */
const SETTLE_MS = 1300;

/** Three strings of bulbs; each hangs lowest in the middle. */
const STRINGS = [
  { top: -3, sag: 9, bulbs: 17 },
  { top: -6, sag: 17, bulbs: 14 },
  { top: 2, sag: 7, bulbs: 20 },
];

/** Spread by the golden angle: looks random, and is the same on the server and in the browser. */
const SPARKLES = Array.from({ length: 34 }, (_, index) => ({
  left: (index * 61.803 + 7) % 100,
  top: (index * 38.197 + 11) % 100,
  size: 6 + ((index * 7) % 11),
  delay: -((index * 0.77) % 3.6),
}));

function FairyLights() {
  return (
    <div aria-hidden="true" className="absolute inset-0">
      {STRINGS.map(({ top, sag, bulbs }) => {
        const at = (x: number) => top + sag * (1 - ((x - 50) / 50) ** 2);
        return (
          <React.Fragment key={top}>
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
              <path
                d={`M0 ${top} Q50 ${top + sag * 2} 100 ${top}`}
                fill="none"
                stroke="rgb(255 226 170 / 0.28)"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            {Array.from({ length: bulbs }, (_, index) => {
              const x = ((index + 0.5) / bulbs) * 100;
              return (
                <span
                  key={index}
                  className="bulb absolute h-2 w-2 -translate-x-1/2 rounded-full bg-[#fff1cf] shadow-[0_0_10px_3px_rgb(255_196_96/0.85),0_0_34px_10px_rgb(255_170_70/0.35)]"
                  style={{ left: `${x}%`, top: `${at(x)}%`, animationDelay: `${-((index * 0.9 + top) % 2.8)}s` }}
                />
              );
            })}
          </React.Fragment>
        );
      })}
      {SPARKLES.map(({ left, top, size, delay }) => (
        <svg
          key={left}
          viewBox="0 0 20 20"
          className="sparkle absolute fill-[#ffe2a3]"
          style={{ left: `${left}%`, top: `${top}%`, width: size, animationDelay: `${delay}s` }}
        >
          <path d="M10 0c.8 6 3.2 9.2 10 10-6.8.8-9.2 4-10 10-.8-6-3.2-9.2-10-10 6.8-.8 9.2-4 10-10z" />
        </svg>
      ))}
    </div>
  );
}

/** Follows whether the element is on screen, so nothing plays where nobody looks. */
function useIsInView(ref: React.RefObject<HTMLElement | null>) {
  const [isInView, setIsInView] = React.useState(false);
  React.useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setIsInView(entry!.isIntersecting), { threshold: 0.3 });
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);
  return isInView;
}

/** The working invitation, faded in over its own picture. */
function SpotlitInvitation({ theme }: { theme: CatalogTheme }) {
  const [isSettled, setIsSettled] = React.useState(false);
  React.useEffect(() => {
    const timer = setTimeout(() => setIsSettled(true), SETTLE_MS);
    return () => clearTimeout(timer);
  }, []);
  return (
    <div
      inert
      className={cn("absolute inset-0 transition-opacity duration-700", isSettled ? "opacity-100" : "opacity-0")}
    >
      <LiveInvitation themeCode={theme.code} isTouchScrollable={false} />
    </div>
  );
}

/** Five invitations on a lit stage. They keep their places; the spotlight moves, and the one in it comes alive. */
export function ThemeStage({ themes, title }: { themes: CatalogTheme[]; title: string }) {
  const listRef = React.useRef<HTMLUListElement>(null);
  const isInView = useIsInView(listRef);
  const [active, setActive] = React.useState(Math.floor(themes.length / 2));
  const [isHeld, setIsHeld] = React.useState(false);
  const [preview, setPreview] = React.useState<CatalogTheme | null>(null);
  const isPlaying = isInView && !preview;

  React.useEffect(() => {
    if (!isPlaying || isHeld || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setTimeout(() => setActive((active + 1) % themes.length), SPOTLIGHT_MS);
    return () => clearTimeout(timer);
  }, [isPlaying, isHeld, active, themes.length]);

  return (
    <section className="relative isolate mx-3 overflow-hidden rounded-[2.25rem] bg-[radial-gradient(120%_90%_at_50%_0%,#8d1531_0%,#5a0c24_45%,#2b0615_100%)] text-white shadow-[0_30px_70px_-34px_rgb(90_10_30/0.8)] sm:mx-5 sm:rounded-[3rem]">
      <div aria-hidden="true" className="absolute inset-x-0 top-1/2 -z-10 grid -translate-y-1/2 place-items-center">
        <div className="halo aspect-square w-[max(90rem,120vw)] shrink-0 opacity-45" />
      </div>
      <FairyLights />

      <div className="relative flex min-h-[calc(100svh-var(--bar)-1.5rem)] flex-col items-center justify-center gap-[clamp(1.5rem,4.5svh,3rem)] px-4 pt-[clamp(4.5rem,15svh,8.5rem)] pb-[clamp(1.75rem,4svh,3rem)]">
        <h2 className="headline max-w-[22ch] text-center text-[clamp(1.75rem,min(4.2vw,7svh),3.5rem)] leading-[1.15] tracking-[-0.035em] lg:max-w-none">
          {title}
        </h2>

        <ul
          ref={listRef}
          onPointerLeave={() => setIsHeld(false)}
          className="flex w-full flex-wrap items-center justify-center gap-x-[3vw] gap-y-5 sm:flex-nowrap sm:gap-x-[clamp(0.75rem,1.7vw,2.25rem)]"
        >
          {themes.map((theme, index) => {
            const isActive = index === active;
            const name = getShortThemeName(theme.name);
            return (
              <li
                key={theme.code}
                onPointerEnter={(event) => {
                  if (event.pointerType !== "mouse") return;
                  setActive(index);
                  setIsHeld(true);
                }}
                className={cn(
                  "relative w-[25vw] shrink-0 transition-[transform,filter] duration-700 ease-out-soft sm:w-[min(15.5vw,calc((100svh-25rem)*0.45),17rem)] sm:min-w-[7.25rem]",
                  isActive ? "z-10 scale-[1.07] sm:scale-[1.13]" : "brightness-[0.82]",
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute -inset-[18%] -z-10 rounded-full bg-[radial-gradient(closest-side,rgb(255_190_110/0.75),transparent)] transition-opacity duration-700",
                    !isActive && "opacity-0",
                  )}
                />
                <PhoneFrame
                  className="rounded-[1.3rem] p-[3px] lg:rounded-[2rem] lg:p-1"
                  screenClassName="aspect-[390/844] rounded-[1.15rem] lg:rounded-[1.8rem]"
                >
                  <img
                    src={getThemePhoneImage(theme.code)}
                    alt=""
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover object-top"
                  />
                  {isActive && isPlaying && <SpotlitInvitation theme={theme} />}
                  {isActive && isPlaying && <span aria-hidden="true" className="sheen absolute inset-0" />}
                </PhoneFrame>
                <button
                  type="button"
                  aria-label={`Xem mẫu ${name}`}
                  onFocus={() => setActive(index)}
                  onClick={() => setPreview(theme)}
                  className="absolute inset-0 rounded-[1.3rem] focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-[#ffd58a] lg:rounded-[2rem]"
                />
              </li>
            );
          })}
        </ul>

        <Button size="lg" variant="secondary" className="bg-white text-brand hover:bg-brand-soft" asChild>
          <Link href="/themes">
            Xem kho mẫu <ChevronRight className="h-5 w-5" />
          </Link>
        </Button>
      </div>

      {preview && (
        <QuickPreview theme={preview} themes={themes} onThemeChange={setPreview} onClose={() => setPreview(null)} />
      )}
    </section>
  );
}
