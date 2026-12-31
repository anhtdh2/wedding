import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@happywed/ui";
import { getPageNumbers } from "@/lib/pages";

const PLACE =
  "flex h-10 min-w-8 grow basis-0 items-center justify-center rounded-full text-sm font-medium tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-brand sm:h-11 sm:min-w-11";

/** Numbered pages under a list. Draws nothing when everything fits on one. */
export function Pagination({
  page,
  pageCount,
  onChange,
  className,
}: {
  page: number;
  pageCount: number;
  onChange: (page: number) => void;
  className?: string;
}) {
  if (pageCount <= 1) return null;
  const step = (to: number, label: string, icon: React.ReactNode) => (
    <button
      type="button"
      aria-label={label}
      disabled={to < 1 || to > pageCount}
      onClick={() => onChange(to)}
      className={cn(PLACE, "text-ink-2 hover:bg-brand-soft hover:text-brand disabled:pointer-events-none disabled:opacity-30")}
    >
      {icon}
    </button>
  );
  return (
    <nav aria-label="Phân trang" className={cn("mt-12 flex justify-center", className)}>
      <div className="sheet flex max-w-full min-w-0 items-center gap-0.5 rounded-full p-1.5 max-sm:w-88 sm:gap-1">
        {step(page - 1, "Trang trước", <ChevronLeft className="h-5 w-5" />)}
        {getPageNumbers(page, pageCount).map((number, index) =>
          number === null ? (
            <span key={`gap-${index}`} aria-hidden="true" className="w-4 text-center text-ink-3 sm:w-8">
              …
            </span>
          ) : (
            <button
              key={number}
              type="button"
              aria-label={`Trang ${number}`}
              aria-current={number === page ? "page" : undefined}
              onClick={() => onChange(number)}
              className={cn(
                PLACE,
                number === page ? "bg-brand text-white" : "text-ink-2 hover:bg-brand-soft hover:text-brand",
              )}
            >
              {number}
            </button>
          ),
        )}
        {step(page + 1, "Trang sau", <ChevronRight className="h-5 w-5" />)}
      </div>
    </nav>
  );
}
