"use client";

import * as React from "react";
import { Minus, Plus } from "lucide-react";
import { IconButton } from "@happywed/ui";

/** A small whole number, changed one at a time. Sends `name` with its form. */
export function NumberStepper({
  label,
  name,
  defaultValue,
  min,
  max,
}: {
  label: string;
  name: string;
  defaultValue: number;
  min: number;
  max: number;
}) {
  const [value, setValue] = React.useState(Math.min(max, Math.max(min, defaultValue)));
  return (
    <div role="group" aria-label={label} className="text-[0.8125rem] font-medium text-ink-2">
      {label}
      <input type="hidden" name={name} value={value} />
      <div className="mt-1.5 flex h-11.5 items-center justify-between rounded-xl bg-mist px-1 text-ink">
        <IconButton variant="plain" aria-label="Bớt một" disabled={value <= min} onClick={() => setValue(value - 1)} className="h-9 w-9">
          <Minus />
        </IconButton>
        <output aria-live="polite" className="text-base tabular-nums">
          {value}
        </output>
        <IconButton variant="plain" aria-label="Thêm một" disabled={value >= max} onClick={() => setValue(value + 1)} className="h-9 w-9">
          <Plus />
        </IconButton>
      </div>
    </div>
  );
}
