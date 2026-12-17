"use client";
import { useReducedMotion } from "@/lib/hooks";
import { useEffect, useId, useState } from "react";
import { motion } from "framer-motion";
import { LOGO_PATH } from "./logo-path";
import { Wordmark } from "./Wordmark";
import { ease } from "@/lib/animations";
import { useIntroDelay } from "@/lib/intro";

/** Fixed colour sets; by default the mark follows the theme via --logo-start / --logo-end. */
const tones = {
  dark: ["#00E5FF", "#FFFFFF"],
  light: ["#009AA5", "#434242"],
} as const;

type Props = {
  className?: string;
  tone?: keyof typeof tones;
  title?: string;
  /** Gradient sweeps when a motion parent enters its "hover" state. */
  animated?: boolean;
  /** Idle drawing loop (outline traces, then fills). Value = stroke width in mark units. */
  draw?: number;
  /** Seconds before the idle loop starts. */
  drawDelay?: number;
};

/** The official PRCUISA mark. Decorative by default; pass `title` to expose it. */
export function Logo({ className = "", tone, title, animated = false, draw, drawDelay = 0 }: Props) {
  const id = useId().replace(/:/g, "");
  const start = tone ? tones[tone][0] : "var(--logo-start)";
  const end = tone ? tones[tone][1] : "var(--logo-end)";
  return (
    <svg viewBox="0 0 512 512" overflow="visible" className={className} role={title ? "img" : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
      <defs>
        <linearGradient id={`lg${id}`} x1="0.18" y1="0.12" x2="0.86" y2="0.9">
          <motion.stop
            style={{ stopColor: start }}
            offset={0.35}
            variants={animated ? { hover: { offset: [0.35, 0.75, 0.35], transition: { duration: 0.9, ease: ease.inOut } } } : undefined}
          />
          <motion.stop
            style={{ stopColor: end }}
            offset={0.72}
            variants={animated ? { hover: { offset: [0.72, 1, 0.72], transition: { duration: 0.9, ease: ease.inOut } } } : undefined}
          />
        </linearGradient>
      </defs>
      <path
        fill={`url(#lg${id})`}
        fillRule="evenodd"
        d={LOGO_PATH}
        {...(draw
          ? {
              stroke: `url(#lg${id})`,
              strokeWidth: draw,
              strokeLinejoin: "round" as const,
              pathLength: 1,
              className: "draw-loop",
              style: { ["--draw-delay" as string]: `${drawDelay}s` },
            }
          : {})}
      />
    </svg>
  );
}

/**
 * Mark + custom wordmark.
 * - On load: the mark spins in and the letters rise.
 * - Idle: mark and letters keep "drawing" themselves (outline 0→100%, then fill), staggered.
 * - Hover: the mark turns a sixth of a revolution, its gradient sweeps, the letters wave and show fully.
 */
export function Lockup({ tone, className = "", delay = 0.35 }: { tone?: keyof typeof tones; className?: string; delay?: number }) {
  const reduce = useReducedMotion();
  const intro = useIntroDelay();
  const d = delay + intro;
  const [ready, setReady] = useState(false);
  // Switch to the delay-free resting variant once the intro has played.
  useEffect(() => {
    const t = setTimeout(() => setReady(true), (d + 1.4) * 1000);
    return () => clearTimeout(t);
  }, [d]);
  return (
    <motion.span
      initial={reduce ? false : "hidden"}
      animate={ready ? "rest" : "show"}
      whileHover={reduce ? undefined : "hover"}
      className={`draw-host inline-flex items-center gap-2.5 ${className}`}
    >
      <motion.span
        className="block"
        variants={{
          hidden: { rotate: -120, scale: 0.4, opacity: 0 },
          show: { rotate: 0, scale: 1, opacity: 1, transition: { duration: 0.9, delay: d, ease: ease.out } },
          rest: { rotate: 0, scale: 1, opacity: 1, transition: { type: "spring", stiffness: 160, damping: 16 } },
          hover: { rotate: 60, transition: { type: "spring", stiffness: 160, damping: 14 } },
        }}
      >
        <Logo className="h-7 w-7 shrink-0" tone={tone} animated draw={12} drawDelay={delay + 0.6} />
      </motion.span>
      <Wordmark className="h-[0.95rem] w-auto" delay={d + 0.15} draw={11} drawDelay={delay + 0.9} />
      <span className="sr-only">PRCUISA</span>
    </motion.span>
  );
}
