export const DEFAULT_INVITE_TEMPLATE = `Thân gửi {guestName},

{coupleName} trân trọng kính mời bạn tới chung vui trong ngày cưới của chúng mình.
Thiệp mời dành riêng cho bạn: {link}

Rất mong được đón tiếp bạn!`;

export interface InviteMessageValues {
  guestName: string;
  coupleName: string;
  link: string;
}

export function buildGuestLink(origin: string, slug: string, code: string): string {
  return `${origin}/${slug}?g=${encodeURIComponent(code)}`;
}

/** Fills the template in one pass, so a value that itself contains `{link}` stays as typed. */
export function formatInviteMessage(template: string, values: InviteMessageValues): string {
  return template.replace(/\{(guestName|coupleName|link)\}/g, (_, key: keyof InviteMessageValues) =>
    values[key],
  );
}
