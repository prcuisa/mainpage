/**
 * Blog data: reads articles written in the CMS (content/posts/*.mdoc) and their
 * Indonesian translations (content/posts-id/*.mdoc) at build time, and turns the
 * Markdoc body into a render tree with heading anchors.
 */
import { cache } from "react";
import { createReader } from "@keystatic/core/reader";
import { categoryOf, type CategoryValue } from "./categories";
import { fields } from "@keystatic/core";
import Markdoc, { type Node, type RenderableTreeNode } from "@markdoc/markdoc";
import keystaticConfig from "@/keystatic.config";
import { site } from "@/config/site";
import { articleComponents, articleOptions, isAffiliateUrl } from "./article-schema";

const reader = createReader(process.cwd(), keystaticConfig);

/** Drafts are visible in `npm run dev`, never on the live site. */
const showDrafts = process.env.NODE_ENV === "development";

export type Lang = "en" | "id";
export type Disclaimer = "none" | "finance" | "crypto" | "health";

export type PostSummary = {
  slug: string;
  title: string;
  excerpt: string;
  publishedAt: string;
  updatedAt?: string;
  cover?: string;
  coverAlt: string;
  tags: string[];
  /** Info Teknologi or Tips & Trik, if set. */
  category?: CategoryValue;
  /** Draft that publishes itself on its publish date (scripts/auto-publish.mjs, 06:00 WIB). */
  autoPublish: boolean;
  author: string;
  featured: boolean;
  draft: boolean;
  disclaimer: Disclaimer;
  minutes: number;
  seoTitle: string;
  seoDescription: string;
  /** An Indonesian translation exists at /blog/<slug>/id */
  hasId: boolean;
  titleId?: string;
};

export type TocItem = { id: string; text: string; level: 2 | 3 };
export type Post = PostSummary & { lang: Lang; tree: RenderableTreeNode; toc: TocItem[]; hasAffiliate: boolean };

/* ---------- reading ---------- */

function plainText(node: Node): string {
  let out = "";
  for (const n of node.walk()) if (n.type === "text" && typeof n.attributes.content === "string") out += `${n.attributes.content} `;
  return out;
}

const minutesFor = (text: string) => Math.max(1, Math.round(text.split(/\s+/).filter(Boolean).length / 220));

type Entry = NonNullable<Awaited<ReturnType<typeof reader.collections.posts.read>>>;

function summarize(slug: string, e: Entry, node: Node): PostSummary {
  return {
    slug,
    title: e.title,
    excerpt: e.excerpt ?? "",
    publishedAt: e.publishedAt ?? new Date().toISOString().slice(0, 10),
    updatedAt: e.updatedAt || undefined,
    cover: e.cover || undefined,
    coverAlt: e.coverAlt || e.title,
    tags: (e.tags ?? []).map((t) => t.trim()).filter(Boolean),
    category: categoryOf(e.category)?.value,
    autoPublish: Boolean(e.autoPublish),
    author: e.author || site.maker.name,
    featured: Boolean(e.featured),
    draft: Boolean(e.draft),
    disclaimer: (["finance", "crypto", "health"] as const).find((d) => d === e.disclaimer) ?? "none",
    minutes: minutesFor(plainText(node)),
    seoTitle: e.seoTitle || e.title,
    seoDescription: e.seoDescription || e.excerpt || site.description,
    hasId: false,
  };
}

const newestFirst = (a: PostSummary, b: PostSummary) => b.publishedAt.localeCompare(a.publishedAt) || a.title.localeCompare(b.title);

type Translation = { title: string; excerpt: string; seoTitle: string; seoDescription: string; node: Node };

/** Indonesian translations, keyed by the slug of the English article they translate. */
const loadTranslations = cache(async () => {
  const map = new Map<string, Translation>();
  for (const { entry } of await reader.collections.translations.all({ resolveLinkedFiles: true })) {
    if (!entry.article) continue;
    map.set(entry.article, {
      title: entry.title,
      excerpt: entry.excerpt ?? "",
      seoTitle: entry.seoTitle || entry.title,
      seoDescription: entry.seoDescription || entry.excerpt || "",
      node: entry.content.node,
    });
  }
  return map;
});

const loadAll = cache(async () => {
  const [entries, translations] = await Promise.all([reader.collections.posts.all({ resolveLinkedFiles: true }), loadTranslations()]);
  return entries
    .map(({ slug, entry }) => ({
      summary: { ...summarize(slug, entry as Entry, entry.content.node), hasId: translations.has(slug), titleId: translations.get(slug)?.title },
      node: entry.content.node,
    }))
    .sort((a, b) => newestFirst(a.summary, b.summary));
});

const visible = cache(async () => (await loadAll()).filter((p) => showDrafts || !p.summary.draft));

/** Counts for the Studio dashboard (drafts included, titles of drafts not exposed). */
export async function getPostStats() {
  const all = await loadAll();
  const published = all.filter((p) => !p.summary.draft).map((p) => p.summary);
  return {
    published: published.length,
    drafts: all.length - published.length,
    translated: published.filter((p) => p.hasId).length,
    latest: published.slice(0, 3).map((p) => ({ slug: p.slug, title: p.title, publishedAt: p.publishedAt })),
  };
}

