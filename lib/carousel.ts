import { cache } from "react";
import { createReader } from "@keystatic/core/reader";
import config from "../keystatic.config";
import { featuredProjects } from "@/config/projects";
import { articleCarousels } from "./carousel-from-article";

/**
 * Social carousels: the ones written in the CMS (content/carousels) and one made
 * automatically for every published article and translation. A CMS carousel linked
 * to an article replaces that article's automatic one in the same language.
 */

export const FORMATS = {
  feed: { width: 1080, height: 1350, label: "Instagram feed", ratio: "4:5" },
  story: {
    width: 1080,
    height: 1920,
    label: "TikTok · Reels · Story",
    ratio: "9:16",
  },
} as const;
export type Format = keyof typeof FORMATS;
export const isFormat = (f: string): f is Format => f in FORMATS;

/** `art` is an optional illustration, drawn without a frame at the top of the slide. */
export type Slide = { art?: string } & (
  | {
      kind: "cover";
      eyebrow: string;
      heading: string;
      body: string;
      image?: string;
    }
  | { kind: "text"; eyebrow: string; heading: string; body: string }
  | { kind: "quote"; body: string }
  | { kind: "list"; eyebrow: string; heading: string; points: string[] }
  | { kind: "steps"; eyebrow: string; heading: string; steps: string[] }
  | {
      kind: "image";
      eyebrow: string;
      heading: string;
      caption: string;
      image?: string;
    }
  | { kind: "stat"; value: string; label: string; body: string }
  | {
      kind: "note";
      tone: "note" | "tip" | "warning";
      heading: string;
      body: string;
    }
  | {
      kind: "cta";
      heading: string;
      body: string;
      link: string;
      image?: string;
      minutes?: number;
    }
);

export type Carousel = {
  slug: string;
  title: string;
  lang: "id" | "en";
  accent: string;
  source: { kind: "studio" } | { kind: "article"; slug: string; path: string };
  /** Small label in the slide header, e.g. "Blog" or the project's domain. */
  label: string;
  /** Link added to the caption. */
  link?: string;
  project?: {
    name: string;
    slug: string;
    domain: string;
    href: string;
    category: string;
    image?: string;
  };
  slides: Slide[];
  caption: string;
  hashtags: string[];
  /** LinkedIn post text, copied as written (optional, studio carousels only). */
  linkedin?: string;
  /** Story for the Gemini video prompt, written in the CMS (optional). */
  videoIdea?: string;
};

const reader = createReader(process.cwd(), config);

const studioCarousels = cache(async () => {
  const entries = await reader.collections.carousels.all();
  return entries.map(({ slug, entry: e }) => {
    const p = featuredProjects.find((x) => x.slug === e.project);
    const project = p
      ? {
          name: p.name,
          slug: p.slug,
          domain: p.domain,
          href: p.href,
          category: p.category,
          image: p.image,
        }
      : undefined;
    const slides = e.slides.map((b): Slide => {
      const v = b.value as Record<string, unknown>;
      const str = (k: string) =>
        typeof v[k] === "string" ? (v[k] as string).trim() : "";
      const arr = (k: string) =>
        ((v[k] as string[] | undefined) ?? [])
          .map((s) => s.trim())
          .filter(Boolean);
      const art = str("art");
      const slide = ((): Slide => {
        switch (b.discriminant) {
          case "cover":
            return {
              kind: "cover",
              eyebrow: str("eyebrow") || project?.category || "",
              heading: str("heading"),
              body: str("body"),
              image: str("image") || project?.image,
            };
          case "text":
            return {
              kind: "text",
              eyebrow: str("eyebrow"),
              heading: str("heading"),
              body: str("body"),
            };
          case "quote":
            return { kind: "quote", body: str("body") };
          case "list":
            return {
              kind: "list",
              eyebrow: str("eyebrow"),
              heading: str("heading"),
              points: arr("points"),
            };
          case "steps":
            return {
              kind: "steps",
              eyebrow: str("eyebrow"),
              heading: str("heading"),
              steps: arr("steps"),
            };
          case "image":
            return {
              kind: "image",
              eyebrow: str("eyebrow"),
              heading: str("heading"),
              caption: str("caption"),
              image: str("image") || project?.image,
            };
          case "stat":
            return {
              kind: "stat",
              value: str("value"),
              label: str("label"),
              body: str("body"),
            };
          case "note": {
            const tone = str("tone");
            return {
              kind: "note",
              tone: tone === "tip" || tone === "warning" ? tone : "note",
              heading: str("heading"),
              body: str("body"),
            };
          }
          default:
            return {
              kind: "cta",
              heading: str("heading"),
              body: str("body"),
              link: str("link") || project?.domain || "prcuisa.com",
              image: project?.image,
            };
        }
      })();
      return art ? { ...slide, art } : slide;
    });
    const carousel: Carousel = {
      slug,
      title: e.title,
      lang: e.lang === "en" ? "en" : "id",
      accent: e.accent || p?.accent || "teal",
      source: { kind: "studio" },
      label: project?.domain ?? "prcuisa.com",
      link: project?.domain,
      project,
      slides,
      caption: e.caption.trim(),
      hashtags: e.hashtags
        .map((h) => h.replace(/^#/, "").trim())
        .filter(Boolean),
      linkedin: (e.linkedin ?? "").trim() || undefined,
      videoIdea: e.videoIdea.trim() || undefined,
    };
    return {
      carousel,
      replaces: e.article ? `${e.article}:${carousel.lang}` : null,
    };
  });
});

export const getCarousels = cache(async (): Promise<Carousel[]> => {
  const [studio, auto] = await Promise.all([
    studioCarousels(),
    articleCarousels(),
  ]);
  const replaced = new Set(studio.map((s) => s.replaces).filter(Boolean));
  const kept = auto.filter(
    (c) =>
      c.source.kind === "article" &&
      !replaced.has(`${c.source.slug}:${c.lang}`),
  );
  return [
    ...studio
      .map((s) => s.carousel)
      .sort((a, b) => a.title.localeCompare(b.title)),
    ...kept,
  ];
});

export async function getCarousel(slug: string) {
  return (await getCarousels()).find((c) => c.slug === slug);
}

/** The caption as it should be pasted: text, link, hashtags. */
export function fullCaption(c: Carousel) {
  const link =
    c.link && c.source.kind === "studio"
      ? `\n\n${c.lang === "id" ? "Coba di" : "Try it at"} ${c.link}`
      : "";
  const tags = c.hashtags.length
    ? `\n\n${c.hashtags.map((h) => `#${h}`).join(" ")}`
    : "";
  return `${c.caption}${link}${tags}`.trim();
}

/** Versioned per deploy, so a cached slide from an older deploy is never shown. */
export const slidePath = (slug: string, format: Format, n: number) =>
  `/social/${slug}/${format}/${n}?v=${process.env.SLIDE_VERSION}`;

/** A Studio page. With GitHub storage Keystatic's routes live under /keystatic/branch/<branch>. */
export const studioHref = (path: string) =>
  config.storage.kind === "github"
    ? `/keystatic/branch/main/${path}`
    : `/keystatic/${path}`;
