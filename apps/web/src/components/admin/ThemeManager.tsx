"use client";

import * as React from "react";
import { Button, Card, cn } from "@happywed/ui";
import { SelectField } from "@/components/builder/fields";
import { NoticeToast, toErrorNotice, useNotice, type Notify } from "@/components/shared/notice";
import type { AdminTheme } from "@/lib/admin-data";
import { requestApi } from "@/lib/api-client";
import {
  THEME_ELEMENTS,
  THEME_NGU_HANH,
  THEME_STYLE_TAGS,
  THEME_TAG_LABELS,
  THEME_TIERS,
} from "@/lib/theme-tags";

type TagField = "elements" | "nguHanh" | "styleTags";
type ThemeSettings = Pick<AdminTheme, TagField | "tier" | "isActive">;

const TAG_GROUPS: Array<{ field: TagField; label: string; tags: readonly string[] }> = [
  { field: "elements", label: "Nguyên tố (Cung)", tags: THEME_ELEMENTS },
  { field: "nguHanh", label: "Ngũ hành (Mệnh)", tags: THEME_NGU_HANH },
  { field: "styleTags", label: "Phong cách", tags: THEME_STYLE_TAGS },
];

function pickSettings({ tier, isActive, elements, nguHanh, styleTags }: ThemeSettings): ThemeSettings {
  return { tier, isActive, elements, nguHanh, styleTags };
}

/** Tag order carries no meaning. */
function isSame(a: ThemeSettings, b: ThemeSettings): boolean {
  const toKey = (item: ThemeSettings) =>
    JSON.stringify([
      item.tier,
      item.isActive,
      ...TAG_GROUPS.map(({ field }) => [...item[field]].sort()),
    ]);
  return toKey(a) === toKey(b);
}

function ThemeEditor({ theme, notify }: { theme: AdminTheme; notify: Notify }) {
  const [saved, setSaved] = React.useState(() => pickSettings(theme));
  const [draft, setDraft] = React.useState(saved);
  const [isSaving, setIsSaving] = React.useState(false);

  function toggleTag(field: TagField, tag: string) {
    setDraft((prev) => ({
      ...prev,
      [field]: prev[field].includes(tag)
        ? prev[field].filter((item) => item !== tag)
        : [...prev[field], tag],
    }));
  }

  async function save() {
    setIsSaving(true);
    try {
      const updated = await requestApi<ThemeSettings>(`/api/v1/admin/themes/${theme.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
      });
      setSaved(pickSettings(updated));
      setDraft(pickSettings(updated));
      notify({ text: `Đã lưu ${theme.name}.` });
    } catch (error) {
      notify(toErrorNotice(error));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Card className="grid gap-5 p-5 md:grid-cols-[12rem_1fr]">
      <img
        src={theme.previewImage}
        alt=""
        className={cn(
          "aspect-[1200/630] w-full rounded-xl bg-stone-100 object-cover",
          !draft.isActive && "opacity-40 grayscale",
        )}
      />
      <div className="min-w-0 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-medium">{theme.name}</h2>
            <p className="text-xs text-stone-500">
              {theme.code}, {theme.weddingCount} thiệp đang dùng
            </p>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={draft.isActive}
              onChange={(event) =>
                setDraft((prev) => ({ ...prev, isActive: event.target.checked }))
              }
              className="h-5 w-5 accent-stone-900"
            />
            Hiện trong kho mẫu
          </label>
        </div>

        <div className="max-w-60">
          <SelectField
            label="Hạng mẫu"
            value={draft.tier}
            onChange={(event) => setDraft((prev) => ({ ...prev, tier: event.target.value }))}
          >
            {THEME_TIERS.map((tier) => (
              <option key={tier}>{tier}</option>
            ))}
          </SelectField>
        </div>

        {TAG_GROUPS.map(({ field, label, tags }) => (
          <fieldset key={field}>
            <legend className="mb-1.5 text-xs text-stone-600">{label}</legend>
            <div className="flex flex-wrap gap-1.5">
              {tags.map((tag) => {
                const isOn = draft[field].includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    aria-pressed={isOn}
                    onClick={() => toggleTag(field, tag)}
                    className={cn(
                      "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                      isOn
                        ? "border-stone-900 bg-stone-900 text-white"
                        : "border-stone-300 text-stone-600 hover:border-stone-500",
                    )}
                  >
                    {THEME_TAG_LABELS[tag] ?? tag}
                  </button>
                );
              })}
            </div>
          </fieldset>
        ))}

        <Button
          size="sm"
          disabled={isSaving || isSame(draft, saved)}
          onClick={() => void save()}
        >
          {isSaving ? "Đang lưu..." : "Lưu thay đổi"}
        </Button>
      </div>
    </Card>
  );
}

export function ThemeManager({ initialThemes }: { initialThemes: AdminTheme[] }) {
  const [notice, notify] = useNotice();
  return (
    <div className="space-y-4">
      {initialThemes.map((theme) => (
        <ThemeEditor key={theme.id} theme={theme} notify={notify} />
      ))}
      <NoticeToast notice={notice} />
    </div>
  );
}
