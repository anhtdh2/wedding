import { BRAND_NAME } from "@happywed/themes/brand";

export { BRAND_NAME };

/** The address shown in front of an invitation's link: the site's own, without "https://". */
export const SITE_HOST = new URL(process.env.NEXT_PUBLIC_APP_URL || "https://thiephong.vn").host;
