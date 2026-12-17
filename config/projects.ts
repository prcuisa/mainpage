/**
 * Project registry. The data lives in content/projects.json and content/experiments.json,
 * edited from the CMS at /keystatic; this file types and shapes it.
 *
 * Rules (keep them when editing):
 * - Descriptions come from each live site's own landing copy or the owner's brief. No invented features or metrics.
 * - `image` stays undefined until a real screenshot exists in /public/assets/projects.
 *   Cards then show a labelled placeholder plate, never a fake screenshot.
 * - `repo` is set only for public repositories under github.com/prcuisa.
 */
import projectsJson from "@/content/projects.json";
import experimentsJson from "@/content/experiments.json";

export type Accent = "teal" | "electric" | "violet" | "lime" | "coral";

/** Maturity, from least to most mature. Drives badges and the experiments legend. */
export const maturity = {
  exploring: { label: "Exploring", step: 1, hint: "Early exploration; may change, pause or move" },
  experiment: { label: "Experiment", step: 2, hint: "Built to learn; may be unfinished" },
  prototype: { label: "Prototype", step: 3, hint: "Working, still changing" },
  live: { label: "Live", step: 4, hint: "Deployed and maintained" },
} as const;
export type Maturity = keyof typeof maturity;

export type Project = {
  slug: string;
  name: string;
  domain: string;
  href: string;
  category: string;
  summary: string;
  status: Maturity;
  accent: Accent;
  /** Layout weight in the editorial grid. */
  size: "wide" | "narrow" | "half" | "full";
  repo?: string;
  image?: string; // e.g. "/assets/projects/cashflow.webp" (1600x1000)
  /** Project page (/projects/[slug]) */
  seoTitle: string;
  seoDescription: string; // ~150 characters
  keywords: string[];
  platforms: string;
  /** What the app does, taken only from its own screens. */
  highlights: string[];
  /** UI tour on the project page: real screenshots, in order. */
  screens: Screen[];
};

export type Screen = {
  image: string;
  title: string;
  caption: string;
  device: "desktop" | "mobile";
  /** Phone status-bar colours, matched to the screenshot on the server (app/projects/[slug]). */
  bar?: { bg: string; fg: string };
};

const opt = (s: string | null | undefined) => (s && s.trim() ? s.trim() : undefined);

/* The CMS leaves out fields that are empty, so every optional value may be missing. */
type ProjectEntry = Omit<Project, "status" | "accent" | "size" | "repo" | "image" | "seoTitle" | "seoDescription" | "keywords" | "highlights" | "platforms" | "screens"> & {
  status: string;
  accent: string;
  size: string;
  repo?: string;
  image?: string | null;
  seoTitle?: string;
  seoDescription?: string;
  keywords?: string[];
  highlights?: string[];
  platforms?: string;
  screens?: { image?: string | null; title?: string; caption?: string; device?: string }[];
};
type ExperimentEntry = { slug: string; name: string; category: string; status: string; note: string; year?: string; stack?: string; demo?: string; repo?: string; hidden?: boolean };
const projectsData = projectsJson as { items: ProjectEntry[] };
const experimentsData = experimentsJson as { items: ExperimentEntry[] };

export const featuredProjects: Project[] = projectsData.items.map((p) => ({
  slug: p.slug,
  name: p.name,
  domain: p.domain,
  href: p.href,
  category: p.category,
  summary: p.summary,
  status: p.status as Maturity,
  accent: p.accent as Accent,
  size: p.size as Project["size"],
  repo: opt(p.repo),
  image: opt(p.image),
  seoTitle: opt(p.seoTitle) ?? `${p.name} — ${p.category}`,
  seoDescription: opt(p.seoDescription) ?? p.summary,
  keywords: (p.keywords ?? []).filter(Boolean),
  platforms: p.platforms ?? "",
  highlights: (p.highlights ?? []).filter(Boolean),
  screens: (p.screens ?? []).flatMap((s): Screen[] => {
    const image = opt(s.image);
    return image ? [{ image, title: opt(s.title) ?? p.name, caption: opt(s.caption) ?? "", device: s.device === "mobile" ? "mobile" : "desktop" }] : [];
  }),
}));

/* ------------------------------------------------------------------ */
/* Experiments & labs                                                  */
/* ------------------------------------------------------------------ */

/** Fixed list: each category has its own glyph (components/experiments/CategoryGlyph.tsx). */
export const experimentCategories = ["Games", "Web", "AI", "Web3", "Automation", "Hardware & IoT", "Utilities"] as const;
export type ExperimentCategory = (typeof experimentCategories)[number];

export type Experiment = {
  slug: string;
  name: string;
  category: ExperimentCategory;
  status: Maturity;
  note: string;
  year?: string;
  stack?: string;
  demo?: string;
  repo?: string;
};

/** Shown on the site: entries ticked "Hide on the website" in the CMS are left out. */
export const experiments: Experiment[] = experimentsData.items.filter((e) => !e.hidden).map((e) => ({
  slug: e.slug,
  name: e.name,
  category: e.category as ExperimentCategory,
  status: e.status as Maturity,
  note: e.note,
  year: opt(e.year),
  stack: opt(e.stack),
  demo: opt(e.demo),
  repo: opt(e.repo),
}));

/** Every entry, hidden ones included (for the CMS dashboard). */
export const allExperiments = experimentsData.items;
