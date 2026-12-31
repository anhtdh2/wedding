import { cn } from "@happywed/ui";
import { BRAND_NAME } from "@/lib/brand";

const LETTERS = "font-[family-name:var(--font-noto-display)] leading-none font-medium tracking-[-0.01em] whitespace-nowrap";

/** The name on its own, in the lettering of a printed invitation. */
export function Wordmark({ className }: { className?: string }) {
  return <span className={cn("inline-block text-wine", LETTERS, className)}>{BRAND_NAME}</span>;
}

/** Red wax with double happiness pressed into it. */
export function WaxMark({ className }: { className?: string }) {
  return (
    <span aria-hidden="true" className={cn("relative isolate block aspect-square", className)}>
      <span className="hw-seal-shape absolute inset-0 bg-[radial-gradient(circle_at_35%_28%,#f2606f,#cf2440_48%,#9d1029)]" />
      <img src="/art/seal-joy.webp" alt="" className="absolute inset-0 h-full w-full mix-blend-multiply" />
    </span>
  );
}

/** The two words on both sides of the seal, which sits exactly in the middle and hangs over the edge of the bar. */
export function SealedWordmark() {
  const [first, second] = BRAND_NAME.split(" ");
  return (
    <span className={cn("grid grid-cols-[1fr_auto_1fr] items-center gap-2 text-[1.3rem] text-wine sm:gap-3 sm:text-[1.7rem]", LETTERS)}>
      <span className="sr-only">{BRAND_NAME}</span>
      <span aria-hidden="true" className="text-right">
        {first}
      </span>
      <WaxMark className="w-13 translate-y-1.5 drop-shadow-[0_6px_7px_rgb(110_10_30/0.35)] transition-transform duration-500 ease-out-soft group-hover:rotate-12 sm:w-17 sm:translate-y-2.5" />
      <span aria-hidden="true">{second}</span>
    </span>
  );
}
