"use client";

import * as React from "react";
import type { CoupleSynergyResult, ScoredThemeRecommendation, ThemeMatchCandidate } from "@happywed/astrology";
import { Button } from "@happywed/ui";
import { QuickPreview } from "@/components/marketing/QuickPreview";
import { ShowMoreButton } from "@/components/marketing/ShowMoreButton";
import { ThemeCard } from "@/components/marketing/ThemeCard";
import type { CatalogTheme } from "@/lib/catalog";
import { useShowMore } from "@/lib/use-show-more";
import { SynergyCard } from "./SynergyCard";
import { ZodiacWheel } from "./ZodiacWheel";

const PAGE_SIZE = 24;

interface Match {
  synergy: CoupleSynergyResult;
  recommendedThemes: Array<ScoredThemeRecommendation<ThemeMatchCandidate & CatalogTheme>>;
}

function DateField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const id = React.useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm text-stone-700">
        {label}
      </label>
      <input
        id={id}
        type="date"
        required
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-12 w-full rounded-xl border border-stone-300 bg-white px-3.5 text-base outline-none focus:border-stone-900"
      />
    </div>
  );
}

/** Two birth dates in, themes that suit the couple out. */
export function CoupleMatcher({
  limit,
  title,
  children,
}: {
  limit?: number;
  title: React.ReactNode;
  /** The introduction under the title. */
  children: React.ReactNode;
}) {
  const [groomDob, setGroomDob] = React.useState("");
  const [brideDob, setBrideDob] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);
  const [match, setMatch] = React.useState<Match | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [preview, setPreview] = React.useState<CatalogTheme | null>(null);

  const { shown, remaining, showMore } = useShowMore(match?.recommendedThemes ?? [], limit ?? PAGE_SIZE);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/v1/astrology/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ groomDob, brideDob }),
      });
      const json = (await response.json()) as { data?: Match; error?: { message: string } };
      if (response.ok && json.data) setMatch(json.data);
      else setError(json.error?.message ?? "Chưa xem được ngày sinh này. Bạn kiểm tra lại giúp nhé.");
    } catch {
      setError("Mất kết nối. Bạn thử lại nhé.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <>
      <div className="grid items-center gap-10 lg:grid-cols-[1.4fr_1fr]">
        <div>
          {title}
          <p className="mt-4 mb-8 max-w-xl leading-relaxed text-stone-600">{children}</p>
          <form
            onSubmit={handleSubmit}
            className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
          >
            <DateField label="Ngày sinh chú rể (dương lịch)" value={groomDob} onChange={setGroomDob} />
            <DateField label="Ngày sinh cô dâu (dương lịch)" value={brideDob} onChange={setBrideDob} />
            <Button type="submit" size="lg" disabled={isLoading}>
              {isLoading ? "Đang xem..." : "Xem mẫu hợp"}
            </Button>
          </form>
          {error && (
            <p role="alert" className="mt-3 text-sm text-red-700">
              {error}
            </p>
          )}
        </div>
        <ZodiacWheel className="mx-auto hidden w-80 lg:block" />
      </div>

      {match && (
        <div className="mt-10 space-y-10">
          <SynergyCard synergy={match.synergy} />
          <ul className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 sm:gap-x-7 lg:grid-cols-4">
            {shown.map(({ theme, matchScore, matchReasons }) => (
              <li key={theme.code}>
                <ThemeCard
                  theme={theme}
                  onPreview={() => setPreview(theme)}
                  note={matchReasons.join(". ") || undefined}
                >
                  <span className="tabular-nums">Hợp {matchScore}/100</span>
                </ThemeCard>
              </li>
            ))}
          </ul>
          {limit === undefined && <ShowMoreButton remaining={remaining} onClick={showMore} />}
        </div>
      )}
      {preview && match && (
        <QuickPreview
          theme={preview}
          themes={match.recommendedThemes.slice(0, limit).map(({ theme }) => theme)}
          onThemeChange={setPreview}
          onClose={() => setPreview(null)}
        />
      )}
    </>
  );
}
