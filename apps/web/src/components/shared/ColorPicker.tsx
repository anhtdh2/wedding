"use client";

import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "@happywed/ui";
import { HEX_COLOR, hexToHsl, hslToHex, type Hsl } from "@/lib/color";
import { Popover } from "./Popover";

/** Colors guests can really find in a shop, from light to dark in each row. */
const SWATCHES = [
  "#FFFFFF", "#F6EFE4", "#EADBC8", "#C9B8A8", "#9C7B5E", "#5A4032",
  "#FBE3E4", "#F2B8BE", "#D98C95", "#C8102E", "#8E1B2C", "#4C0F1A",
  "#FCE9C8", "#F3C77A", "#C99A3B", "#E07A3F", "#B4532A", "#6E2F1A",
  "#E3EBDD", "#B5C7A8", "#7A9A7E", "#3F6B52", "#1F4735", "#14291F",
  "#DCE8F2", "#A7C4DC", "#6A93B8", "#1F4E79", "#152F52", "#0B1A30",
  "#E9E1F2", "#C3B1DB", "#8E77B5", "#55407D", "#8A8A8F", "#1D1D1F",
];

export function ColorPicker({
  value,
  onChange,
  "aria-label": ariaLabel,
}: {
  value: string;
  onChange: (hex: string) => void;
  "aria-label": string;
}) {
  const [isOpen, setIsOpen] = React.useState(false);
  const buttonRef = React.useRef<HTMLButtonElement>(null);
  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        aria-label={`${ariaLabel}: ${value}`}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
        style={{ backgroundColor: value }}
        className="block h-11 w-11 cursor-pointer rounded-full ring-1 ring-black/12 transition-transform ring-inset hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand aria-expanded:outline-2 aria-expanded:outline-offset-2 aria-expanded:outline-brand"
      />
      {isOpen && (
        <Popover
          role="dialog"
          aria-label={ariaLabel}
          anchor={buttonRef}
          onClose={() => {
            setIsOpen(false);
            buttonRef.current?.focus();
          }}
          width={288}
          height={476}
          className="p-4"
        >
          <ColorChoices value={value} onChange={onChange} />
        </Popover>
      )}
    </>
  );
}

function ColorChoices({ value, onChange }: { value: string; onChange: (hex: string) => void }) {
  // Kept apart from the hex: a gray has no hue of its own to come back to
  const [hsl, setHsl] = React.useState(() => hexToHsl(value));
  const [text, setText] = React.useState(value.toUpperCase());

  function pick(hex: string) {
    setHsl(hexToHsl(hex));
    setText(hex.toUpperCase());
    onChange(hex);
  }

  function slide(change: Partial<Hsl>) {
    const next = { ...hsl, ...change };
    const hex = hslToHex(next);
    setHsl(next);
    setText(hex);
    onChange(hex);
  }

  const { h, s, l } = hsl;
  const sliders = [
    { key: "h", label: "Sắc màu", max: 359, track: "linear-gradient(to right,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)" },
    { key: "s", label: "Độ tươi", max: 100, track: `linear-gradient(to right,hsl(${h} 0% ${l}%),hsl(${h} 100% ${l}%))` },
    { key: "l", label: "Độ sáng", max: 100, track: `linear-gradient(to right,#000,hsl(${h} ${s}% 50%),#fff)` },
  ] as const;

  return (
    <>
      <div className="grid grid-cols-6 gap-2">
        {SWATCHES.map((swatch) => {
          const isSelected = swatch === value.toUpperCase();
          return (
            <button
              key={swatch}
              type="button"
              aria-label={swatch}
              aria-pressed={isSelected}
              onClick={() => pick(swatch)}
              style={{ backgroundColor: swatch }}
              className="flex aspect-square items-center justify-center rounded-full ring-1 ring-black/12 transition-transform ring-inset hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              {isSelected && <Check className={cn("h-4 w-4", hexToHsl(swatch).l > 60 ? "text-ink" : "text-white")} />}
            </button>
          );
        })}
      </div>
      <div className="mt-5 space-y-4">
        {sliders.map(({ key, label, max, track }) => (
          <input
            key={key}
            type="range"
            aria-label={label}
            min={0}
            max={max}
            value={hsl[key]}
            onChange={(event) => slide({ [key]: Number(event.target.value) })}
            style={{ "--track": track } as React.CSSProperties}
            className="slider block w-full"
          />
        ))}
      </div>
      <label className="mt-4 flex h-11 items-center gap-3 rounded-xl bg-mist px-3 text-sm text-ink-3">
        Mã màu
        <input
          value={text}
          maxLength={7}
          autoComplete="off"
          spellCheck={false}
          onChange={(event) => {
            const next = event.target.value;
            setText(next);
            if (!HEX_COLOR.test(next)) return;
            setHsl(hexToHsl(next));
            onChange(next);
          }}
          onBlur={() => setText(value.toUpperCase())}
          className="min-w-0 flex-1 bg-transparent text-right text-base text-ink uppercase tabular-nums outline-none"
        />
      </label>
    </>
  );
}
