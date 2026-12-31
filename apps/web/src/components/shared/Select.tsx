"use client";

import * as React from "react";
import { Check, ChevronDown, Search } from "lucide-react";
import { cn } from "@happywed/ui";
import { foldVietnamese } from "@/lib/theme-search";
import { Popover } from "./Popover";

export interface SelectOption {
  value: string;
  label: string;
}

/** Lists longer than this one can be searched. */
const SEARCHABLE_FROM = 12;
const MAX_HEIGHT = 340;
const TYPE_AHEAD_MS = 700;

/** A dropdown list drawn by the site. Sends `name` with its form, like a native select. */
export function Select({
  value: controlledValue,
  defaultValue = "",
  onChange,
  options,
  name,
  id,
  className,
  "aria-label": ariaLabel,
}: {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  options: SelectOption[];
  name?: string;
  id?: string;
  className?: string;
  "aria-label"?: string;
}) {
  const [ownValue, setOwnValue] = React.useState(defaultValue);
  const value = controlledValue ?? ownValue;
  const [isOpen, setIsOpen] = React.useState(false);
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [query, setQuery] = React.useState("");
  const typed = React.useRef({ text: "", at: 0 });
  const buttonRef = React.useRef<HTMLButtonElement>(null);
  const listId = React.useId();

  const isSearchable = options.length > SEARCHABLE_FROM;
  const wanted = foldVietnamese(query.trim());
  const shown = wanted ? options.filter((option) => foldVietnamese(option.label).includes(wanted)) : options;
  const current = options.find((option) => option.value === value);

  function open() {
    setQuery("");
    setActiveIndex(Math.max(0, options.findIndex((option) => option.value === value)));
    setIsOpen(true);
  }

  function close() {
    setIsOpen(false);
    buttonRef.current?.focus();
  }

  function choose(option: SelectOption | undefined) {
    if (!option) return;
    setOwnValue(option.value);
    onChange?.(option.value);
    close();
  }

  function jumpTo(letter: string, timeStamp: number) {
    const text = timeStamp - typed.current.at < TYPE_AHEAD_MS ? typed.current.text + letter : letter;
    typed.current = { text, at: timeStamp };
    const index = options.findIndex((option) => foldVietnamese(option.label).startsWith(foldVietnamese(text)));
    if (index >= 0) setActiveIndex(index);
  }

  function handleListKey(event: React.KeyboardEvent) {
    const last = shown.length - 1;
    const moves: Record<string, number> = {
      ArrowDown: Math.min(last, activeIndex + 1),
      ArrowUp: Math.max(0, activeIndex - 1),
      ...(!isSearchable && { Home: 0, End: last }),
    };
    if (event.key in moves) {
      event.preventDefault();
      setActiveIndex(moves[event.key]!);
    } else if (event.key === "Enter" || (event.key === " " && !isSearchable)) {
      event.preventDefault();
      choose(shown[activeIndex]);
    } else if (event.key === "Tab") {
      event.preventDefault();
      close();
    } else if (!isSearchable && event.key.length === 1) {
      jumpTo(event.key, event.timeStamp);
    }
  }

  return (
    <>
      {name && <input type="hidden" name={name} value={value} />}
      <button
        ref={buttonRef}
        id={id}
        type="button"
        role="combobox"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={isOpen ? listId : undefined}
        onClick={() => (isOpen ? close() : open())}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            open();
          }
        }}
        className={cn(
          "flex w-full min-w-0 cursor-pointer items-center justify-between gap-2 text-left outline-none transition-[background-color,box-shadow,border-color] focus-visible:border-brand focus-visible:ring-4 focus-visible:ring-brand/12 aria-expanded:border-brand aria-expanded:bg-white aria-expanded:ring-4 aria-expanded:ring-brand/12",
          className,
        )}
      >
        <span className="truncate">{current?.label ?? value}</span>
        <ChevronDown className={cn("h-4 w-4 shrink-0 text-ink-3 transition-transform", isOpen && "rotate-180")} />
      </button>
      {isOpen && (
        <Popover
          anchor={buttonRef}
          onClose={close}
          height={Math.min(MAX_HEIGHT, options.length * 44 + 12 + (isSearchable ? 52 : 0))}
          onKeyDown={handleListKey}
          className="rounded-2xl p-1.5 text-[0.9375rem] font-normal"
        >
          {isSearchable && (
            <label className="sticky -top-1.5 z-10 -mx-1.5 -mt-1.5 mb-1 flex h-12 items-center gap-2.5 border-b border-line bg-white px-4">
              <Search aria-hidden="true" className="h-4 w-4 shrink-0 text-ink-3" />
              <input
                autoFocus
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setActiveIndex(0);
                }}
                autoComplete="off"
                aria-label="Tìm trong danh sách"
                aria-controls={listId}
                aria-activedescendant={shown[activeIndex] && `${listId}-${activeIndex}`}
                placeholder="Gõ để tìm"
                className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-ink-4"
              />
            </label>
          )}
          <ul
            id={listId}
            ref={(list) => {
              if (!isSearchable) list?.focus({ preventScroll: true });
            }}
            role="listbox"
            aria-label={ariaLabel ?? "Lựa chọn"}
            aria-activedescendant={isSearchable ? undefined : `${listId}-${activeIndex}`}
            tabIndex={-1}
            className="outline-none"
          >
            {shown.map((option, index) => (
              <li
                key={option.value}
                id={`${listId}-${index}`}
                ref={(item) => {
                  if (index === activeIndex) item?.scrollIntoView({ block: "nearest" });
                }}
                role="option"
                aria-selected={option.value === value}
                onPointerMove={() => index !== activeIndex && setActiveIndex(index)}
                onClick={() => choose(option)}
                className={cn(
                  "flex min-h-11 cursor-pointer scroll-mt-14 items-center justify-between gap-3 rounded-xl px-3 py-2",
                  index === activeIndex && "bg-mist",
                  option.value === value && "font-medium",
                )}
              >
                {option.label}
                {option.value === value && <Check className="h-4 w-4 shrink-0 text-brand" />}
              </li>
            ))}
          </ul>
          {shown.length === 0 && <p className="px-3 py-4 text-sm text-ink-3">Không có mục nào khớp.</p>}
        </Popover>
      )}
    </>
  );
}
