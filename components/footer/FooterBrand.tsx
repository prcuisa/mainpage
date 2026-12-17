"use client";
import { useReducedMotion } from "@/lib/hooks";
import { useState } from "react";
import { motion } from "framer-motion";
import { WORDMARK_LETTERS, WORDMARK_VIEWBOX } from "@/components/brand/wordmark-paths";
import { Logo } from "@/components/brand/Logo";
import { Wordmark } from "@/components/brand/Wordmark";
import { ease } from "@/lib/animations";

/**
 * Footer mark + wordmark, animated like the navbar lockup:
 * - In view: the mark spins in and the letters rise.
 * - Idle: mark and letters keep "drawing" themselves (outline 0→100%, then fill), staggered.
 * - Hover: the mark turns a sixth and glows, its gradient sweeps, the letters wave; press tilts it back.
 */
export function FooterLockup() {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(false);
  return (
    <motion.div
      initial={reduce ? false : "hidden"}
      whileInView={shown ? "rest" : "show"}
      whileHover={reduce ? undefined : "hover"}
      viewport={{ once: true, margin: "-10% 0px" }}
      // After the entrance, rest without its delays so hover-out settles at once.
      onAnimationComplete={(v) => v === "show" && setShown(true)}
      className="draw-host group inline-flex cursor-pointer items-center gap-4"
    >
      <motion.span
        className="block transition-[filter] duration-500 group-hover:drop-shadow-[0_0_24px_rgb(0_229_255/0.45)]"
        whileTap={reduce ? undefined : { scale: 0.92 }}
        variants={{
          hidden: { rotate: -180, scale: 0.5, opacity: 0 },
          show: { rotate: 0, scale: 1, opacity: 1, transition: { duration: 1.1, ease: ease.out } },
          rest: { rotate: 0, scale: 1, opacity: 1, transition: { type: "spring", stiffness: 140, damping: 14 } },
          hover: { rotate: 60, scale: 1.06, transition: { type: "spring", stiffness: 140, damping: 12 } },
        }}
      >
        <Logo className="h-14 w-14" animated draw={7} />
      </motion.span>
      <Wordmark className="h-5 w-auto text-paper" delay={0.3} draw={9} drawDelay={0.3} />
      <span className="sr-only">PRCUISA</span>
    </motion.div>
  );
}

/**
 * Oversized footer wordmark in the custom lettering. Idle: each letter's outline keeps
 * drawing from 0 to 100% and its fill breathes up, staggered across the word.
 * Hovering a letter lifts it and lights it fully.
 */
export function FooterWordmark() {
  const reduce = useReducedMotion();
  return (
    <svg
      viewBox={WORDMARK_VIEWBOX}
      className="block h-auto w-full overflow-visible"
      aria-hidden
      fillRule="evenodd"
      style={{ ["--draw-stroke-rest" as string]: 0.55, ["--draw-ghost" as string]: 0.04, ["--draw-peak" as string]: 0.3, ["--draw-dur" as string]: "10s" }}
    >
      <defs>
        <linearGradient id="fwm" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style={{ stopColor: "var(--logo-start)" }} />
          <stop offset="1" style={{ stopColor: "var(--color-prcuisa)" }} />
        </linearGradient>
      </defs>
      {WORDMARK_LETTERS.map((l, i) => (
        <motion.path
          key={l.char}
          d={l.d}
          fill="url(#fwm)"
          stroke="var(--color-electric)"
          strokeWidth={1.6}
          strokeLinejoin="round"
          pathLength={1}
          className="draw-loop cursor-default [--draw-peak:0.3] hover:[--draw-peak:1]"
          style={{ ["--draw-delay" as string]: `${i * 0.18}s` }}
          whileHover={reduce ? undefined : { y: -14, transition: { type: "spring", stiffness: 300, damping: 18 } }}
        />
      ))}
    </svg>
  );
}
