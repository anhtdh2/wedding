"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@happywed/ui";

const INPUT_CLASSES =
  "mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 outline-none focus:border-stone-900";

export function TextField({
  label,
  hint,
  className,
  ...inputProps
}: React.ComponentProps<"input"> & { label: string; hint?: React.ReactNode }) {
  return (
    <label className="block text-xs text-stone-600">
      {label}
      <input className={cn(INPUT_CLASSES, className)} {...inputProps} />
      {hint && <span className="mt-1 block text-xs text-stone-500">{hint}</span>}
    </label>
  );
}

export function TextAreaField({
  label,
  ...textareaProps
}: React.ComponentProps<"textarea"> & { label: string }) {
  return (
    <label className="block text-xs text-stone-600">
      {label}
      <textarea rows={3} className={INPUT_CLASSES} {...textareaProps} />
    </label>
  );
}

export function SelectField({
  label,
  children,
  ...selectProps
}: React.ComponentProps<"select"> & { label: string }) {
  return (
    <label className="block text-xs text-stone-600">
      {label}
      <select className={INPUT_CLASSES} {...selectProps}>
        {children}
      </select>
    </label>
  );
}

export function PanelHeading({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">{children}</p>
  );
}

/** Accordion row; sections sharing a `group` close each other. */
export function PanelSection({
  title,
  summary,
  group,
  defaultOpen = false,
  children,
}: {
  title: string;
  summary?: string;
  group: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  return (
    <details
      name={group}
      open={defaultOpen}
      className="group rounded-2xl border border-stone-200 bg-white"
    >
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm font-medium text-stone-900 [&::-webkit-details-marker]:hidden">
        <span>{title}</span>
        <span className="flex items-center gap-2 text-xs font-normal text-stone-500">
          {summary}
          <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
        </span>
      </summary>
      <div className="space-y-3 border-t border-stone-100 px-4 py-4">{children}</div>
    </details>
  );
}

/** One choice in a small set, shown as a tile. */
export function ChoiceTile({
  selected,
  className,
  ...buttonProps
}: React.ComponentProps<"button"> & { selected: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cn(
        "rounded-xl border px-3 py-2 text-left text-sm transition-colors",
        selected
          ? "border-stone-900 bg-stone-50 ring-1 ring-stone-900"
          : "border-stone-200 hover:border-stone-400",
        className,
      )}
      {...buttonProps}
    />
  );
}

export function FieldError({ children }: { children: React.ReactNode }) {
  if (!children) return null;
  return (
    <p role="alert" className="text-xs text-red-700">
      {children}
    </p>
  );
}
