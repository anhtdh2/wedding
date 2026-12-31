"use client";

import * as React from "react";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { cn, IconButton } from "@happywed/ui";
import { Popover } from "./Popover";
import {
  addDays,
  addMonths,
  daysInMonth,
  formatTypedDay,
  leadingBlanks,
  lunarLabel,
  parseIsoDay,
  readTypedDay,
  toIsoDay,
  toTypedDay,
  type DayParts,
} from "@/lib/date-input";

const WEEKDAYS = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
const WEEKDAY_NAMES = ["Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy", "Chủ Nhật"];
const YEARS_PER_PAGE = 12;
const PANEL_WIDTH = 344;
const PANEL_HEIGHT = 430;

const HOURS = Array.from({ length: 24 }, (_, hour) => String(hour).padStart(2, "0"));
const MINUTES = Array.from({ length: 12 }, (_, step) => String(step * 5).padStart(2, "0"));

type View = "years" | "months" | "days";

/** The middle of the ages at which people marry, for a birth date nobody has filled in yet. */
const TYPICAL_BIRTH_DAY: DayParts = { year: 1998, month: 1, day: 1 };

function today(): DayParts {
  return parseIsoDay(new Date(Date.now() + 7 * 3_600_000).toISOString())!;
}

const CELL =
  "flex items-center justify-center rounded-xl text-[0.9375rem] tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-brand disabled:pointer-events-none disabled:text-ink-4/60";

interface DatePickerProps {
  /** `YYYY-MM-DD`, or `YYYY-MM-DDTHH:mm` with `withTime`. Empty when nothing is chosen. */
  value: string;
  onChange: (value: string) => void;
  /** A birth date starts from the years and ends today. */
  isBirthDate?: boolean;
  withTime?: boolean;
  id?: string;
  className?: string;
  /** Classes of the box around the text. */
  boxClassName?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
}

/** A Vietnamese date: typed as dd/mm/yyyy, or picked from a calendar that also shows the lunar day. */
export function DatePicker({
  value,
  onChange,
  isBirthDate = false,
  withTime = false,
  id,
  className,
  boxClassName = "h-13 rounded-2xl border border-line-strong bg-white",
  ...aria
}: DatePickerProps) {
  const [text, setText] = React.useState(() => toTypedDay(value));
  const [isOpen, setIsOpen] = React.useState(false);
  const boxRef = React.useRef<HTMLDivElement>(null);
  const toggleRef = React.useRef<HTMLButtonElement>(null);

  // Follow changes from outside, but leave a half-typed date alone
  const [lastValue, setLastValue] = React.useState(value);
  if (value !== lastValue) {
    setLastValue(value);
    if (value) setText(toTypedDay(value));
  }

  const [, time = "11:00"] = value.split("T");

  function emit(isoDay: string, nextTime = time) {
    const next = withTime ? `${isoDay}T${nextTime}` : isoDay;
    setLastValue(next);
    onChange(next);
  }

  function handleType(event: React.ChangeEvent<HTMLInputElement>) {
    const next = formatTypedDay(event.target.value);
    setText(next);
    const isoDay = readTypedDay(next);
    if (isoDay) emit(isoDay);
    else if (value && !withTime) {
      setLastValue("");
      onChange("");
    }
  }

  const close = React.useCallback(() => {
    setIsOpen(false);
    toggleRef.current?.focus();
  }, []);

  return (
    <div className={className}>
      <div
        ref={boxRef}
        className={cn(
          "flex items-center transition-[box-shadow,border-color,background-color] focus-within:border-brand focus-within:bg-white focus-within:ring-4 focus-within:ring-brand/12",
          boxClassName,
          aria["aria-invalid"] && "border-red-600",
        )}
      >
        <input
          id={id}
          type="text"
          inputMode="numeric"
          autoComplete={isBirthDate ? "bday" : "off"}
          placeholder="ngày/tháng/năm"
          value={text}
          onChange={handleType}
          onBlur={() => withTime && setText(toTypedDay(value))}
          className="h-full w-0 min-w-0 flex-1 bg-transparent pl-4 text-base tabular-nums outline-none placeholder:text-ink-4"
          {...aria}
        />
        {withTime && (
          <TimeButton value={time} disabled={!value} onChange={(next) => emit(value.slice(0, 10), next)} />
        )}
        <IconButton
          ref={toggleRef}
          variant="plain"
          aria-label="Mở lịch"
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          onClick={() => setIsOpen((prev) => !prev)}
          className="mr-1 h-10 w-10 text-brand hover:text-brand"
        >
          <CalendarDays />
        </IconButton>
      </div>
      {isOpen && (
        <CalendarPanel
          anchor={boxRef}
          toggle={toggleRef}
          selected={parseIsoDay(value)}
          isBirthDate={isBirthDate}
          onClose={close}
          onSelect={(parts) => {
            const isoDay = toIsoDay(parts);
            setText(toTypedDay(isoDay));
            emit(isoDay);
            close();
          }}
        />
      )}
    </div>
  );
}