/** Published articles, newest first (pinned ones are surfaced by the page, not here). */
export async function getPosts(): Promise<PostSummary[]> {
  return (await visible()).map((p) => p.summary);
}

/** Every article including drafts, for the signed-in preview pages (/preview/…). */
export async function getAllPosts(): Promise<PostSummary[]> {
  return (await loadAll()).map((p) => p.summary);
}

/**
 * An article in English, or in Indonesian when a translation exists (otherwise null).
 * Drafts are found only with `drafts: true` (the signed-in preview pages).
 */
export async function getPost(slug: string, lang: Lang = "en", { drafts = false }: { drafts?: boolean } = {}): Promise<Post | null> {
  const found = (await (drafts ? loadAll() : visible())).find((p) => p.summary.slug === slug);
  if (!found) return null;
  if (lang === "id") {
    const t = (await loadTranslations()).get(slug);
    if (!t) return null;
    const { tree, toc, hasAffiliate } = render(t.node);
    return {
      ...found.summary,
      title: t.title,
      excerpt: t.excerpt || found.summary.excerpt,
      seoTitle: t.seoTitle,
      seoDescription: t.seoDescription || t.excerpt || found.summary.seoDescription,
      minutes: minutesFor(plainText(t.node)),
      lang,
      tree,
      toc,
      hasAffiliate,
    };
  }
  const { tree, toc, hasAffiliate } = render(found.node);
  return { ...found.summary, lang, tree, toc, hasAffiliate };
}

/* ---------- rendering ---------- */

const markdocConfig = fields.markdoc.createMarkdocConfig({
  options: articleOptions,
  components: articleComponents,
  render: { tags: { html: "HtmlEmbed", callout: "Callout", youtube: "YouTube", button: "CtaButton", product: "AffiliateProduct" } },
});

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64) || "section";

const textOf = (n: RenderableTreeNode): string =>
  typeof n === "string" || typeof n === "number" ? String(n) : Markdoc.Tag.isTag(n) ? n.children.map(textOf).join("") : "";

function render(node: Node) {
  const tree = Markdoc.transform(node, markdocConfig);
  const toc: TocItem[] = [];
  let hasAffiliate = false;
  const used = new Map<string, number>();

  const visit = (n: RenderableTreeNode): RenderableTreeNode => {
    if (!Markdoc.Tag.isTag(n)) return n;
    n.children = n.children.map(visit);

    if (/^h[2-4]$/.test(n.name)) {
      const text = textOf(n).trim();
      const base = slugify(text);
      const count = used.get(base) ?? 0;
      used.set(base, count + 1);
      const id = count ? `${base}-${count + 1}` : base;
      n.attributes = { ...n.attributes, id };
      if (n.name !== "h4") toc.push({ id, text, level: n.name === "h2" ? 2 : 3 });
    }
    if (n.name === "AffiliateProduct" || (n.name === "CtaButton" && (n.attributes.sponsored === true || (typeof n.attributes.href === "string" && isAffiliateUrl(n.attributes.href))))) hasAffiliate = true;
    if (n.name === "a" && typeof n.attributes.href === "string" && isAffiliateUrl(n.attributes.href)) {
      hasAffiliate = true;
      n.attributes = { ...n.attributes, target: "_blank", rel: "sponsored nofollow noopener noreferrer" };
      return n;
    }
    if (n.name === "a" && typeof n.attributes.href === "string" && /^https?:\/\//.test(n.attributes.href) && !n.attributes.href.startsWith(site.url)) {
      n.attributes = { ...n.attributes, target: "_blank", rel: "noopener noreferrer" };
    }
    if (n.name === "img") n.attributes = { ...n.attributes, loading: "lazy", decoding: "async" };
    if (n.name === "table") return new Markdoc.Tag("div", { className: "article-table" }, [n]);
    return n;
  };

  const out = visit(tree);
  return { tree: out, toc, hasAffiliate };
}

/* ---------- formatting ---------- */

export const formatDate = (iso: string, lang: Lang = "en") =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString(lang === "id" ? "id-ID" : "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** Path of an article in a language. */
export const postPath = (slug: string, lang: Lang = "en") => (lang === "id" ? `/blog/${slug}/id` : `/blog/${slug}`);

/** Google Translate's proxy of the live page, for articles without a written translation. */
export const googleTranslateUrl = (slug: string) =>
  `https://${site.url.replace(/^https?:\/\//, "").replace(/\./g, "-")}.translate.goog/blog/${slug}?_x_tr_sl=en&_x_tr_tl=id&_x_tr_hl=id`;

/** Number of articles in each category, for the category tabs. */
export function countByCategory(posts: PostSummary[]) {
  const out: Partial<Record<CategoryValue, number>> = {};
  for (const p of posts) if (p.category) out[p.category] = (out[p.category] ?? 0) + 1;
  return out;
}
