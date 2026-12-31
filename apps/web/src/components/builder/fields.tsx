"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@happywed/ui";
import { DatePicker } from "@/components/shared/DatePicker";
import { useFieldError } from "@/components/shared/Form";
import { Select } from "@/components/shared/Select";

const INPUT_CLASSES =
  "mt-1.5 w-full rounded-xl border border-transparent bg-mist px-3.5 py-2.5 text-[0.9375rem] font-normal text-ink outline-none transition-[background-color,box-shadow,border-color] placeholder:text-ink-4 hover:bg-fill/70 focus:bg-white focus:border-brand focus:ring-4 focus:ring-brand/12 aria-invalid:border-red-600";

export function TextField({
  label,
  hint,
  className,
  id,
  ...inputProps
}: React.ComponentProps<"input"> & { label: string; hint?: React.ReactNode }) {
  const { field, note } = useFieldError(id);
  return (
    <label className="block text-[0.8125rem] font-medium text-ink-2">
      {label}
      <input autoComplete="off" className={cn(INPUT_CLASSES, className)} {...field} {...inputProps} />
      {note}
      {hint && <span className="mt-1.5 block text-xs font-normal text-ink-3">{hint}</span>}
    </label>
  );
}

/** A ceremony's day and hour, `YYYY-MM-DDTHH:mm`. */
export function DateTimeField({
  label,
  hint,
  value,
  onChange,
}: {
  label: string;
  hint?: React.ReactNode;
  value: string;
  onChange: (value: string) => void;
}) {
  const id = React.useId();
  return (
    <div className="text-[0.8125rem] font-medium text-ink-2">
      <label htmlFor={id}>{label}</label>
      <DatePicker
        id={id}
        withTime
        value={value}
        onChange={onChange}
        className="mt-1.5 font-normal text-ink"
        boxClassName="h-11.5 rounded-xl border border-transparent bg-mist"
      />
      {hint && <span className="mt-1.5 block text-xs font-normal text-ink-3">{hint}</span>}
    </div>
  );
}

export function TextAreaField({
  label,
  id,
  ...textareaProps
}: React.ComponentProps<"textarea"> & { label: string }) {
  const { field, note } = useFieldError(id);
  return (
    <label className="block text-[0.8125rem] font-medium text-ink-2">
      {label}
      <textarea rows={3} autoComplete="off" className={INPUT_CLASSES} {...field} {...textareaProps} />
      {note}
    </label>
  );
}

export function SelectField({
  label,
  ...selectProps
}: Omit<React.ComponentProps<typeof Select>, "id" | "className" | "aria-label"> & { label: string }) {
  const id = React.useId();
  return (
    <div className="text-[0.8125rem] font-medium text-ink-2">
      <label htmlFor={id}>{label}</label>
      <Select id={id} className={cn(INPUT_CLASSES, "min-h-11.5 font-normal")} {...selectProps} />
    </div>
  );
}

/** A setting that is on or off. */
export function SwitchField({
  label,
  hint,
  checked,
  onChange,
  className,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (isOn: boolean) => void;
  className?: string;
}) {
  return (
    <label className={cn("flex cursor-pointer items-center justify-between gap-4 text-sm", className)}>
      <span>
        {label}
        {hint && <span className="mt-0.5 block text-xs text-ink-3">{hint}</span>}
      </span>
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="switch"
      />
    </label>
  );
}

export function PanelHeading({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-sm font-medium text-ink">{children}</p>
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
      className="group border-b border-line last:border-0"
    >
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-xl px-3 py-4 text-[0.9375rem] font-medium text-ink transition-colors hover:bg-mist group-open:hover:bg-transparent [&::-webkit-details-marker]:hidden">
        <span>{title}</span>
        <span className="flex items-center gap-2 text-xs font-normal text-ink-3">
          {summary}
          <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
        </span>
      </summary>
      <div className="space-y-4 px-3 pt-1 pb-6">{children}</div>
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
        "rounded-2xl border px-3.5 py-2.5 text-left text-sm transition-colors",
        selected
          ? "border-brand bg-brand-soft/40 ring-1 ring-brand"
          : "border-line hover:border-line-strong",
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
