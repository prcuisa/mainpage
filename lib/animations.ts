import type { Transition, Variants } from "framer-motion";

/**
 * Motion system. Every Framer Motion animation pulls from here so timing feels like
 * one hand made it. CSS mirrors these in styles/tokens.css (--ease-out, --dur-*).
 */
export const ease = {
  out: [0.22, 1, 0.36, 1] as const,
  inOut: [0.65, 0, 0.35, 1] as const,
};

export const duration = { fast: 0.25, base: 0.5, slow: 0.9 } as const;

export const spring = {
  /** Magnetic buttons and pointer-follow elements */
  magnetic: { stiffness: 220, damping: 16, mass: 0.6 },
  /** Card tilt */
  tilt: { stiffness: 150, damping: 18 },
  /** Layout indicators (nav underline, filter pill) */
  indicator: { type: "spring", stiffness: 380, damping: 32 } as Transition,
} as const;

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: duration.slow, ease: ease.out } },
};

export const stagger = (step = 0.07, delay = 0): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren: step, delayChildren: delay } },
});

/** Word rising out of a clipped line, used by SplitHeading. */
export const wordRise = (index: number, base = 0.15): Variants => ({
  hidden: { y: "105%" },
  show: { y: "0%", transition: { duration: duration.slow, delay: base + index * 0.07, ease: ease.out } },
});

/** Shared in/out for list items that enter and leave (filters, menus). */
export const listItem: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: duration.base, ease: ease.out } },
  exit: { opacity: 0, y: -8, transition: { duration: duration.fast, ease: ease.inOut } },
};
