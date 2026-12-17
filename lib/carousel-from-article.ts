import Markdoc, { type RenderableTreeNode, type Tag } from "@markdoc/markdoc";
import { featuredProjects } from "@/config/projects";
import { site } from "@/config/site";
import { getPost, getPosts, type Post } from "./blog";
import type { Carousel, Slide } from "./carousel";
import { clip } from "./clip";

/**
 * Builds a carousel from an article, so every published article (and its Indonesian
 * translation) gets one without extra work:
 *   cover → opening line → one slide per section (steps, list or text, plus a tip) → call to action.
 */

const MAX_SLIDES = 10;

const isTag = (n: RenderableTreeNode): n is Tag => Markdoc.Tag.isTag(n);
const text = (n: RenderableTreeNode): string =>
  typeof n === "string" || typeof n === "number" ? String(n) : isTag(n) ? n.children.map(text).join("") : "";
const tidy = (s: string) => s.replace(/\s+/g, " ").trim();

/** Cut at a sentence end, or else at a clause break, so slides never stop mid-thought. */
const sentences = (s: string, max: number) => clip(tidy(s), max);

/** "**Title**: text" list items keep their lead-in as "Title: text". */
const item = (li: Tag) => sentences(text(li), 110);

type Section = { heading: string; nodes: Tag[] };

function sections(tree: RenderableTreeNode) {
  const root = isTag(tree) ? tree : null;
  const children = (root?.name === "article" ? root.children : root ? [root] : []).filter(isTag);
  const intro: Tag[] = [];
  const out: Section[] = [];
  for (const n of children) {
    if (n.name === "h2") out.push({ heading: tidy(text(n)), nodes: [] });
    else (out.length ? out[out.length - 1].nodes : intro).push(n);
  }
  return { intro, sections: out };
}

function tableRows(t: Tag): string[] {
  const rows: string[] = [];
  const walk = (n: RenderableTreeNode) => {
    if (!isTag(n)) return;
    if (n.name === "tr") {
      const cells = n.children.filter(isTag).map((c) => tidy(text(c)));
      if (cells.length >= 2 && !n.children.some((c) => isTag(c) && c.name === "th")) rows.push(`${cells[0]}: ${cells[1]}`);
      return;
    }
    n.children.forEach(walk);
  };
  walk(t);
  return rows;
}

/** The first local image in a section (a screenshot in the article), if any. */
function sectionImage(s: Section): string | undefined {
  let found: string | undefined;
  const walk = (n: RenderableTreeNode) => {
    if (found || !isTag(n)) return;
    const src = n.name === "img" ? n.attributes.src : undefined;
    if (typeof src === "string" && src.startsWith("/")) found = src;
    else n.children.forEach(walk);
  };
  s.nodes.forEach(walk);
  return found;
}

function sectionSlide(s: Section, eyebrow: string): Slide | null {
  const find = (name: string) => s.nodes.find((n) => n.name === name);
  // A section with a screenshot becomes a screenshot slide, captioned with its first paragraph.
  const image = sectionImage(s);
  if (image) {
    const para = s.nodes.find((n) => n.name === "p" && tidy(text(n)).length > 30);
    return { kind: "image", eyebrow, heading: s.heading, caption: para ? sentences(text(para), 220) : "", image };
  }
  const ol = find("ol");
  if (ol) {
    const steps = ol.children.filter(isTag).map(item).filter(Boolean);
    if (steps.length >= 2) return { kind: "steps", eyebrow, heading: s.heading, steps: steps.slice(0, 5) };
  }
  const ul = find("ul");
  if (ul) {
    const points = ul.children.filter(isTag).map(item).filter(Boolean);
    if (points.length >= 2) return { kind: "list", eyebrow, heading: s.heading, points: points.slice(0, 5) };
  }
  const table = s.nodes.find((n) => n.name === "div" && n.children.some((c) => isTag(c) && c.name === "table"));
  const rows = table ? tableRows(table) : [];
  if (rows.length >= 2) return { kind: "list", eyebrow, heading: s.heading, points: rows.slice(0, 5) };

  const para = s.nodes.find((n) => n.name === "p" && tidy(text(n)).length > 30);
  if (para) return { kind: "text", eyebrow, heading: s.heading, body: sentences(text(para), 230) };
  return null;
}

