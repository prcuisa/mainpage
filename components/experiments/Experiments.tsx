"use client";
import { useMemo, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";
import { ArrowUpRight, Github, Plus } from "lucide-react";
import { experimentCategories, experiments, maturity, type Experiment, type ExperimentCategory } from "@/config/projects";
import { useFinePointer, useReducedMotion } from "@/lib/hooks";
import { ease, listItem, spring } from "@/lib/animations";
import { cn, external, pad2 } from "@/lib/utils";
import { SectionHead } from "@/components/ui/SectionHead";
import { sections } from "@/config/sections";
import { Status } from "@/components/ui/Status";
import { CategoryGlyph } from "./CategoryGlyph";

type Filter = "All" | ExperimentCategory;

export function Experiments() {
  const [filter, setFilter] = useState<Filter>("All");
  const [open, setOpen] = useState<string | null>(null);
  const [hover, setHover] = useState<Experiment | null>(null);
  const reduce = useReducedMotion();
  const fine = useFinePointer();

  // Floating preview follows the pointer on desktop.
  const x = useSpring(useMotionValue(0), { stiffness: 300, damping: 30 });
  const y = useSpring(useMotionValue(0), { stiffness: 300, damping: 30 });

  const counts = useMemo(() => {
    const m = new Map<Filter, number>([["All", experiments.length]]);
    experiments.forEach((e) => m.set(e.category, (m.get(e.category) ?? 0) + 1));
    return m;
  }, []);
  const filters: Filter[] = ["All", ...experimentCategories.filter((c) => counts.get(c))];
  const list = filter === "All" ? experiments : experiments.filter((e) => e.category === filter);

  return (
    <section
      id="experiments"
      aria-labelledby="experiments-h"
      className="section section-dark relative overflow-hidden bg-ink"
      onPointerMove={(e) => {
        if (!fine) return;
        x.set(e.clientX + 24);
        y.set(e.clientY - 80);
      }}
    >
      {/* Experimental backdrop: offset grid + oversized index text */}
      <div aria-hidden className="bg-grid pointer-events-none absolute inset-0 -z-10 rotate-[-4deg] scale-125 opacity-40" />
      <p aria-hidden className="pointer-events-none absolute -right-6 top-24 -z-10 select-none font-display text-[22vw] font-semibold leading-none tracking-[-0.06em] text-paper/[0.025]">
        LAB
      </p>

      <div className="frame">
        <SectionHead
          id="experiments-h"
          index="03"
          label={sections.experiments.label}
          lines={sections.experiments.lines}
          lede={sections.experiments.lede}
        />

        {/* Filters + legend */}
        <div className="mb-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div role="group" aria-label="Filter experiments by category" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
            {filters.map((f) => {
              const on = filter === f;
              return (
                <button
                  key={f}
                  type="button"
                  aria-pressed={on}
                  onClick={() => {
                    setFilter(f);
                    setOpen(null);
                  }}
                  className={cn(
                    "chip relative isolate shrink-0 border-paper/15",
                    on ? "border-transparent text-ink" : "text-paper/70 hover:border-paper/40 hover:text-paper"
                  )}
                >
                  {on ? <motion.span layoutId="exp-filter" transition={spring.indicator} className="absolute inset-0 -z-10 rounded-full bg-lime" /> : null}
                  {f}
                  <span className={cn("font-mono text-[0.68rem]", on ? "text-ink/60" : "text-paper/40")}>{counts.get(f)}</span>
                </button>
              );
            })}
          </div>
          <dl className="flex flex-wrap gap-x-5 gap-y-2" aria-label="Maturity legend">
            {(Object.keys(maturity) as (keyof typeof maturity)[]).reverse().map((k) => (
              <div key={k} className="flex items-center gap-2">
                <dt>
                  <Status status={k} />
                </dt>
                <dd className="sr-only">{maturity[k].hint}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Index */}
        <div className="border-t border-paper/15">
          <div className="hidden grid-cols-[3rem_minmax(0,2.2fr)_minmax(0,1fr)_minmax(0,1fr)_4rem_9rem_2.5rem] gap-4 border-b border-paper/10 py-3 font-mono text-[0.68rem] uppercase tracking-[0.08em] text-paper/40 md:grid" aria-hidden>
            <span>No.</span>
            <span>Name</span>
            <span>Category</span>
            <span>Stack</span>
            <span>Year</span>
            <span>Status</span>
            <span />
          </div>
          <motion.ul layout={!reduce} aria-live="polite">
            <AnimatePresence initial={false} mode="popLayout">
              {list.map((e, i) => {
                const isOpen = open === e.slug;
                const panel = `exp-${e.slug}`;
                return (
                  <motion.li
                    key={e.slug}
                    layout={!reduce}
                    variants={listItem}
                    initial={reduce ? false : "hidden"}
                    animate="show"
                    exit={reduce ? undefined : "exit"}
                    className="border-b border-paper/10"
                    onPointerEnter={() => setHover(e)}
                    onPointerLeave={() => setHover(null)}
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panel}
                      onClick={() => setOpen(isOpen ? null : e.slug)}
                      className="group grid w-full grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-4 py-5 text-left transition-colors duration-300 hover:bg-paper/[0.03] md:grid-cols-[3rem_minmax(0,2.2fr)_minmax(0,1fr)_minmax(0,1fr)_4rem_9rem_2.5rem]"
                    >
                      <span className="font-mono text-xs text-paper/40">{pad2(i + 1)}</span>
                      <span className="min-w-0">
                        <span className="block truncate font-display text-lg font-medium transition-transform duration-500 ease-out group-hover:translate-x-1.5 sm:text-xl">
                          {e.name}
                        </span>
                        <span className="mt-1 block font-mono text-[0.7rem] text-paper/45 md:hidden">
                          {e.category} · {maturity[e.status].label}
                        </span>
                      </span>
                      <span className="hidden text-sm text-paper/60 md:block">{e.category}</span>
                      <span className="hidden truncate font-mono text-xs text-paper/50 md:block">{e.stack ?? "—"}</span>
                      <span className="hidden font-mono text-xs text-paper/50 md:block">{e.year ?? "—"}</span>
                      <span className="hidden md:block">
                        <Status status={e.status} />
                      </span>
                      <span className="flex h-9 w-9 items-center justify-center rounded-full border border-paper/15 transition-colors group-hover:border-lime">
                        <Plus className={cn("h-4 w-4 transition-transform duration-500 ease-out", isOpen && "rotate-45")} aria-hidden />
                        <span className="sr-only">{isOpen ? "Hide details" : "Show details"}</span>
                      </span>
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen ? (
                        <motion.div
                          id={panel}
                          initial={reduce ? false : { height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={reduce ? undefined : { height: 0, opacity: 0 }}
                          transition={{ duration: 0.5, ease: ease.out }}
                          className="overflow-hidden"
                        >
                          <div className="grid gap-6 pb-8 pl-[3rem] pr-2 md:grid-cols-[minmax(0,2.2fr)_minmax(0,2fr)] md:pl-[4rem]">
                            <p className="max-w-[52ch] text-paper/70">{e.note}</p>
                            <div className="flex flex-wrap items-start gap-3 md:justify-end">
                              {e.demo ? (
                                <a href={e.demo} {...external} className="chip border-paper/20 text-paper hover:border-lime hover:text-lime">
                                  Open demo <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                                  <span className="sr-only"> for {e.name} (new tab)</span>
                                </a>
                              ) : null}
                              {e.repo ? (
                                <a href={e.repo} {...external} className="chip border-paper/20 text-paper hover:border-lime hover:text-lime">
                                  <Github className="h-3.5 w-3.5" aria-hidden /> Source
                                  <span className="sr-only"> for {e.name} on GitHub (new tab)</span>
                                </a>
                              ) : null}
                              {!e.demo && !e.repo ? <span className="font-mono text-xs text-paper/40">No public build yet</span> : null}
                            </div>
                          </div>
                        </motion.div>
                      ) : null}
                    </AnimatePresence>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </motion.ul>
        </div>
      </div>

      {/* Hover preview (fine pointers only) */}
      {fine && !reduce ? (
        <motion.div aria-hidden style={{ x, y }} className="pointer-events-none fixed left-0 top-0 z-40 hidden lg:block">
          <AnimatePresence>
            {hover ? (
              <motion.div
                key={hover.slug}
                initial={{ opacity: 0, scale: 0.85, rotate: -4 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.35, ease: ease.out }}
                className="w-56 overflow-hidden rounded-md border border-paper/15 bg-ink-raised shadow-[0_30px_60px_-30px_rgb(0_0_0/0.9)]"
              >
                <CategoryGlyph category={hover.category} className="h-32 w-full" />
                <div className="border-t border-paper/10 p-3">
                  <p className="font-mono text-[0.65rem] uppercase tracking-[0.08em] text-lime">{hover.category}</p>
                  <p className="mt-1 text-sm text-paper/80">{maturity[hover.status].hint}</p>
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </motion.div>
      ) : null}
    </section>
  );
}
