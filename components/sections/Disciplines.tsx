"use client";
import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useReducedMotion } from "@/lib/hooks";
import { disciplines, type Discipline } from "@/config/content";
import { accentVar, cn, pad2 } from "@/lib/utils";
import { ease } from "@/lib/animations";
import { SectionHead } from "@/components/ui/SectionHead";
import { sections } from "@/config/sections";
import { Reveal } from "@/components/motion/Reveal";
import { DisciplineVisual } from "./DisciplineVisual";

const railGradient = `linear-gradient(to bottom, ${disciplines.map((x) => accentVar[x.accent]).join(", ")})`;

export function Disciplines() {
  const [active, setActive] = useState(0);
  const reduce = useReducedMotion();
  const rows = useRef<(HTMLLIElement | null)[]>([]);
  const list = useRef<HTMLOListElement>(null);
  const section = useRef<HTMLElement>(null);

  // While scrolling, the row crossing the middle of the viewport becomes active.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(Number((e.target as HTMLElement).dataset.index))),
      { rootMargin: "-48% 0px -48% 0px" }
    );
    rows.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  // Progress through the list drives the rail, the segment bars and the visual's drift.
  const { scrollYProgress: listP } = useScroll({ target: list, offset: ["start 55%", "end 50%"] });
  const progress = useSpring(listP, { stiffness: 120, damping: 24, mass: 0.4 });
  const { scrollYProgress: sectionP } = useScroll({ target: section, offset: ["start end", "end start"] });
  const visualY = useTransform(sectionP, [0, 1], reduce ? [0, 0] : [24, -24]);
  const visualRotate = useTransform(sectionP, [0, 0.5, 1], reduce ? [0, 0, 0] : [4, 0, -4]);
  const glowY = useTransform(sectionP, [0, 1], reduce ? ["0%", "0%"] : ["-20%", "40%"]);

  const d = disciplines[active];
  const accent = accentVar[d.accent];

  return (
    <section
      ref={section}
      id="disciplines"
      aria-labelledby="disciplines-h"
      className="section section-dark relative z-10 -mt-8 overflow-clip rounded-t-[2rem] bg-ink sm:rounded-t-[2.75rem]"
    >
      {/* Ambient glow that takes the colour of the active discipline */}
      <motion.div
        aria-hidden
        style={{ y: glowY, backgroundColor: accent }}
        className="pointer-events-none absolute -right-[20vw] top-0 -z-10 h-[60vw] max-h-[52rem] w-[60vw] max-w-[52rem] rounded-full opacity-[0.10] blur-[120px] transition-[background-color] duration-1000"
      />

      <div className="frame">
        <SectionHead
          id="disciplines-h"
          index="01"
          label={sections.disciplines.label}
          lines={sections.disciplines.lines}
          lede={sections.disciplines.lede}
        />

        <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
          <ol ref={list} className="relative pl-6 sm:pl-12 lg:col-span-7">
            {/* Progress rail */}
            <span aria-hidden className="absolute bottom-0 left-0 top-0 w-px bg-paper/10" />
            <motion.span
              aria-hidden
              style={{ scaleY: progress, background: railGradient }}
              className="absolute bottom-0 left-0 top-0 w-[2px] -translate-x-[0.5px] origin-top rounded-full"
            />

            {disciplines.map((item, i) => (
              <Row
                key={item.key}
                item={item}
                index={i}
                on={active === i}
                passed={i <= active}
                reduce={!!reduce}
                onEnter={() => setActive(i)}
                setRef={(el) => {
                  rows.current[i] = el;
                }}
              />
            ))}
          </ol>

          {/* Sticky visual that follows the active discipline (desktop) */}
          <div className="hidden lg:col-span-5 lg:block">
            <div className="sticky top-[calc(var(--nav-h)+3rem)]" style={{ perspective: 1200 }}>
              <motion.div style={{ y: visualY, rotateX: visualRotate }}>
                <div
                  className="relative aspect-[4/3] overflow-hidden rounded-lg border bg-ink-surface transition-[border-color,box-shadow] duration-700"
                  style={{
                    borderColor: `color-mix(in srgb, ${accent} 35%, transparent)`,
                    boxShadow: `0 30px 80px -40px color-mix(in srgb, ${accent} 55%, transparent)`,
                  }}
                >
                  <div className="bg-grid-fine absolute inset-0" aria-hidden />

                  {/* Oversized index sliding behind the schematic */}
                  <AnimatePresence initial={false}>
                    <motion.span
                      key={`n-${d.key}`}
                      aria-hidden
                      initial={reduce ? false : { y: "60%", opacity: 0 }}
                      animate={{ y: "0%", opacity: 1 }}
                      exit={reduce ? undefined : { y: "-60%", opacity: 0 }}
                      transition={{ duration: 0.7, ease: ease.out }}
                      className="pointer-events-none absolute -bottom-6 right-3 select-none font-display text-[11rem] font-semibold leading-none tracking-[-0.06em]"
                      style={{ color: "transparent", WebkitTextStroke: `1px color-mix(in srgb, ${accent} 45%, transparent)` }}
                    >
                      {d.n}
                    </motion.span>
                  </AnimatePresence>

                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.div
                      key={d.key}
                      initial={reduce ? false : { clipPath: "inset(100% 0% 0% 0%)", scale: 1.06 }}
                      animate={{ clipPath: "inset(0% 0% 0% 0%)", scale: 1 }}
                      exit={reduce ? undefined : { clipPath: "inset(0% 0% 100% 0%)", scale: 0.98, opacity: 0.4 }}
                      transition={{ duration: 0.75, ease: ease.inOut }}
                      className="absolute inset-0 p-4"
                    >
                      <DisciplineVisual d={d} className="h-full w-full" />
                    </motion.div>
                  </AnimatePresence>

                  {/* Scan line that sweeps across on every change */}
                  {!reduce && (
                    <motion.span
                      key={`scan-${d.key}`}
                      aria-hidden
                      initial={{ top: "100%", opacity: 1 }}
                      animate={{ top: "-2%", opacity: 0 }}
                      transition={{ duration: 0.8, ease: ease.inOut }}
                      className="pointer-events-none absolute inset-x-0 h-px"
                      style={{ background: accent, boxShadow: `0 0 18px 2px ${accent}` }}
                    />
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between gap-6">
                  <span className="annot flex items-center gap-2">
                    <span className="relative inline-block h-[0.72rem] overflow-hidden">
                      <AnimatePresence mode="popLayout" initial={false}>
                        <motion.span
                          key={d.n}
                          initial={reduce ? false : { y: "100%" }}
                          animate={{ y: "0%" }}
                          exit={reduce ? undefined : { y: "-100%" }}
                          transition={{ duration: 0.45, ease: ease.out }}
                          className="block"
                          style={{ color: accent }}
                        >
                          {d.n}
                        </motion.span>
                      </AnimatePresence>
                    </span>
                    / {pad2(disciplines.length)} — {d.title}
                  </span>
                  <div className="flex gap-1.5" aria-hidden>
                    {disciplines.map((x, i) => (
                      <Segment key={x.key} index={i} total={disciplines.length} progress={progress} color={accentVar[x.accent]} />
                    ))}
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** One bar in the progress strip; fills continuously as its quarter of the list scrolls past. */
function Segment({ index, total, progress, color }: { index: number; total: number; progress: MotionValue<number>; color: string }) {
  const fill = useTransform(progress, [index / total, (index + 1) / total], [0, 1], { clamp: true });
  return (
    <span className="relative h-[3px] w-8 overflow-hidden rounded-full bg-paper/15">
      <motion.span style={{ scaleX: fill, background: color }} className="absolute inset-0 origin-left rounded-full" />
    </span>
  );
}

type RowProps = {
  item: Discipline;
  index: number;
  on: boolean;
  passed: boolean;
  reduce: boolean;
  onEnter: () => void;
  setRef: (el: HTMLLIElement | null) => void;
};

function Row({ item, index, on, passed, reduce, onEnter, setRef }: RowProps) {
  const ref = useRef<HTMLLIElement | null>(null);
  const c = accentVar[item.accent];

  // Each row has its own small parallax (wide screens only): the big number drifts against the text.
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const mq = matchMedia("(min-width: 640px)");
    const update = () => setWide(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  const still = reduce || !wide;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const numY = useTransform(scrollYProgress, [0, 1], still ? [0, 0] : [28, -28]);
  const titleX = useTransform(scrollYProgress, [0.15, 0.45], still ? [0, 0] : [-24, 0], { clamp: true });

  return (
    <li
      ref={(el) => {
        ref.current = el;
        setRef(el);
      }}
      data-index={index}
      data-active={on}
      onPointerEnter={onEnter}
      style={{ ["--line-color" as string]: c }}
      className="draw-line group relative border-t hairline py-8 last:border-b sm:py-10"
    >
      {/* Wash of colour behind the active row */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-y-0 -left-6 right-0 origin-left transition-[transform,opacity] duration-700 ease-out sm:-left-12"
        style={{
          background: `linear-gradient(90deg, color-mix(in srgb, ${c} 14%, transparent), transparent 70%)`,
          transform: on ? "scaleX(1)" : "scaleX(0.2)",
          opacity: on ? 1 : 0,
        }}
      />

      {/* Node on the rail */}
      <span
        aria-hidden
        className="absolute -left-6 top-10 h-3 w-3 rounded-full border transition-all duration-500 sm:-left-12 sm:top-12"
        style={{
          borderColor: passed ? c : "rgb(var(--rgb-bg-light) / 0.25)",
          background: passed ? c : "var(--color-bg-dark)",
          boxShadow: on ? `0 0 0 5px color-mix(in srgb, ${c} 22%, transparent), 0 0 18px ${c}` : "none",
          transform: `translateX(-50%) scale(${on ? 1.25 : 1})`,
        }}
      />

      <Reveal className="relative grid grid-cols-[auto_1fr] gap-x-5 sm:gap-x-10">
        <motion.span
          style={{ y: numY, color: on ? c : undefined }}
          className={cn(
            "self-start font-display text-5xl font-medium leading-none tracking-[-0.04em] transition-colors duration-500 sm:text-7xl",
            on ? "" : "text-paper/20"
          )}
        >
          {item.n}
        </motion.span>
        <div>
          <motion.h3
            style={{ x: titleX }}
            className={cn("text-2xl font-medium transition-colors duration-500 sm:text-4xl", on ? "text-paper" : "text-paper/70")}
          >
            {item.title}
          </motion.h3>
          <p className={cn("mt-3 max-w-[44ch] transition-colors duration-500", on ? "text-paper/75" : "text-paper/50")}>{item.body}</p>
          <ul className="mt-5 flex flex-wrap gap-2" aria-label={`${item.title} topics`}>
            {item.topics.map((t, k) => (
              <li
                key={t}
                className={cn(
                  "rounded-full border px-3 py-1 font-mono text-[0.78rem] transition-[color,border-color,background-color,transform,opacity] duration-500 ease-out",
                  on ? "translate-y-0 text-paper/90" : "translate-y-1 border-transparent text-paper/40"
                )}
                style={{
                  transitionDelay: on ? `${k * 60}ms` : "0ms",
                  borderColor: on ? `color-mix(in srgb, ${c} 45%, transparent)` : undefined,
                  backgroundColor: on ? `color-mix(in srgb, ${c} 8%, transparent)` : "transparent",
                }}
              >
                <span style={{ color: c }} aria-hidden>
                  /{" "}
                </span>
                {t}
              </li>
            ))}
          </ul>
          {/* Inline visual on small screens, wiped open as it enters */}
          <Reveal variant="mask" className="mt-8 max-w-md overflow-hidden rounded-lg border hairline bg-ink-surface lg:hidden">
            <div>
              <DisciplineVisual d={item} className="h-auto w-full" />
            </div>
          </Reveal>
        </div>
      </Reveal>
    </li>
  );
}
