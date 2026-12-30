"use client";

import * as React from "react";
import { buildMonthGrid } from "./calendar";
import { useInvitation } from "./InvitationShell";

const WEEKDAY_LABELS = [
  { short: "T2", full: "Thứ Hai" },
  { short: "T3", full: "Thứ Ba" },
  { short: "T4", full: "Thứ Tư" },
  { short: "T5", full: "Thứ Năm" },
  { short: "T6", full: "Thứ Sáu" },
  { short: "T7", full: "Thứ Bảy" },
  { short: "CN", full: "Chủ Nhật" },
];

const HEART_PATH =
  "M12 21.2C5.4 16.4 1.6 12.7 1.6 8.3 1.6 5.2 4 2.8 7 2.8c2 0 3.9 1.1 5 2.8 1.1-1.7 3-2.8 5-2.8 3 0 5.4 2.4 5.4 5.5 0 4.4-3.8 8.1-10.4 12.9Z";

interface WeddingCalendarProps {
  className?: string;
  /** Classes of the "Tháng 11, 2027" line. */
  titleClassName?: string;
  /** How the wedding day stands out: a filled heart, or a ring drawn by hand. */
  marker?: "heart" | "ring";
  /** Color of the marker, and of the number on a filled heart. */
  markerClassName?: string;
  markedDayClassName?: string;
}

/** The month of the wedding, with the day marked. */
export function WeddingCalendar({
  className = "",
  titleClassName = "hw-display text-center text-2xl",
  marker = "heart",
  markerClassName = "text-(--hw-primary)",
  markedDayClassName = marker === "heart" ? "text-(--hw-on-primary)" : "",
}: WeddingCalendarProps) {
  const { data } = useInvitation();
  const grid = buildMonthGrid(data.heroData.weddingDateIso);
  if (!grid) return null;

  return (
    <table className={`w-full table-fixed border-collapse text-center tabular-nums ${className}`}>
      <caption className={`pb-3 ${titleClassName}`}>
        Tháng {grid.month}, {grid.year}
      </caption>
      <thead>
        <tr>
          {WEEKDAY_LABELS.map((day) => (
            <th
              key={day.short}
              scope="col"
              abbr={day.full}
              className="py-2 text-xs font-medium text-(--hw-muted)"
            >
              {day.short}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {grid.weeks.map((week, row) => (
          <tr key={row}>
            {week.map((day, column) => (
              <td key={column} className="h-10 p-0 text-sm">
                {day === grid.weddingDay ? (
                  <span className="relative mx-auto flex h-10 w-10 items-center justify-center">
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      className={`hw-heartbeat absolute inset-0 h-full w-full ${markerClassName}`}
                    >
                      {marker === "heart" ? (
                        <path d={HEART_PATH} fill="currentColor" />
                      ) : (
                        <path
                          d="M20.5 7.5C17.6 2.6 8.6 1.4 4.2 6 .4 10.2 2 18.3 8 20.9c6.2 2.6 13.7-.7 14.2-7.3C22.6 7.8 17 3.3 10.5 3.6"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                        />
                      )}
                    </svg>
                    <strong className={`relative font-semibold ${markedDayClassName}`}>
                      {day}
                      <span className="sr-only"> (ngày cưới)</span>
                    </strong>
                  </span>
                ) : (
                  day
                )}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
