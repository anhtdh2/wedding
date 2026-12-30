import { cn } from "@happywed/ui";
import { BRAND_NAME } from "@/lib/brand";

/** The name in thin serif letters. The dot under "ệ" is pressed in vermilion, like a seal on red paper. */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-block leading-none font-medium tracking-[0.01em] whitespace-nowrap text-stone-900 [font-family:var(--font-display-serif)]",
        className,
      )}
    >
      <span className="sr-only">{BRAND_NAME}</span>
      <span aria-hidden="true">
        Thi
        <span className="relative">
          ê
          <span className="absolute top-[1.02em] left-1/2 h-[0.2em] w-[0.2em] -translate-x-1/2 rounded-full bg-[#C8102E]" />
        </span>
        p <span className="text-[#A3192B] italic">Hồng</span>
      </span>
    </span>
  );
}
