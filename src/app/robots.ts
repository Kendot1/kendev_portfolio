import type { MetadataRoute } from "next";
import { siteOrigin, isPublicSite } from "@/lib/site";
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", ...(isPublicSite ? { allow: "/" } : { disallow: "/" }) }, sitemap: siteOrigin + "/sitemap.xml" };
}
