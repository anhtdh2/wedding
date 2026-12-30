"use client";

import * as React from "react";
import { Plus, Trash2 } from "lucide-react";
import { Badge, Button } from "@happywed/ui";
import { isHttpUrl } from "@/lib/og";
import { toVietnamDateTimeInput } from "@/lib/wedding-date";
import {
  createEvent,
  describeEventDate,
  findMainEventIndex,
  updateEvent,
  type CeremonyEvent,
  type FamilySide,
} from "@/lib/wedding-events";
import { FieldError, TextField } from "../fields";
import type { ContentPanelProps } from "../types";

const SIDE_LABELS: Record<FamilySide, string> = { BRIDE: "Nhà Gái", GROOM: "Nhà Trai" };

/** Keeps an unfinished link local: the server rejects invalid ones, which would block saving. */
function MapsUrlField({ value, onChange }: { value: string; onChange: (url: string) => void }) {
  const [draft, setDraft] = React.useState(value);
  const isValid = draft.trim() === "" || isHttpUrl(draft.trim());

  return (
    <div className="space-y-1">
      <TextField
        label="Link Google Maps"
        type="url"
        inputMode="url"
        value={draft}
        placeholder="https://maps.app.goo.gl/..."
        aria-invalid={!isValid}
        onChange={(event) => {
          const next = event.target.value;
          setDraft(next);
          const trimmed = next.trim();
          if (trimmed === "" || isHttpUrl(trimmed)) onChange(trimmed);
        }}
      />
      <FieldError>{!isValid && "Link phải bắt đầu bằng https:// và chưa được lưu."}</FieldError>
    </div>
  );
}

export function EventsPanel({ content, onChange }: ContentPanelProps) {
  const mainIndex = findMainEventIndex(content);

  function edit(index: number, patch: Partial<CeremonyEvent>) {
    onChange((prev) => updateEvent(prev, index, patch));
  }

  return (
    <>
      {content.events.map((event, index) => (
        <fieldset
          key={`${index}-${content.events.length}`}
          className="space-y-3 rounded-xl border border-stone-200 p-3"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="flex gap-1.5">
              <Badge variant="outline">{SIDE_LABELS[event.side]}</Badge>
              {index === mainIndex && <Badge variant="accent">Lễ chính</Badge>}
            </span>
            <Button
              size="sm"
              variant="ghost"
              aria-label={`Xóa ${event.title}`}
              onClick={() =>
                onChange((prev) => ({
                  ...prev,
                  events: prev.events.filter((_, i) => i !== index),
                }))
              }
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
          <TextField
            label="Tên lễ"
            value={event.title}
            maxLength={100}
            onChange={(e) => edit(index, { title: e.target.value })}
          />
          <TextField
            label="Ngày giờ"
            type="datetime-local"
            value={toVietnamDateTimeInput(event.dateIso)}
            hint={event.timeLabel}
            onChange={(e) => {
              const date = describeEventDate(e.target.value);
              if (date) edit(index, date);
            }}
          />
          <TextField
            label="Ngày Âm lịch (tự điền theo ngày dương)"
            value={event.lunarDateLabel ?? ""}
            maxLength={80}
            onChange={(e) => edit(index, { lunarDateLabel: e.target.value })}
          />
          <TextField
            label="Địa điểm"
            value={event.venueName}
            maxLength={120}
            onChange={(e) => edit(index, { venueName: e.target.value })}
          />
          <TextField
            label="Địa chỉ"
            value={event.address}
            maxLength={240}
            onChange={(e) => edit(index, { address: e.target.value })}
          />
          <MapsUrlField
            value={event.mapsUrl ?? ""}
            onChange={(mapsUrl) => edit(index, { mapsUrl })}
          />
        </fieldset>
      ))}

      <div className="flex flex-wrap gap-2">
        {(["BRIDE", "GROOM"] as const).map((side) => (
          <Button
            key={side}
            size="sm"
            variant="outline"
            onClick={() =>
              onChange((prev) => ({ ...prev, events: [...prev.events, createEvent(prev, side)] }))
            }
          >
            <Plus className="h-4 w-4" /> Lễ {SIDE_LABELS[side]}
          </Button>
        ))}
      </div>
    </>
  );
}
