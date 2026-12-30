"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, Sparkles } from "lucide-react";
import type {
  CoupleSynergyResult,
  ScoredThemeRecommendation,
  ThemeMatchCandidate,
} from "@happywed/astrology";
import { Badge, Button, Card, cn } from "@happywed/ui";
import { SynergyCard } from "@/components/astrology/SynergyCard";
import { ShowMoreButton } from "@/components/marketing/ShowMoreButton";
import { SITE_HOST } from "@/lib/brand";
import type { CatalogTheme } from "@/lib/catalog";
import { getThemeTierLabel } from "@/lib/package-tiers";
import { coupleDraft } from "@/lib/couple-draft";
import { getChoicesFor } from "@/lib/design-choices";
import { designDraft, saveDesignDraft } from "@/lib/design-draft";
import { getShortThemeName } from "@/lib/theme-copy";
import { slugifyVietnamese } from "@/lib/sanitize";
import { isUsableSlug, suggestWeddingSlug } from "@/lib/slug";
import { useShowMore } from "@/lib/use-show-more";
import { isValidBirthDate } from "@/lib/validation";

interface CoupleForm {
  groomName: string;
  groomDob: string;
  brideName: string;
  brideDob: string;
  /** Null until the user edits the link: the suggestion then follows the names. */
  customSlug: string | null;
}

type Recommendation = ScoredThemeRecommendation<ThemeMatchCandidate & CatalogTheme>;

interface Analysis {
  synergy: CoupleSynergyResult;
  recommendedThemes: Recommendation[];
}

interface ApiResult<T> {
  success: boolean;
  data?: T;
  error?: { code: string; message: string };
}

type FieldErrors = Partial<Record<"groomName" | "groomDob" | "brideName" | "brideDob" | "slug", string>>;
type Step = 1 | 2 | 3;

const THEMES_PER_PAGE = 12;
const STEP_LABELS = ["Cặp đôi", "Chọn mẫu", "Tạo thiệp"];

const EMPTY_FORM: CoupleForm = {
  groomName: "",
  groomDob: "",
  brideName: "",
  brideDob: "",
  customSlug: null,
};

async function postJson<T>(url: string, body: unknown): Promise<ApiResult<T>> {
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    return (await response.json()) as ApiResult<T>;
  } catch {
    return {
      success: false,
      error: { code: "NETWORK", message: "Mất kết nối. Bạn thử lại nhé." },
    };
  }
}

function validateCouple(form: CoupleForm): FieldErrors {
  const errors: FieldErrors = {};
  if (!form.groomName.trim()) errors.groomName = "Bạn chưa điền tên chú rể";
  if (!form.brideName.trim()) errors.brideName = "Bạn chưa điền tên cô dâu";
  if (!isValidBirthDate(form.groomDob)) errors.groomDob = "Ngày sinh không hợp lệ";
  if (!isValidBirthDate(form.brideDob)) errors.brideDob = "Ngày sinh không hợp lệ";
  if (form.customSlug && !isUsableSlug(slugifyVietnamese(form.customSlug))) {
    errors.slug = "Link cần ít nhất 3 chữ cái hoặc số, bạn chọn tên khác nhé";
  }
  return errors;
}

function formatDate(isoDate: string): string {
  return isoDate.split("-").reverse().join("/");
}

function Field({
  label,
  error,
  hint,
  ...inputProps
}: React.ComponentProps<"input"> & { label: string; error?: string; hint?: string }) {
  const id = React.useId();
  const note = error ?? hint;
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-stone-700">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={note ? `${id}-note` : undefined}
        className={cn(
          "h-11 w-full rounded-xl border bg-white px-3 text-base outline-none focus:border-stone-900 sm:text-sm",
          error ? "border-red-600" : "border-stone-300",
        )}
        {...inputProps}
      />
      {note && (
        <p
          id={`${id}-note`}
          className={cn("mt-1 text-xs break-words", error ? "text-red-700" : "text-stone-500")}
        >
          {note}
        </p>
      )}
    </div>
  );
}