/** The hour of a ceremony, chosen from two small grids. */
function TimeButton({
  value,
  disabled,
  onChange,
}: {
  value: string;
  disabled: boolean;
  onChange: (time: string) => void;
}) {
  const [isOpen, setIsOpen] = React.useState(false);
  const buttonRef = React.useRef<HTMLButtonElement>(null);
  const [hour = "11", minute = "00"] = value.split(":");
  const close = () => {
    setIsOpen(false);
    buttonRef.current?.focus();
  };
  const grids = [
    { label: "Giờ", options: HOURS, selected: hour, pick: (next: string) => onChange(`${next}:${minute}`) },
    { label: "Phút", options: MINUTES, selected: minute, pick: (next: string) => (onChange(`${hour}:${next}`), close()) },
  ];
  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        disabled={disabled}
        aria-label={`Giờ: ${value}`}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
        className="h-9 shrink-0 rounded-lg px-2.5 text-base tabular-nums transition-colors hover:bg-fill focus-visible:outline-2 focus-visible:outline-brand disabled:text-ink-4 aria-expanded:bg-brand-soft aria-expanded:text-brand"
      >
        {value}
      </button>
      {isOpen && (
        <Popover role="dialog" aria-label="Chọn giờ" anchor={buttonRef} onClose={close} width={312} height={372} className="p-4">
          {grids.map(({ label, options, selected, pick }) => (
            <div key={label} role="group" aria-label={label} className="[&+&]:mt-3">
              <p className="pb-1 text-xs text-ink-3">{label}</p>
              <div className="grid grid-cols-6 gap-1">
                {options.map((option) => (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={option === selected}
                    onClick={() => pick(option)}
                    className={cn(CELL, "h-10", option === selected ? "bg-brand font-semibold text-white" : "hover:bg-mist")}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </Popover>
      )}
    </>
  );
}

function CalendarPanel({
  anchor,
  toggle,
  selected,
  isBirthDate,
  onSelect,
  onClose,
}: {
  anchor: React.RefObject<HTMLDivElement | null>;
  toggle: React.RefObject<HTMLButtonElement | null>;
  selected: DayParts | null;
  isBirthDate: boolean;
  onSelect: (day: DayParts) => void;
  onClose: () => void;
}) {
  const panelRef = React.useRef<HTMLDivElement>(null);
  const now = React.useMemo(today, []);
  const [view, setView] = React.useState<View>(isBirthDate && !selected ? "years" : "days");
  /** The day the arrow keys stand on; its month is the one on show. */
  const [cursor, setCursor] = React.useState<DayParts>(selected ?? (isBirthDate ? TYPICAL_BIRTH_DAY : now));
  const movedByKeys = React.useRef(false);
  const lastDay = isBirthDate ? toIsoDay(now) : "9999-12-31";
  const lastYear = isBirthDate ? now.year : now.year + 20;
  const pageStart = cursor.year - (((cursor.year - 2) % YEARS_PER_PAGE) + YEARS_PER_PAGE) % YEARS_PER_PAGE;

  // Bring the focus into each view, and along with the arrow keys
  React.useEffect(() => {
    panelRef.current?.querySelector<HTMLElement>("[data-cursor=true]")?.focus({ preventScroll: true });
  }, [view]);
  React.useEffect(() => {
    if (!movedByKeys.current) return;
    movedByKeys.current = false;
    panelRef.current?.querySelector<HTMLElement>("[data-cursor=true]")?.focus({ preventScroll: true });
  }, [cursor]);

  function moveCursor(next: DayParts) {
    if (toIsoDay(next) > lastDay) next = now;
    if (next.year < 1900) return;
    setCursor(next);
  }

  function handleKeyDown(event: React.KeyboardEvent) {
    if (!(event.target as HTMLElement).matches("[data-cursor]")) return;
    const byDay: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    const byCell: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -3, ArrowDown: 3 };
    let next: DayParts | null = null;
    if (view === "days") {
      if (event.key in byDay) next = addDays(cursor, byDay[event.key]!);
      if (event.key === "PageUp") next = addMonths(cursor, event.shiftKey ? -12 : -1);
      if (event.key === "PageDown") next = addMonths(cursor, event.shiftKey ? 12 : 1);
    } else if (event.key in byCell) {
      next = addMonths(cursor, byCell[event.key]! * (view === "years" ? 12 : 1));
    }
    if (!next) return;
    event.preventDefault();
    movedByKeys.current = true;
    moveCursor(next);
  }

  const page = { years: YEARS_PER_PAGE * 12, months: 12, days: 1 }[view];
  const isLastPage =
    view === "days"
      ? toIsoDay({ ...addMonths(cursor, 1), day: 1 }) > lastDay
      : view === "months"
        ? cursor.year >= lastYear
        : pageStart + YEARS_PER_PAGE > lastYear;

  return (
    <Popover
      role="dialog"
      aria-label="Chọn ngày"
      anchor={anchor}
      toggle={toggle}
      onClose={onClose}
      width={PANEL_WIDTH}
      height={PANEL_HEIGHT}
      onKeyDown={handleKeyDown}
      className="rounded-[1.75rem]"
    >
     <div ref={panelRef} className="p-4">
      <div className="mb-2 flex items-center gap-1">
        <IconButton variant="plain" aria-label="Lùi lại" onClick={() => moveCursor(addMonths(cursor, -page))}>
          <ChevronLeft />
        </IconButton>
        <div aria-live="polite" className="flex flex-1 justify-center gap-1 text-[1.0625rem] font-semibold tracking-[-0.015em]">
          {view === "years" ? (
            <span className="py-1.5 tabular-nums">
              {pageStart} – {pageStart + YEARS_PER_PAGE - 1}
            </span>
          ) : (
            <>
              {view === "days" && (
                <button
                  type="button"
                  onClick={() => setView("months")}
                  className="rounded-lg px-2 py-1.5 transition-colors hover:bg-mist focus-visible:outline-2 focus-visible:outline-brand"
                >
                  Tháng {cursor.month}
                </button>
              )}
              <button
                type="button"
                onClick={() => setView("years")}
                className="rounded-lg px-2 py-1.5 text-brand tabular-nums transition-colors hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-brand"
              >
                {cursor.year}
              </button>
            </>
          )}
        </div>
        <IconButton
          variant="plain"
          aria-label="Tiến tới"
          disabled={isLastPage}
          onClick={() => moveCursor(addMonths(cursor, page))}
        >
          <ChevronRight />
        </IconButton>
      </div>

      {view === "years" && (
        <div className="grid grid-cols-3 gap-1.5">
          {Array.from({ length: YEARS_PER_PAGE }, (_, index) => pageStart + index).map((year) => (
            <button
              key={year}
              type="button"
              data-cursor={year === cursor.year}
              tabIndex={year === cursor.year ? 0 : -1}
              disabled={year > lastYear}
              onClick={() => {
                moveCursor(addMonths(cursor, (year - cursor.year) * 12));
                setView("months");
              }}
              className={cn(CELL, "h-16", year === selected?.year ? "bg-brand font-semibold text-white" : "hover:bg-mist")}
            >
              {year}
            </button>
          ))}
        </div>
      )}

      {view === "months" && (
        <div className="grid grid-cols-3 gap-1.5">
          {Array.from({ length: 12 }, (_, index) => index + 1).map((month) => {
            const isSelected = selected?.year === cursor.year && selected.month === month;
            return (
              <button
                key={month}
                type="button"
                data-cursor={month === cursor.month}
                tabIndex={month === cursor.month ? 0 : -1}
                disabled={toIsoDay({ year: cursor.year, month, day: 1 }) > lastDay}
                onClick={() => {
                  moveCursor(addMonths(cursor, month - cursor.month));
                  setView("days");
                }}
                className={cn(CELL, "h-16", isSelected ? "bg-brand font-semibold text-white" : "hover:bg-mist")}
              >
                Tháng {month}
              </button>
            );
          })}
        </div>
      )}

      {view === "days" && (
        <>
          <div aria-hidden="true" className="grid grid-cols-7 pb-1 text-center text-xs text-ink-3">
            {WEEKDAYS.map((name) => (
              <span key={name} className={cn("py-1.5", name === "CN" && "text-brand")}>
                {name}
              </span>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-y-0.5">
            {Array.from({ length: leadingBlanks(cursor.year, cursor.month) }, (_, index) => (
              <span key={`blank-${index}`} />
            ))}
            {Array.from({ length: daysInMonth(cursor.year, cursor.month) }, (_, index) => {
              const parts = { ...cursor, day: index + 1 };
              const isoDay = toIsoDay(parts);
              const weekday = (leadingBlanks(cursor.year, cursor.month) + index) % 7;
              const isSelected = selected !== null && toIsoDay(selected) === isoDay;
              const isToday = toIsoDay(now) === isoDay;
              const lunar = lunarLabel(parts);
              return (
                <button
                  key={isoDay}
                  type="button"
                  data-cursor={parts.day === cursor.day}
                  tabIndex={parts.day === cursor.day ? 0 : -1}
                  disabled={isoDay > lastDay}
                  aria-pressed={isSelected}
                  aria-label={`${WEEKDAY_NAMES[weekday]}, ngày ${parts.day} tháng ${parts.month} năm ${parts.year}, âm lịch ${lunar}`}
                  onClick={() => onSelect(parts)}
                  className={cn(
                    CELL,
                    "h-12 flex-col leading-tight",
                    isSelected ? "bg-brand font-semibold text-white" : "hover:bg-mist",
                    !isSelected && weekday === 6 && "text-brand",
                    !isSelected && isToday && "ring-[1.5px] ring-ink ring-inset",
                  )}
                >
                  {parts.day}
                  <span className={cn("text-[0.6875rem] font-normal", isSelected ? "text-white/85" : lunar.includes("/") ? "text-brand" : "text-ink-3")}>
                    {lunar}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-center text-xs text-ink-3">Số nhỏ là ngày âm lịch</p>
        </>
      )}
     </div>
    </Popover>
  );
}