function tip(s: Section): Slide | null {
  const c = s.nodes.find((n) => n.name === "Callout");
  if (!c) return null;
  const body = sentences(text(c), 200);
  if (!body) return null;
  const tone = String(c.attributes.tone ?? "note");
  return { kind: "note", tone: tone === "warning" ? "warning" : tone === "tip" ? "tip" : "note", heading: tidy(String(c.attributes.title ?? "")), body };
}

const hashtag = (t: string) => t.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]/g, "");

export function carouselFromPost(p: Post): Carousel {
  const id = p.lang === "id";
  const path = id ? `/blog/${p.slug}/id` : `/blog/${p.slug}`;
  const host = site.url.replace(/^https?:\/\//, "");
  const project = featuredProjects.find((x) => p.tags.some((t) => t.toLowerCase() === x.name.toLowerCase() || t.toLowerCase() === x.slug));
  const { intro, sections: list } = sections(p.tree);
  const label = (i: number) => (id ? `Bagian ${String(i + 1).padStart(2, "0")}` : `Part ${String(i + 1).padStart(2, "0")}`);

  const slides: Slide[] = [{ kind: "cover", eyebrow: p.tags[0] ?? "Blog", heading: p.title, body: p.excerpt, image: p.cover }];

  const opening = intro.find((n) => n.name === "p" && tidy(text(n)).length > 60);
  if (opening) slides.push({ kind: "quote", body: sentences(text(opening), 200) });

  const middle: Slide[] = [];
  let tips = 0;
  list.forEach((s, i) => {
    const slide = sectionSlide(s, label(i));
    if (slide) middle.push(slide);
    const t = tips < 2 ? tip(s) : null;
    if (t) {
      middle.push(t);
      tips++;
    }
  });
  // Keep room for the call to action; drop tips first, then the last sections.
  const room = MAX_SLIDES - slides.length - 1;
  while (middle.length > room) {
    const i = middle.map((s) => s.kind).lastIndexOf("note");
    middle.splice(i >= 0 ? i : middle.length - 1, 1);
  }
  slides.push(...middle);

  slides.push({
    kind: "cta",
    heading: id ? "Baca artikel lengkapnya" : "Read the full article",
    body: p.title,
    link: `${host}/blog`,
    image: p.cover,
    minutes: p.minutes,
  });

  const tags = [...p.tags.map(hashtag), "prcuisa"].filter((t, i, a) => t && a.indexOf(t) === i);
  return {
    slug: id ? `blog-${p.slug}-id` : `blog-${p.slug}`,
    title: p.title,
    lang: id ? "id" : "en",
    accent: project?.accent ?? "teal",
    source: { kind: "article", slug: p.slug, path },
    label: id ? "Blog · ID" : "Blog",
    link: `${host}${path}`,
    // Screenshot slides show the app's own address in their browser frame.
    project: project ? { name: project.name, slug: project.slug, domain: project.domain, href: project.href, category: project.category, image: project.image } : undefined,
    slides,
    caption: `${p.excerpt}\n\n${id ? "Baca selengkapnya" : "Read more"}: ${host}${path}`,
    hashtags: tags,
  };
}

/** One carousel per published article and per translation. */
export async function articleCarousels() {
  const posts = await getPosts();
  const out: Carousel[] = [];
  for (const s of posts) {
    for (const lang of s.hasId ? (["en", "id"] as const) : (["en"] as const)) {
      const p = await getPost(s.slug, lang);
      if (p) out.push(carouselFromPost(p));
    }
  }
  return out;
}
