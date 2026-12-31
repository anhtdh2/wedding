"use client";

import * as React from "react";
import type { CoupleSynergyResult, ScoredThemeRecommendation, ThemeMatchCandidate } from "@happywed/astrology";
import { Button } from "@happywed/ui";
import { QuickPreview } from "@/components/marketing/QuickPreview";
import { DatePicker } from "@/components/shared/DatePicker";
import { Pagination } from "@/components/shared/Pagination";
import { ThemeCard } from "@/components/marketing/ThemeCard";
import type { CatalogTheme } from "@/lib/catalog";
import { coupleDraft } from "@/lib/couple-draft";
import { getPage } from "@/lib/pages";
import { CoupleStory } from "./CoupleStory";
import { ZodiacWheel } from "./ZodiacWheel";

const PAGE_SIZE = 12;

interface Match {
  synergy: CoupleSynergyResult;
  recommendedThemes: Array<ScoredThemeRecommendation<ThemeMatchCandidate & CatalogTheme>>;
}

function BirthDateField({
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
      <label htmlFor={id} className="mb-2 block font-medium">
        {label}
      </label>
      <DatePicker id={id} isBirthDate value={value} onChange={onChange} />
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

  const [wantedPage, setWantedPage] = React.useState(1);
  const listRef = React.useRef<HTMLHeadingElement>(null);
  const resultRef = React.useRef<HTMLDivElement>(null);
  const names = coupleDraft.useValue();
  const groomName = names.groomName.trim() || "Chú rể";
  const brideName = names.brideName.trim() || "Cô dâu";

  React.useEffect(() => {
    if (match) resultRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  }, [match]);

  const { shown, page, pageCount } = getPage(match?.recommendedThemes ?? [], limit ?? PAGE_SIZE, wantedPage);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!groomDob || !brideDob) return setError("Bạn điền đủ hai ngày sinh giúp nhé, ví dụ 05/08/1996.");
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/v1/astrology/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ groomDob, brideDob }),
      });
      const json = (await response.json()) as { data?: Match; error?: { message: string } };
      if (response.ok && json.data) {
        setMatch(json.data);
        setWantedPage(1);
      } else setError(json.error?.message ?? "Chưa xem được ngày sinh này. Bạn kiểm tra lại giúp nhé.");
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
          <p className="mt-5 mb-9 max-w-xl text-lg leading-relaxed text-ink-3">{children}</p>
          <form onSubmit={handleSubmit} noValidate className="max-w-xl">
            <div className="grid gap-5 sm:grid-cols-2">
              <BirthDateField label={`Ngày sinh ${names.groomName.trim() || "chú rể"}`} value={groomDob} onChange={setGroomDob} />
              <BirthDateField label={`Ngày sinh ${names.brideName.trim() || "cô dâu"}`} value={brideDob} onChange={setBrideDob} />
            </div>
            <Button type="submit" size="lg" variant="brand" disabled={isLoading} className="mt-6 max-sm:w-full">
              {isLoading ? "Đang ghép chuyện..." : "Đọc chuyện của hai bạn"}
            </Button>
          </form>
          {error && (
            <p role="alert" className="mt-4 text-red-700">
              {error}
            </p>
          )}
        </div>
        <ZodiacWheel className="mx-auto w-72 max-lg:order-first sm:w-80 lg:w-full lg:max-w-md" />
      </div>

      {match && (
        <div ref={resultRef} className="mt-14 scroll-mt-20 sm:mt-20">
          <CoupleStory synergy={match.synergy} groomName={groomName} brideName={brideName} />
          <h3 ref={listRef} className="headline mt-16 scroll-mt-24 mb-2 text-3xl sm:text-4xl">Mẫu thiệp hợp với chuyện này</h3>
          <p className="mb-8 text-ink-3">Xếp từ hợp cung mệnh nhất trở xuống. Thích mẫu nào cứ chọn mẫu đó.</p>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4">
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
          {limit === undefined && (
            <Pagination
              page={page}
              pageCount={pageCount}
              onChange={(next) => {
                setWantedPage(next);
                listRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
              }}
            />
          )}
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
