/** Section labels, headings and intros (content/sections.json, edited from the CMS). */
import json from "@/content/sections.json";

type Head = { label: string; heading?: string; lede?: string };
const data = json as {
  philosophy: Head;
  disciplines: Head;
  projects: Head;
  experiments: Head;
  process: Head;
  about: { label: string };
  donation: Head & { points?: string[] };
};

/** A heading is written one line per row in the CMS. */
const lines = (s: string) => s.split("\n").map((l) => l.trim()).filter(Boolean);

const head = (s: { label: string; heading?: string; lede?: string }) => ({
  label: s.label,
  lines: lines(s.heading ?? ""),
  lede: s.lede ?? "",
});

export const sections = {
  philosophy: head(data.philosophy),
  disciplines: head(data.disciplines),
  projects: head(data.projects),
  experiments: head(data.experiments),
  process: head(data.process),
  about: { label: data.about.label },
  donation: { ...head(data.donation), points: (data.donation.points ?? []).filter(Boolean) },
};
