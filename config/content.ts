/** Disciplines, process and philosophy layers (content/*.json, edited from the CMS). */
import type { Accent } from "./projects";
import { pad2 } from "@/lib/utils";
import disciplinesJson from "@/content/disciplines.json";
import processJson from "@/content/process.json";
import philosophyJson from "@/content/philosophy.json";

/* The CMS leaves out fields that are empty, so optional values may be missing. */
const disciplinesData = disciplinesJson as { items: { key: string; title: string; body?: string; topics?: string[]; accent: string }[] };
const processData = processJson as { items: { title: string; body?: string; detail?: string }[] };
const philosophyData = philosophyJson as { layers: { key: string; label: string; note?: string; accent: string }[] };

export type DisciplineKey = "software" | "hardware" | "automation" | "research";

export type Discipline = {
  n: string;
  /** Picks the schematic drawn for this discipline. */
  key: DisciplineKey;
  title: string;
  body: string;
  topics: string[];
  accent: Accent;
};

export const disciplines: Discipline[] = disciplinesData.items.map((d, i) => ({
  n: pad2(i + 1),
  key: d.key as DisciplineKey,
  title: d.title,
  body: d.body ?? "",
  topics: (d.topics ?? []).filter(Boolean),
  accent: d.accent as Accent,
}));

export const process = processData.items.map((s, i) => ({ n: pad2(i + 1), title: s.title, body: s.body ?? "", detail: s.detail ?? "" }));

/** Layers used by the "Built beyond the screen" visual, top to bottom. */
export const stackLayers = philosophyData.layers.map((l) => ({
  key: l.key,
  label: l.label,
  note: l.note ?? "",
  accent: l.accent as Accent,
}));
