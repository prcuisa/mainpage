import type { MetadataRoute } from "next";
import { seo, site } from "@/config/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [seo.allowIndexing ? { userAgent: "*", allow: "/", disallow: "/keystatic" } : { userAgent: "*", disallow: "/" }],
    sitemap: `${site.url}/sitemap.xml`,
    host: site.url,
  };
}