function ThemeOption({
  item,
  selected,
  onSelect,
}: {
  item: Recommendation;
  selected: boolean;
  onSelect: () => void;
}) {
  const { theme } = item;
  return (
    <label
      className={cn(
        "relative flex cursor-pointer flex-col overflow-hidden rounded-2xl border bg-white transition-shadow has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-stone-900",
        selected ? "border-stone-900 shadow-md ring-1 ring-stone-900" : "border-stone-200",
      )}
    >
      <input
        type="radio"
        name="theme"
        value={theme.id}
        checked={selected}
        onChange={onSelect}
        className="sr-only"
      />
      <img
        src={theme.previewImage}
        alt=""
        loading="lazy"
        className="aspect-[1200/630] w-full bg-stone-100 object-cover"
      />
      {selected && (
        <span className="absolute top-3 right-3 flex h-7 w-7 items-center justify-center rounded-full bg-stone-900 text-white ring-2 ring-white">
          <Check className="h-4 w-4" />
        </span>
      )}
      <span className="flex flex-1 flex-col gap-2 p-4">
        <span className="flex items-start justify-between gap-3">
          <span className="text-lg leading-snug font-medium [font-family:var(--font-display-serif)]">
            {getShortThemeName(theme.name)}
          </span>
          <span className="shrink-0 text-sm font-semibold tabular-nums">{item.matchScore}/100</span>
        </span>
        {item.badgeLabel && (
          <Badge variant="accent" className="w-fit">
            {item.badgeLabel}
          </Badge>
        )}
        <span className="text-sm text-stone-600">
          {item.matchReasons.join(". ") || theme.blurb}
        </span>
        <Badge
          variant={theme.tier === "COUTURE" ? "default" : "outline"}
          className="mt-auto w-fit"
        >
          {getThemeTierLabel(theme.tier)}
        </Badge>
      </span>
    </label>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5 border-b border-stone-100 py-3 last:border-0 sm:flex-row sm:justify-between sm:gap-6">
      <dt className="text-sm text-stone-500">{label}</dt>
      <dd className="text-sm font-medium break-words sm:text-right">{value}</dd>
    </div>
  );
}

