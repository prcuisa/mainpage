import { cache } from "react";
import { createReader } from "@keystatic/core/reader";
import config from "../keystatic.config";

/** The content calendar (Studio → Social → Content calendar), sorted by date and grouped by week. */

export type CalendarItem = {
  date: string;
  title: string;
  type: "article" | "social";
  pillar: string;
  status: "idea" | "writing" | "ready" | "posted";
  keyword?: string;
  affiliate?: string;
  notes?: string;
  /** Carousel to share for this slot: a Studio carousel, or the article's automatic one. */
  carousel?: string;
  article?: string;
};

const reader = createReader(process.cwd(), config);

export const getCalendar = cache(async () => {
  const data = await reader.singletons.calendar.read();
  const items: CalendarItem[] = (data?.items ?? [])
    .filter((i) => i.date && i.title)
    .map((i) => ({
      date: i.date!,
      title: i.title,
      type: i.type === "social" ? ("social" as const) : ("article" as const),
      pillar: i.pillar,
      status: (["idea", "writing", "ready", "posted"] as const).find((s) => s === i.status) ?? "idea",
      keyword: i.keyword || undefined,
      affiliate: i.affiliate || undefined,
      notes: i.notes || undefined,
      carousel: i.carousel || (i.article ? `blog-${i.article}` : undefined),
      article: i.article || undefined,
    }))
    .sort((a, b) => a.date.localeCompare(b.date));

  // Weeks start on Monday.
  const weeks = new Map<string, CalendarItem[]>();
  for (const it of items) {
    const d = new Date(`${it.date}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
    const key = d.toISOString().slice(0, 10);
    weeks.set(key, [...(weeks.get(key) ?? []), it]);
  }
  return [...weeks.entries()].map(([start, list]) => ({ start, items: list }));
});
