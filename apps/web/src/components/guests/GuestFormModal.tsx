"use client";

import * as React from "react";
import { Button } from "@happywed/ui";
import { FieldError, SelectField, TextAreaField, TextField } from "@/components/builder/fields";
import { Modal } from "@/components/shared/Modal";
import { toErrorNotice } from "@/components/shared/notice";
import { requestApi } from "@/lib/api-client";
import {
  GUEST_GROUPS,
  PENDING_LABEL,
  RSVP_LABELS,
  SIDE_LABELS,
  type GuestRecord,
} from "@/lib/guests";

interface GuestFormModalProps {
  weddingId: string;
  /** Null when adding a guest. */
  guest: GuestRecord | null;
  onClose: () => void;
  onSaved: (guest: GuestRecord) => void;
}

export function GuestFormModal({ weddingId, guest, onClose, onSaved }: GuestFormModalProps) {
  const [error, setError] = React.useState<string | null>(null);
  const [isSaving, setIsSaving] = React.useState(false);
  const [rsvpStatus, setRsvpStatus] = React.useState<string>(guest?.rsvpStatus ?? "");
  const hasOwnGroup = guest?.group && !GUEST_GROUPS.some((group) => group === guest.group);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const read = (name: string) => String(form.get(name) ?? "").trim();

    setIsSaving(true);
    setError(null);
    try {
      const saved = await requestApi<GuestRecord>(
        `/api/v1/weddings/${weddingId}/guests${guest ? `/${guest.id}` : ""}`,
        {
          method: guest ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: read("name"),
            phone: read("phone") || null,
            group: read("group") || null,
            code: read("code") || undefined,
            ...(guest && {
              rsvpStatus: rsvpStatus || null,
              note: read("note") || null,
              // Only on screen, and only meaningful, once the guest has not declined
              ...(form.has("attendingCount") && {
                attendingCount: Number(read("attendingCount")),
                sideAttending: read("sideAttending") || null,
              }),
            }),
          }),
        },
      );
      onSaved(saved);
    } catch (caught) {
      setError(toErrorNotice(caught).text);
      setIsSaving(false);
    }
  }

  return (
    <Modal title={guest ? "Sửa khách mời" : "Thêm khách mời"} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-3">
        <TextField
          label="Tên khách (hiện trên thiệp)"
          name="name"
          required
          maxLength={120}
          defaultValue={guest?.name}
          placeholder="Anh Tuấn & Gia đình"
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField
            label="Số điện thoại"
            name="phone"
            type="tel"
            maxLength={24}
            defaultValue={guest?.phone ?? ""}
          />
          <SelectField label="Nhóm" name="group" defaultValue={guest?.group ?? ""}>
            <option value="">Chưa phân nhóm</option>
            {GUEST_GROUPS.map((group) => (
              <option key={group}>{group}</option>
            ))}
            {hasOwnGroup && <option>{guest.group}</option>}
          </SelectField>
        </div>
        <TextField
          label="Mã khách trong link"
          name="code"
          maxLength={48}
          defaultValue={guest?.code}
          hint={
            guest
              ? "Đổi mã thì link đã gửi cho khách này sẽ không còn hiện tên."
              : "Bỏ trống để hệ thống tự tạo."
          }
        />

        {guest && (
          <>
            <SelectField
              label="Phản hồi"
              value={rsvpStatus}
              onChange={(event) => setRsvpStatus(event.target.value)}
            >
              <option value="">{PENDING_LABEL}</option>
              {Object.entries(RSVP_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </SelectField>
            {(rsvpStatus === "ATTENDING" || rsvpStatus === "MAYBE") && (
              <div className="grid gap-3 sm:grid-cols-2">
                <TextField
                  label="Số người tham dự"
                  name="attendingCount"
                  type="number"
                  min={1}
                  max={20}
                  required
                  defaultValue={guest.attendingCount}
                />
                <SelectField
                  label="Dự tiệc"
                  name="sideAttending"
                  defaultValue={guest.sideAttending ?? "BOTH"}
                >
                  {Object.entries(SIDE_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </SelectField>
              </div>
            )}
            <TextAreaField
              label="Ghi chú (ăn chay, dị ứng...)"
              name="note"
              maxLength={300}
              rows={2}
              defaultValue={guest.note ?? ""}
            />
          </>
        )}

        <FieldError>{error}</FieldError>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Hủy
          </Button>
          <Button type="submit" disabled={isSaving}>
            {isSaving ? "Đang lưu..." : guest ? "Lưu thay đổi" : "Thêm khách"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
