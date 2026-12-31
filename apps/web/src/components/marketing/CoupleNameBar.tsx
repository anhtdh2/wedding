"use client";

import * as React from "react";
import { coupleDraft, formatCouple, MAX_DRAFT_NAME_LENGTH, SAMPLE_COUPLE } from "@/lib/couple-draft";

function NameInput({ label, ...props }: React.ComponentProps<"input"> & { label: string }) {
  return (
    <label className="flex min-w-0 flex-1 flex-col px-5 py-2">
      <span className="text-xs text-ink-3">{label}</span>
      <input
        autoComplete="off"
        maxLength={MAX_DRAFT_NAME_LENGTH}
        className="w-full bg-transparent text-lg font-medium tracking-[-0.01em] text-ink outline-none placeholder:font-normal placeholder:text-ink-4"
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
    <div className="mx-auto max-w-xl">
      <div className="flex items-center rounded-full bg-white shadow-lift ring-1 ring-ink/8 transition-shadow focus-within:ring-2 focus-within:ring-brand">
        <NameInput
          label="Chú rể"
          placeholder={SAMPLE_COUPLE.groomName}
          value={draft.groomName}
          onChange={(event) => coupleDraft.write({ ...draft, groomName: event.target.value })}
        />
        <span aria-hidden="true" className="h-8 w-px shrink-0 bg-line" />
        <NameInput
          label="Cô dâu"
          placeholder={SAMPLE_COUPLE.brideName}
          value={draft.brideName}
          onChange={(event) => coupleDraft.write({ ...draft, brideName: event.target.value })}
        />
      </div>
      <p aria-live="polite" className="mt-3 min-h-5 px-5 text-sm break-words text-ink-3">
        {couple
          ? `Đang thử mẫu với tên ${couple}`
          : "Điền tên một lần, mẫu nào mở ra cũng ghi tên hai bạn."}
      </p>
    </div>
  );
}
