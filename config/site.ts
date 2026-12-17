/**
 * Brand and identity. The values live in content/site.json and content/seo.json,
 * which are edited from the CMS at /keystatic. This file only shapes them.
 */
import siteJson from "@/content/site.json";
import seoJson from "@/content/seo.json";

/* The CMS leaves out fields that are empty, so optional values may be missing. */
type SiteData = {
  name: string;
  url: string;
  identity: string;
  tagline: string;
  headline: string[];
  heroTyping: { lead: string; words: string[] };
  summary: string;
  description: string;
  footerTagline?: string;
  maker: { name: string; role?: string; bio?: string };
};
type SeoData = {
  titleOverride?: string;
  description: string;
  keywords?: string[];
  googleSiteVerification?: string;
  allowIndexing?: boolean;
  locale?: string;
};
const siteData = siteJson as SiteData;
const seoData = seoJson as SeoData;

const clean = (s: string | null | undefined) => (s ?? "").trim();

export const seo = {
  titleOverride: clean(seoData.titleOverride) || null,
  description: seoData.description,
  keywords: (seoData.keywords ?? []).filter(Boolean),
  googleSiteVerification: clean(seoData.googleSiteVerification) || null,
  allowIndexing: seoData.allowIndexing !== false,
  locale: clean(seoData.locale) || "en_US",
};

export const site = {
  name: siteData.name,
  url: siteData.url.replace(/\/+$/, ""),
  identity: siteData.identity,
  tagline: siteData.tagline,
  headline: siteData.headline,
  /** Hero typing line: "It’s a <word>." The first word is the static/SSR one; keep each ≤ 14 characters. */
  heroTyping: siteData.heroTyping,
  summary: siteData.summary,
  description: siteData.description,
  /** Meta description: ~150 characters, used by search results and link previews. */
  seoDescription: seo.description,
  keywords: seo.keywords,
  googleSiteVerification: seo.googleSiteVerification,
  footerTagline: siteData.footerTagline ?? "",
  maker: { name: siteData.maker.name, role: siteData.maker.role ?? "", bio: siteData.maker.bio ?? "" },
};
