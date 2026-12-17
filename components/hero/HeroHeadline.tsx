"use client";
import { useReducedMotion } from "@/lib/hooks";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { site } from "@/config/site";
import { wordRise } from "@/lib/animations";

type Props = { delay?: number; className?: string };

const TYPE_MS = 70; // per character typed
const DELETE_MS = 38; // per character deleted
const HOLD_MS = 2200; // pause on a finished word
const GAP_MS = 380; // pause on an empty slot before typing

/**
 * Hero headline. Line one rises in word by word; line two ends in a typed word that
 * deletes and retypes through `site.heroTyping.words`.
 * - Screen readers get one stable sentence (aria-label), never the typing.
 * - SSR and reduced motion show the first word in full, so nothing shifts or flashes.
 */
export function HeroHeadline({ delay = 0.25, className = "" }: Props) {
  const reduce = useReducedMotion();
  const { lead, words } = site.heroTyping;
  const [index, setIndex] = useState(0);
  const [text, setText] = useState<string>(words[0]);
  const [phase, setPhase] = useState<"idle" | "hold" | "delete" | "type">("idle");

  const line1 = site.headline[0].split(" ");
  const leadWords = lead.split(" ");
  // Typing begins once the rising intro has finished.
  const introMs = (delay + (line1.length + leadWords.length) * 0.07 + 0.9) * 1000;

  useEffect(() => {
    if (reduce) return;
    const t = setTimeout(() => setPhase("hold"), introMs);
    return () => clearTimeout(t);
  }, [reduce, introMs]);

  useEffect(() => {
    if (reduce || phase === "idle") return;
    const word = words[index];
    let t: ReturnType<typeof setTimeout>;
    if (phase === "hold") {
      t = setTimeout(() => setPhase("delete"), HOLD_MS);
    } else if (phase === "delete") {
      if (text.length > 0) t = setTimeout(() => setText(text.slice(0, -1)), DELETE_MS);
      else
        t = setTimeout(() => {
          setIndex((i) => (i + 1) % words.length);
          setPhase("type");
        }, GAP_MS);
    } else {
      if (text.length < word.length) t = setTimeout(() => setText(word.slice(0, text.length + 1)), TYPE_MS);
      else t = setTimeout(() => setPhase("hold"), 0);
    }
    return () => clearTimeout(t);
  }, [phase, text, index, words, reduce]);

  let i = 0;
  const rise = (w: string) => {
    const idx = i++;
    return (
      <motion.span key={`${w}-${idx}`} className="mr-[0.22em] inline-block" variants={wordRise(idx, delay)}>
        {w}
      </motion.span>
    );
  };

  return (
    <h1 id="hero-h" className={className} aria-label={`${site.headline[0]} ${lead} ${words[0]}.`}>
      <motion.span initial={reduce ? false : "hidden"} animate="show" className="block" aria-hidden>
        <span className="block overflow-hidden pb-[0.08em]">{line1.map(rise)}</span>
        <span className="block overflow-hidden pb-[0.08em]">
          {leadWords.map(rise)}
          {/* On phones the typed word always takes its own line, so the headline height never changes between words. */}
          <motion.span className="block whitespace-nowrap sm:inline-block" variants={wordRise(i++, delay)}>
            <span className="text-electric">{text}</span>
            {!reduce ? (
              <span
                className={`ml-[0.04em] inline-block h-[0.82em] w-[0.07em] translate-y-[0.08em] bg-electric align-baseline ${
                  phase === "hold" || phase === "idle" ? "animate-caret" : ""
                }`}
              />
            ) : null}
            <span>.</span>
          </motion.span>
        </span>
      </motion.span>
    </h1>
  );
}
