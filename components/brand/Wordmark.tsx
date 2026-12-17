"use client";
import { useReducedMotion } from "@/lib/hooks";
import { motion, type Variants } from "framer-motion";
import { WORDMARK_LETTERS, WORDMARK_VIEWBOX } from "./wordmark-paths";
import { ease } from "@/lib/animations";

type Props = {
  className?: string;
  /** "rise": letters slide up on mount (needs a motion parent driving the variants). "none": static. */
  intro?: "rise" | "none";
  /** Seconds before the intro starts. */
  delay?: number;
  /** Idle drawing loop; value = stroke width in wordmark units. */
  draw?: number;
  /** Seconds before the idle loop starts; letters are staggered from here. */
  drawDelay?: number;
};

const letter = (i: number, delay: number): Variants => ({
  hidden: { y: 220 },
  show: { y: 0, transition: { duration: 0.8, delay: delay + i * 0.05, ease: ease.out } },
  // Resting state after the intro: same position, no delay, so hover-out settles immediately.
  rest: { y: 0, transition: { duration: 0.3, ease: ease.out } },
  // Hover: a small wave runs through the letters.
  hover: { y: [0, -26, 0], transition: { duration: 0.5, delay: i * 0.035, ease: ease.inOut } },
});

/** PRCUISA custom lettering as inline SVG (one path per letter), in currentColor. */
export function Wordmark({ className = "", intro = "rise", delay = 0, draw, drawDelay = 0 }: Props) {
  const reduce = useReducedMotion();
  return (
    <svg viewBox={WORDMARK_VIEWBOX} className={className} aria-hidden fill="currentColor" fillRule="evenodd" overflow="visible">
      {WORDMARK_LETTERS.map((l, i) => (
        <motion.path
          key={l.char}
          d={l.d}
          variants={reduce || intro === "none" ? undefined : letter(i, delay)}
          {...(draw
            ? {
                stroke: "currentColor",
                strokeWidth: draw,
                strokeLinejoin: "round" as const,
                pathLength: 1,
                className: "draw-loop",
                style: { ["--draw-delay" as string]: `${drawDelay + i * 0.12}s` },
              }
            : {})}
        />
      ))}
    </svg>
  );
}
