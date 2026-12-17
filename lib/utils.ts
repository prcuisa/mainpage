import type { Accent } from "@/config/projects";

/** Join class names, skipping falsy values. */
export function cn(...parts: (string | false | null | undefined)[]) {
  return parts.filter(Boolean).join(" ");
}

export const pad2 = (n: number) => String(n).padStart(2, "0");

/** Accent tokens as CSS values, for SVG strokes and inline styles. */
export const accentVar: Record<Accent, string> = {
  teal: "var(--color-prcuisa)",
  electric: "var(--color-electric)",
  violet: "var(--color-violet)",
  lime: "var(--color-lime)",
  coral: "var(--color-coral)",
};

/** Accent text classes, spelled out so Tailwind can see them. */
export const accentText: Record<Accent, string> = {
  teal: "text-teal",
  electric: "text-electric",
  violet: "text-violet",
  lime: "text-lime",
  coral: "text-coral",
};

export const external = { target: "_blank", rel: "noopener noreferrer" } as const;
