"use client";

import * as React from "react";
import type { CeremonyMode } from "@happywed/themes";
import { Button } from "@happywed/ui";
import { BRAND_NAME, SITE_HOST } from "@/lib/brand";
import { slugifyVietnamese } from "@/lib/sanitize";
import { isUsableSlug, MIN_SLUG_LENGTH } from "@/lib/slug";
import { ChoiceTile, FieldError, PanelHeading, TextField } from "../fields";
import type { ContentPanelProps, UpdateSettings, WeddingSettings } from "../types";

const CEREMONY_MODES: Array<{ value: CeremonyMode; label: string; description: string }> = [
  { value: "COMBINED", label: "Thiệp chung", description: "Hiển thị cả hai lễ" },
  { value: "GROOM_ONLY", label: "Nhà Trai", description: "Chỉ lễ của Nhà Trai" },
  { value: "BRIDE_ONLY", label: "Nhà Gái", description: "Chỉ lễ của Nhà Gái" },
];

/**
 * Saved with its own button rather than auto-saved: half-typed links would break the one already
 * shared with guests.
 */
function SlugForm({ slug, onSave }: { slug: string; onSave: (slug: string) => Promise<void> }) {
  const [draft, setDraft] = React.useState(slug);
  const [state, setState] = React.useState<"idle" | "saving" | "saved">("idle");
  const [error, setError] = React.useState<string | null>(null);

  const nextSlug = slugifyVietnamese(draft);
  const isUnchanged = nextSlug === slug;

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!isUsableSlug(nextSlug)) {
      setError(`Đường dẫn cần từ ${MIN_SLUG_LENGTH} ký tự và không trùng tên trang của ${BRAND_NAME}.`);
      return;
    }
    setState("saving");
    setError(null);
    try {
      await onSave(nextSlug);
      setDraft(nextSlug);
      setState("saved");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Không thể đổi đường dẫn.");
      setState("idle");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <PanelHeading>Đường dẫn thiệp</PanelHeading>
      <TextField
        label={`Phần sau ${SITE_HOST}/`}
        value={draft}
        maxLength={64}
        autoCapitalize="none"
        spellCheck={false}
        aria-invalid={Boolean(error)}
        hint={
          isUnchanged
            ? "Đổi đường dẫn thì link cũ sẽ không mở được nữa."
            : `Sẽ đổi thành ${SITE_HOST}/${nextSlug}`
        }
        onChange={(event) => {
          setDraft(event.target.value);
          setState("idle");
          setError(null);
        }}
      />
      <FieldError>{error}</FieldError>
      <div className="flex items-center gap-3">
        <Button
          type="submit"
          size="sm"
          variant="outline"
          disabled={isUnchanged || state === "saving"}
        >
          {state === "saving" ? "Đang đổi..." : "Đổi đường dẫn"}
        </Button>
        {state === "saved" && (
          <span role="status" className="text-xs text-emerald-800">
            Đã đổi đường dẫn
          </span>
        )}
      </div>
    </form>
  );
}

interface SettingsPanelProps extends ContentPanelProps {
  settings: WeddingSettings;
  onSettingsChange: UpdateSettings;
  /** Null in demo mode, which has no link of its own. */
  slug: string | null;
  onSaveSlug: (slug: string) => Promise<void>;
}

export function SettingsPanel({
  content,
  onChange,
  settings,
  onSettingsChange,
  slug,
  onSaveSlug,
}: SettingsPanelProps) {
  return (
    <div className="space-y-6">
      {slug !== null && <SlugForm slug={slug} onSave={onSaveSlug} />}

      <div className="space-y-2">
        <PanelHeading>Chế độ lễ</PanelHeading>
        <div className="grid gap-2">
          {CEREMONY_MODES.map((mode) => (
            <ChoiceTile
              key={mode.value}
              selected={content.ceremonyMode === mode.value}
              onClick={() => onChange((prev) => ({ ...prev, ceremonyMode: mode.value }))}
            >
              {mode.label}
              <span className="block text-xs text-stone-500">{mode.description}</span>
            </ChoiceTile>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <PanelHeading>Lời chúc</PanelHeading>
        <label className="flex cursor-pointer items-start justify-between gap-3 rounded-xl border border-stone-200 px-3 py-2 text-sm">
          <span>
            Duyệt trước khi hiển thị
            <span className="block text-xs text-stone-500">
              Lời chúc mới chỉ hiện trên thiệp sau khi bạn duyệt.
            </span>
          </span>
          <input
            type="checkbox"
            checked={settings.moderateWishes}
            onChange={(event) => onSettingsChange({ moderateWishes: event.target.checked })}
            className="mt-1 h-4 w-4 accent-stone-900"
          />
        </label>
      </div>
    </div>
  );
}
