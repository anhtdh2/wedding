import { cn } from "@happywed/ui";
import { formatVnd } from "@/lib/format";
import type { PriceQuote } from "@/lib/pricing";

/** Explains an amount that differs from the listed price; renders nothing when they are equal. */
export function PriceBreakdown({ quote, className }: { quote: PriceQuote; className?: string }) {
  if (quote.amount === quote.price) return null;
  const rows = [
    { label: "Giá gói", value: formatVnd(quote.price) },
    ...(quote.secondInvitationDiscount > 0
      ? [
          {
            label: "Giảm 50% cho thiệp thứ 2",
            value: `−${formatVnd(quote.secondInvitationDiscount)}`,
          },
        ]
      : []),
    ...(quote.alreadyPaid > 0
      ? [{ label: "Đã thanh toán trước đó", value: `−${formatVnd(quote.alreadyPaid)}` }]
      : []),
  ];

  return (
    <span className={cn("block rounded-xl bg-emerald-50 px-4 py-3 text-sm", className)}>
      {rows.map((row) => (
        <span key={row.label} className="flex justify-between gap-4 text-stone-700">
          <span>{row.label}</span>
          <span className="tabular-nums">{row.value}</span>
        </span>
      ))}
      <span className="mt-1 flex justify-between gap-4 border-t border-emerald-200 pt-1 font-semibold text-emerald-900">
        <span>Cần thanh toán</span>
        <span className="tabular-nums">{formatVnd(quote.amount)}</span>
      </span>
    </span>
  );
}
