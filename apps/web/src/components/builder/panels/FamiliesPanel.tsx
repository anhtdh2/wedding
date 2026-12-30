"use client";

import type { WeddingContent } from "@happywed/themes";
import { TextAreaField } from "../fields";
import type { ContentPanelProps } from "../types";

type Families = NonNullable<WeddingContent["families"]>;

const NO_PARENTS: Families = { groomParents: "", brideParents: "" };

export function FamiliesPanel({ content, onChange }: ContentPanelProps) {
  const families = content.families ?? NO_PARENTS;

  function update(patch: Partial<Families>) {
    onChange((prev) => ({
      ...prev,
      families: { ...NO_PARENTS, ...prev.families, ...patch },
    }));
  }

  return (
    <>
      <TextAreaField
        label="Ba mẹ chú rể (mỗi người một dòng)"
        rows={2}
        maxLength={200}
        value={families.groomParents}
        placeholder={"Ông Trần Văn A\nBà Lê Thị B"}
        onChange={(event) => update({ groomParents: event.target.value })}
      />
      <TextAreaField
        label="Ba mẹ cô dâu (mỗi người một dòng)"
        rows={2}
        maxLength={200}
        value={families.brideParents}
        placeholder={"Ông Nguyễn Văn C\nBà Phạm Thị D"}
        onChange={(event) => update({ brideParents: event.target.value })}
      />
      <p className="text-xs text-stone-500">
        Hiện trên các mẫu trang trọng: Song Hỷ Cát Tường, Son Sắt và Báo Hỷ Thời Đại.
      </p>
    </>
  );
}
