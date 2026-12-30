"use client";

import * as React from "react";
import { Check } from "lucide-react";
import { Button, cn } from "@happywed/ui";
import { FieldError } from "@/components/builder/fields";
import { LegalConsent } from "@/components/shared/LegalConsent";
import { toErrorNotice } from "@/components/shared/notice";
import { formatVnd } from "@/lib/format";
import {
  canPublishTheme,
  includesPackage,
  PACKAGE_FEATURES,
  PACKAGE_NAMES,
  PACKAGE_ORIGINAL_PRICES_VND,
  PAID_TIERS,
  type PaidTier,
} from "@/lib/package-tiers";
import type { PriceQuotes } from "@/lib/pricing";
import type { CheckoutWedding } from "./CheckoutFlow";
import { PriceBreakdown } from "./PriceBreakdown";

interface PackagePickerProps {
  wedding: CheckoutWedding;
  quotes: PriceQuotes;
  /** Throws an Error whose message can be shown to the user. */
  onChoose: (tier: PaidTier) => Promise<void>;
}

export function PackagePicker({ wedding, quotes, onChoose }: PackagePickerProps) {
  const isAvailable = (tier: PaidTier) =>
    canPublishTheme(tier, wedding.themeTier) && !includesPackage(wedding.packageTier, tier);

  const [selected, setSelected] = React.useState<PaidTier>(
    PAID_TIERS.find(isAvailable) ?? "COUTURE",
  );
  const [error, setError] = React.useState<string | null>(null);
  const [isCreating, setIsCreating] = React.useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setIsCreating(true);
    setError(null);
    try {
      await onChoose(selected);
    } catch (caught) {
      setError(toErrorNotice(caught).text);
      setIsCreating(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {wedding.themeTier === "COUTURE" && (
        <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900">
          Mẫu {wedding.themeName} thuộc bộ sưu tập Couture nên cần gói Couture để xuất bản. Muốn dùng
          gói Signature, hãy đổi sang mẫu khác trong phần chỉnh sửa.
        </p>
      )}

      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-3 text-lg font-medium">Chọn gói</legend>
        {PAID_TIERS.map((tier) => (
          <label
            key={tier}
            className={cn(
              "flex flex-col gap-4 rounded-2xl border bg-white p-6 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-stone-900",
              selected === tier ? "border-stone-900 ring-1 ring-stone-900" : "border-stone-200",
              isAvailable(tier) ? "cursor-pointer" : "opacity-55",
            )}
          >
            <span className="flex items-start justify-between gap-3">
              <span>
                <span className="block font-medium">{PACKAGE_NAMES[tier]}</span>
                <span className="block text-sm text-stone-500 tabular-nums line-through">
                  {formatVnd(PACKAGE_ORIGINAL_PRICES_VND[tier])}
                </span>
                <span className="block text-3xl font-light tabular-nums">
                  {formatVnd(quotes[tier].price)}
                </span>
              </span>
              <input
                type="radio"
                name="package"
                value={tier}
                checked={selected === tier}
                disabled={!isAvailable(tier)}
                onChange={() => setSelected(tier)}
                className="mt-1 h-5 w-5 accent-stone-900"
              />
            </span>
            <span className="space-y-2 text-sm text-stone-600">
              {PACKAGE_FEATURES[tier].map((feature) => (
                <span key={feature} className="flex gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-stone-400" /> {feature}
                </span>
              ))}
            </span>
            {includesPackage(wedding.packageTier, tier) ? (
              <span className="mt-auto text-sm font-medium">Gói bạn đang dùng</span>
            ) : (
              <PriceBreakdown quote={quotes[tier]} className="mt-auto" />
            )}
          </label>
        ))}
      </fieldset>

      <FieldError>{error}</FieldError>
      <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={isCreating}>
        {isCreating
          ? "Đang tạo đơn..."
          : `Thanh toán gói ${PACKAGE_NAMES[selected]}, ${formatVnd(quotes[selected].amount)}`}
      </Button>
      <LegalConsent action="Thanh toán" />
    </form>
  );
}
