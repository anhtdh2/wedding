import type { MetadataRoute } from "next";
import { getAppUrl } from "@/lib/app-url";

const PATHS = ["/", "/themes", "/astrology", "/pricing", "/terms", "/privacy"];

export default function sitemap(): MetadataRoute.Sitemap {
  return PATHS.map((path) => ({ url: `${getAppUrl()}${path === "/" ? "" : path}` }));
}
