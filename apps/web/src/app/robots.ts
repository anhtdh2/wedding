import type { MetadataRoute } from "next";
import { getAppUrl } from "@/lib/app-url";

/** `$` and `/` at the end: a plain "/admin" would also hide an invitation at `/admin-va-an`. */
const PRIVATE_PATHS = ["/admin$", "/admin/", "/dashboard$", "/dashboard/", "/builder/", "/api/"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: PRIVATE_PATHS },
    sitemap: `${getAppUrl()}/sitemap.xml`,
  };
}
