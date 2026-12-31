"use client";

import * as React from "react";
import { getZodiacInfo, SIGN_PERIODS, SIGN_STORIES, type ZodiacSign } from "@happywed/astrology";
import { cn } from "@happywed/ui";
import { ConstellationArt } from "./ConstellationArt";

const SIGNS = (Object.keys(SIGN_PERIODS) as ZodiacSign[]).map((sign) => {
  const [from, to] = SIGN_PERIODS[sign];
  return {
    ...getZodiacInfo(...from),
    period: `${from[1]}/${from[0]} đến ${to[1]}/${to[0]}`,
    story: SIGN_STORIES[sign],
  };
});

/** The twelve portraits, for a visitor who wants to find themselves before typing any birth date. */
export function SignExplorer({ initialSign }: { initialSign: ZodiacSign }) {
  const [sign, setSign] = React.useState(initialSign);
  const current = SIGNS.find((item) => item.sign === sign)!;
  return (
    <div>
      <div role="group" aria-label="Chọn cung" className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
        {SIGNS.map((item) => (
          <button
            key={item.sign}
            type="button"
            aria-pressed={item.sign === sign}
            onClick={() => setSign(item.sign)}
            className={cn(
              "rounded-2xl px-3 py-3 text-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
              item.sign === sign ? "bg-brand text-white" : "sheet hover:bg-brand-soft",
            )}
          >
            <span className="block text-[0.9375rem] font-medium">{item.nameVi}</span>
            <span className={cn("block text-xs tabular-nums", item.sign === sign ? "text-white/75" : "text-ink-3")}>
              {item.period}
            </span>
          </button>
        ))}
      </div>

      <article
        aria-live="polite"
        className="mt-4 grid overflow-hidden sheet rounded-[2rem] sm:mt-5 lg:grid-cols-[1fr_1.35fr]"
      >
        <div className="flex items-center justify-center bg-black p-10 text-white sm:p-14">
          <ConstellationArt name={current.nameVi} className="aspect-square w-full max-w-72" />
        </div>
        <div key={sign} className="p-7 transition-[opacity,translate] duration-500 ease-out-soft sm:p-12 starting:translate-y-4 starting:opacity-0">
          <p className="text-ink-3">{current.nameVi}</p>
          <h3 className="headline mt-1.5 text-3xl leading-tight sm:text-5xl">{current.story.title}</h3>
          <p className="mt-5 text-lg leading-relaxed text-pretty text-ink-2">{current.story.story}</p>
          <p className="mt-4 leading-relaxed text-pretty text-ink-2">
            <span className="font-medium text-ink">Điều ít người biết:</span> {current.story.unseen}
          </p>
          <p className="mt-6 text-sm text-ink-3">Câu bạn vẫn chờ được nghe</p>
          <p className="headline mt-1 text-2xl leading-snug text-brand">“{current.story.longsToHear}”</p>
        </div>
      </article>
    </div>
  );
}
