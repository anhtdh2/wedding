import { z } from "zod";
import { normalizeGuestGroup } from "./guests";
import { sanitizePlainText, slugifyVietnamese } from "./sanitize";

/** Plain text, or null once nothing is left of it. */
function optionalText(maxLength: number) {
  return z
    .string()
    .max(maxLength)
    .nullable()
    .transform((value) => (value && sanitizePlainText(value, maxLength)) || null);
}

export const guestInputSchema = z.object({
  name: z
    .string()
    .max(120)
    .transform((value) => sanitizePlainText(value, 120))
    .refine((value) => value.length > 0, "Vui lòng nhập tên khách mời"),
  phone: optionalText(24).optional(),
  group: optionalText(60)
    .transform((value) => value && normalizeGuestGroup(value))
    .optional(),
  /** Empty means "make one for me". */
  code: z.string().max(48).transform(slugifyVietnamese).optional(),
});

export const guestUpdateSchema = guestInputSchema.partial().extend({
  code: z
    .string()
    .max(48)
    .transform(slugifyVietnamese)
    .refine((value) => value.length > 0, "Mã khách không hợp lệ")
    .optional(),
  rsvpStatus: z.enum(["ATTENDING", "NOT_ATTENDING", "MAYBE"]).nullable().optional(),
  attendingCount: z.number().int().min(1).max(20).optional(),
  sideAttending: z.enum(["GROOM", "BRIDE", "BOTH"]).nullable().optional(),
  note: optionalText(300).optional(),
});
