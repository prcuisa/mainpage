"use client";
import { useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import { process } from "@/config/content";
import { sections } from "@/config/sections";
import { useIsDesktop, useReducedMotion } from "@/lib/hooks";
import { ease } from "@/lib/animations";
import { cn } from "@/lib/utils";
import { SplitHeading } from "@/components/motion/SplitHeading";
import { Reveal } from "@/components/motion/Reveal";
import { Cpu, PencilRuler, RefreshCw, Search, type LucideIcon } from "lucide-react";

const accents = ["var(--color-electric)", "var(--color-violet)", "var(--color-prcuisa)", "var(--color-coral)"];

/** One icon per stage: discover, design, engineer, evolve (a cycle back to the start). */
const icons: LucideIcon[] = [Search, PencilRuler, Cpu, RefreshCw];

function StageGlyph({ i, className = "" }: { i: number; className?: string }) {
  const Icon = icons[i % icons.length];
  return <Icon aria-hidden className={className} strokeWidth={1.5} />;
}

export function Process() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const desktop = useIsDesktop();
  const sticky = desktop && !reduce;
  const [step, setStep] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: sticky ? ["start start", "end end"] : ["start 70%", "end 60%"] });
  const fill = useTransform(scrollYProgress, [0.05, 0.95], [0, 1]);

  // React state changes only when the stage index changes, not every frame.
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const next = Math.min(process.length - 1, Math.max(0, Math.floor(v * process.length * 0.999)));
    if (next !== step) setStep(next);
  });

  return (
    <section ref={ref} id="approach" aria-labelledby="process-h" className={cn("section-light relative border-t hairline", sticky ? "h-[400vh]" : "py-24 sm:py-32")}>
      <div className={sticky ? "sticky top-0 flex h-[100svh] items-center overflow-hidden pt-[var(--nav-h)]" : ""}>
        <div className="frame grid w-full gap-14 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <div className="mb-10 flex items-center gap-4 border-t hairline pt-4">
              <span className="annot">04</span>
              <span className="annot opacity-70">{sections.process.label}</span>
            </div>
            <SplitHeading id="process-h" lines={sections.process.lines} className="h2" />
            {sticky ? (
              <div className="relative mt-10 h-36">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={step}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -30 }}
                    transition={{ duration: 0.5, ease: ease.out }}
                    className="absolute inset-0 flex items-start gap-6"
                  >
                    <span className="font-display text-[8rem] font-medium leading-[0.8] tracking-[-0.06em]" style={{ color: accents[step % accents.length] }}>
                      {process[step].n}
                    </span>
                    <StageGlyph i={step} className="mt-3 h-14 w-14 shrink-0 text-charcoal" />
                  </motion.div>
                </AnimatePresence>
              </div>
            ) : (
              <Reveal>
                <p className="lede mt-8">{sections.process.lede}</p>
              </Reveal>
            )}
          </div>

          <div className="lg:col-span-6 lg:col-start-7">
            <ol className="relative pl-12 sm:pl-16">
              {/* trace */}
              <span aria-hidden className="absolute bottom-3 left-[11px] top-3 w-px bg-charcoal/15 sm:left-[15px]">
                <motion.span style={{ scaleY: reduce ? 1 : fill }} className="absolute inset-0 origin-top bg-charcoal" />
              </span>
              {process.map((s, i) => {
                const on = !sticky || i <= step;
                const current = sticky && i === step;
                return (
                  <li key={s.n} className={cn("relative last:pb-0", sticky ? "pb-7" : "pb-10")}>
                    <span
                      aria-hidden
                      className={cn(
                        "absolute -left-12 top-1 flex h-6 w-6 items-center justify-center rounded-[4px] border bg-paper transition-colors duration-500 sm:-left-16 sm:h-8 sm:w-8",
                        on ? "border-charcoal" : "border-charcoal/20"
                      )}
                    >
                      <span className={cn("h-2 w-2 transition-transform duration-500 sm:h-2.5 sm:w-2.5", on ? "scale-100" : "scale-0")} style={{ background: accents[i % accents.length] }} />
                    </span>
                    <div className={cn("transition-opacity duration-500", sticky && !current ? "opacity-40" : "opacity-100")}>
                      <span className="annot flex items-center gap-2">
                        {s.n}
                        {!sticky ? <StageGlyph i={i} className="h-4 w-4 text-charcoal/70" /> : null}
                      </span>
                      <h3 className="mt-2 text-2xl font-medium sm:text-3xl">{s.title}</h3>
                      {/* On the sticky desktop stage only the active step expands, so all four always fit the screen. */}
                      <AnimatePresence initial={false}>
                        {!sticky || current ? (
                          <motion.div
                            key="copy"
                            initial={reduce ? false : { height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={reduce ? undefined : { height: 0, opacity: 0 }}
                            transition={{ duration: 0.45, ease: ease.out }}
                            className="overflow-hidden"
                          >
                            <p className="mt-2 max-w-[40ch] text-lg text-charcoal/85">{s.body}</p>
                            <p className="mt-1 max-w-[44ch] text-sm text-charcoal/60 sm:text-base">{s.detail}</p>
                          </motion.div>
                        ) : null}
                      </AnimatePresence>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
