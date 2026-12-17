/** External profiles (content/social.json, edited from the CMS). An empty value hides the link everywhere. */
import json from "@/content/social.json";

const data = json as { cv: string; github?: string; linkedin?: string };

const orNull = (s: string | null | undefined) => (s && s.trim() ? s.trim() : null);

export const social: { cv: string; github: string | null; linkedin: string | null } = {
  cv: data.cv,
  github: orNull(data.github),
  linkedin: orNull(data.linkedin),
};

/** Short display text for a URL, e.g. "github.com/prcuisa". */
export const prettyUrl = (href: string) => href.replace(/^https?:\/\/(www\.)?/, "").replace(/\/+$/, "");

export const socialLinks = [
  { label: "CV", href: social.cv },
  { label: "GitHub", href: social.github },
  { label: "LinkedIn", href: social.linkedin },
].filter((l): l is { label: string; href: string } => Boolean(l.href));
