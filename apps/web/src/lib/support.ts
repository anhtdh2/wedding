export interface SupportContact {
  email: string | null;
  phone: string | null;
}

/** How customers reach HappyWed. Read when a page is shown, so it can change without a new build. */
export function getSupportContact(): SupportContact {
  return {
    email: process.env.SUPPORT_EMAIL?.trim() || null,
    phone: process.env.SUPPORT_PHONE?.trim() || null,
  };
}
