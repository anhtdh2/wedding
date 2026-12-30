"use client";

import * as React from "react";
import { coupleDraft, formatCouple, MAX_DRAFT_NAME_LENGTH, SAMPLE_COUPLE } from "@/lib/couple-draft";

function NameInput({ label, ...props }: React.ComponentProps<"input"> & { label: string }) {
  return (
    <label className="flex min-w-0 flex-1 flex-col px-5 py-2">
      <span className="text-xs text-stone-500">{label}</span>
      <input
        autoComplete="off"
        maxLength={MAX_DRAFT_NAME_LENGTH}
        className="w-full bg-transparent text-xl leading-snug text-stone-900 outline-none placeholder:text-stone-400 [font-family:var(--font-display-serif)] sm:text-2xl"
        {...props}
      />
    </label>
  );
}

/** Two names, and every sample on the site wears them. */
export function CoupleNameBar() {
  const draft = coupleDraft.useValue();
  const couple = formatCouple(draft);
  return (
    <div>
      <div className="flex max-w-2xl items-center rounded-full border border-stone-300 bg-white shadow-[0_14px_34px_-24px_rgb(70_45_25/0.6)] focus-within:border-[#A3192B]">
        <NameInput
          label="Chú rể"
          placeholder={SAMPLE_COUPLE.groomName}
          value={draft.groomName}
          onChange={(event) => coupleDraft.write({ ...draft, groomName: event.target.value })}
        />
        <span
          aria-hidden="true"
          className="text-3xl leading-none text-[#A3192B] italic [font-family:var(--font-display-serif)]"
        >
          &amp;
        </span>
        <NameInput
          label="Cô dâu"
          placeholder={SAMPLE_COUPLE.brideName}
          value={draft.brideName}
          onChange={(event) => coupleDraft.write({ ...draft, brideName: event.target.value })}
        />
      </div>
      <p aria-live="polite" className="mt-2.5 min-h-5 px-5 text-sm break-words text-stone-600">
        {couple
          ? `Đang thử mẫu với tên ${couple}`
          : "Điền tên một lần, mẫu nào mở ra cũng ghi tên hai bạn."}
      </p>
    </div>
  );
}
