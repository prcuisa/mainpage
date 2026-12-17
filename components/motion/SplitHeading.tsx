"use client";
import { useReducedMotion } from "@/lib/hooks";
import { motion } from "framer-motion";
import type { ElementType } from "react";
import { wordRise } from "@/lib/animations";

type Props = {
  lines: string[];
  as?: ElementType;
  className?: string;
  /** Animate on mount (hero) instead of when scrolled into view. */
  immediate?: boolean;
  id?: string;
  /** Seconds before the first word starts. */
  delay?: number;
};

/** Headline reveal: each word rises out of a clipped line, staggered. */
export function SplitHeading({ lines, as: Tag = "h2", className, immediate, id, delay = 0.15 }: Props) {
  const reduce = useReducedMotion();
  let i = 0;
  const trigger = immediate ? { animate: "show" } : { whileInView: "show", viewport: { once: true, margin: "-10% 0px" } };
  return (
    <Tag id={id} className={className} aria-label={lines.join(" ")}>
      <motion.span initial={reduce ? false : "hidden"} {...trigger} className="block" aria-hidden>
        {lines.map((line) => (
          <span key={line} className="block overflow-hidden pb-[0.08em]">
            {line.split(" ").map((word) => {
              const idx = i++;
              return (
                <motion.span
                  key={`${word}-${idx}`}
                  className="mr-[0.22em] inline-block"
                  variants={wordRise(idx, delay)}
                >
                  {word}
                </motion.span>
              );
            })}
          </span>
        ))}
      </motion.span>
    </Tag>
  );
}