/** `preferredThemeCode` comes from "Dùng mẫu này" in the catalog and is chosen in advance. */
export function NewWeddingWizard({ preferredThemeCode }: { preferredThemeCode?: string }) {
  const router = useRouter();
  const headingRef = React.useRef<HTMLHeadingElement>(null);
  const [step, setStep] = React.useState<Step>(1);
  const [form, setForm] = React.useState<CoupleForm>(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = React.useState<FieldErrors>({});
  const [analysis, setAnalysis] = React.useState<Analysis | null>(null);
  const [themeId, setThemeId] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const suggestedSlug = suggestWeddingSlug(form.groomName, form.brideName);
  const customSlug = form.customSlug ? slugifyVietnamese(form.customSlug) : "";
  const selected = analysis?.recommendedThemes.find((item) => item.theme.id === themeId);
  const { shown, remaining, showMore } = useShowMore(analysis?.recommendedThemes ?? [], THEMES_PER_PAGE);
  const design = getChoicesFor(designDraft.useValue(), selected?.theme.code);
  // The theme picked in the catalog may rank far down; it still has to be on the page
  const options = selected && !shown.includes(selected) ? [selected, ...shown] : shown;

  React.useEffect(() => {
    // Only the browser has the draft, so it cannot be the initial state
    const draft = coupleDraft.read();
    setForm((prev) => ({ ...prev, ...draft }));
  }, []);

  function updateForm(patch: Partial<CoupleForm>) {
    setForm((prev) => ({ ...prev, ...patch }));
  }

  function goToStep(next: Step) {
    setError(null);
    setStep(next);
    window.scrollTo({ top: 0 });
    // Move focus with the step so keyboard and screen-reader users land on the new content
    requestAnimationFrame(() => headingRef.current?.focus());
  }

  async function handleAnalyze(event: React.FormEvent) {
    event.preventDefault();
    const errors = validateCouple(form);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setBusy(true);
    setError(null);
    const result = await postJson<Analysis>("/api/v1/astrology/analyze", {
      groomDob: form.groomDob,
      brideDob: form.brideDob,
    });
    setBusy(false);

    if (!result.success || !result.data) {
      setError(result.error?.message ?? "Chưa xem được ngày sinh này. Bạn kiểm tra lại giúp nhé.");
      return;
    }
    const { recommendedThemes } = result.data;
    setAnalysis(result.data);
    // Keep an earlier choice when the couple only went back to fix a detail
    if (!recommendedThemes.some((item) => item.theme.id === themeId)) {
      const preferred = recommendedThemes.find((item) => item.theme.code === preferredThemeCode);
      setThemeId((preferred ?? recommendedThemes[0])?.theme.id ?? null);
    }
    goToStep(2);
  }

  async function handleCreate() {
    if (!selected) return;
    setBusy(true);
    setError(null);
    const result = await postJson<{ id: string }>("/api/v1/weddings", {
      themeId: selected.theme.id,
      groomName: form.groomName.trim(),
      brideName: form.brideName.trim(),
      groomDob: form.groomDob,
      brideDob: form.brideDob,
      slug: customSlug || undefined,
      design: design ?? undefined,
    });

    if (result.success && result.data) {
      if (design) saveDesignDraft(selected.theme.code, {});
      // Stay busy until the builder replaces this page, so the button cannot create a second one
      router.push(`/builder/${result.data.id}`);
      return;
    }

    setBusy(false);
    const message = result.error?.message ?? "Chưa tạo được thiệp. Bạn thử lại nhé.";
    if (result.error?.code === "CONFLICT") {
      goToStep(1);
      setFieldErrors({ slug: message });
    } else {
      setError(message);
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
      <ol className="mb-8 grid grid-cols-3 gap-2 sm:gap-4">
        {STEP_LABELS.map((label, index) => {
          const isReached = index + 1 <= step;
          return (
            <li
              key={label}
              aria-current={index + 1 === step ? "step" : undefined}
              className={cn(
                "border-t-2 pt-2 text-xs sm:text-sm",
                isReached ? "border-stone-900 text-stone-900" : "border-stone-200 text-stone-500",
              )}
            >
              {index + 1}. {label}
            </li>
          );
        })}
      </ol>

      <h1
        ref={headingRef}
        tabIndex={-1}
        className="text-3xl font-light outline-none sm:text-4xl [font-family:var(--font-display-serif)]"
      >
        {step === 1 && "Hai bạn là ai?"}
        {step === 2 && "Chọn mẫu thiệp của hai bạn"}
        {step === 3 && "Xem lại lần cuối"}
      </h1>

      {error && (
        <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {step === 1 && (
        <form onSubmit={handleAnalyze} noValidate className="mt-6 space-y-6">
          <Card className="grid gap-5 p-5 sm:grid-cols-2 sm:p-6">
            <Field
              label="Tên Chú rể"
              value={form.groomName}
              onChange={(e) => updateForm({ groomName: e.target.value })}
              maxLength={100}
              placeholder="Tuấn Kiệt"
              error={fieldErrors.groomName}
            />
            <Field
              label="Ngày sinh Chú rể (Dương lịch)"
              type="date"
              value={form.groomDob}
              onChange={(e) => updateForm({ groomDob: e.target.value })}
              error={fieldErrors.groomDob}
            />
            <Field
              label="Tên Cô dâu"
              value={form.brideName}
              onChange={(e) => updateForm({ brideName: e.target.value })}
              maxLength={100}
              placeholder="Minh Anh"
              error={fieldErrors.brideName}
            />
            <Field
              label="Ngày sinh Cô dâu (Dương lịch)"
              type="date"
              value={form.brideDob}
              onChange={(e) => updateForm({ brideDob: e.target.value })}
              error={fieldErrors.brideDob}
            />
            <div className="sm:col-span-2">
              <Field
                label="Link thiệp (không bắt buộc)"
                value={form.customSlug ?? suggestedSlug}
                onChange={(e) => updateForm({ customSlug: e.target.value })}
                onBlur={() => updateForm({ customSlug: customSlug || null })}
                maxLength={64}
                autoCapitalize="none"
                spellCheck={false}
                placeholder="tuan-kiet-minh-anh"
                error={fieldErrors.slug}
                hint={
                  customSlug
                    ? `Thiệp sẽ có địa chỉ ${SITE_HOST}/${customSlug}`
                    : "Tự đặt theo tên hai bạn. Nếu đã có người dùng thì thêm vài ký tự ở cuối."
                }
              />
            </div>
          </Card>
          <div className="flex justify-end">
            <Button type="submit" size="lg" disabled={busy} className="w-full sm:w-auto">
              <Sparkles className="h-4 w-4" />
              {busy ? "Đang xem..." : "Xem mẫu hợp hai bạn"}
            </Button>
          </div>
        </form>
      )}

      {step === 2 && analysis && (
        <div className="mt-6 space-y-8">
          <SynergyCard synergy={analysis.synergy} />
          <fieldset>
            <legend className="mb-3 text-sm text-stone-600">
              Xếp từ hợp cung mệnh nhất trở xuống. Thích mẫu nào cứ chọn mẫu đó.
            </legend>
            <div className="grid gap-4 sm:grid-cols-2">
              {options.map((item) => (
                <ThemeOption
                  key={item.theme.id}
                  item={item}
                  selected={item.theme.id === themeId}
                  onSelect={() => setThemeId(item.theme.id)}
                />
              ))}
            </div>
            <ShowMoreButton remaining={remaining} onClick={showMore} />
          </fieldset>
          <div className="sticky bottom-0 -mx-4 flex justify-between gap-3 border-t border-stone-200 bg-[#FAF8F5]/95 px-4 py-4 backdrop-blur-md sm:mx-0 sm:px-0">
            <Button variant="ghost" onClick={() => goToStep(1)}>
              <ArrowLeft className="h-4 w-4" /> Quay lại
            </Button>
            <Button onClick={() => goToStep(3)} disabled={!selected}>
              Tiếp tục <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {step === 3 && selected && (
        <div className="mt-6 space-y-6">
          <Card className="overflow-hidden sm:grid sm:grid-cols-2">
            <img
              src={selected.theme.previewImage}
              alt={`Mẫu ${selected.theme.name}`}
              className="aspect-[1200/630] h-full w-full bg-stone-100 object-cover"
            />
            <dl className="px-5 py-3 sm:px-6">
              <SummaryRow label="Chú rể" value={`${form.groomName}, ${formatDate(form.groomDob)}`} />
              <SummaryRow label="Cô dâu" value={`${form.brideName}, ${formatDate(form.brideDob)}`} />
              <SummaryRow label="Mẫu thiệp" value={getShortThemeName(selected.theme.name)} />
              {design && <SummaryRow label="Màu, chữ, kiểu mở" value="Giữ bản hai bạn vừa phối" />}
              <SummaryRow label="Độ hợp" value={`${selected.matchScore}/100`} />
              <SummaryRow
                label="Link thiệp"
                value={customSlug ? `/${customSlug}` : `/${suggestedSlug} (dự kiến)`}
              />
            </dl>
          </Card>
          <p className="text-sm text-stone-600">
            Đây là bản nháp miễn phí. Tên, ngày giờ, ảnh và mẫu đều sửa lại được sau.
          </p>
          <div className="flex justify-between gap-3">
            <Button variant="ghost" onClick={() => goToStep(2)} disabled={busy}>
              <ArrowLeft className="h-4 w-4" /> Quay lại
            </Button>
            <Button onClick={handleCreate} disabled={busy}>
              {busy ? "Đang tạo thiệp..." : "Tạo thiệp ngay"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
