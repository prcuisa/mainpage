"use client";
import { useRef } from "react";
import Image from "next/image";
import { motion, useMotionValue, useScroll, useSpring, useTransform } from "framer-motion";
import { site } from "@/config/site";
import { disciplines } from "@/config/content";
import { useFinePointer, useMotionDepth, useReducedMotion } from "@/lib/hooks";
import { ease } from "@/lib/animations";
import { useIntroDelay } from "@/lib/intro";
import { accentVar } from "@/lib/utils";
import { MagneticLink } from "@/components/ui/MagneticLink";
import { HeroHeadline } from "./HeroHeadline";
import { NodeField } from "./NodeField";

const taglineParts = site.tagline.split(". ").map((s) => s.replace(/\.$/, ""));

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const fine = useFinePointer();
  const depth = useMotionDepth();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });

  // Depth layers move at different rates as the hero scrolls away.
  const contentY = useTransform(scrollYProgress, [0, 1], [0, -140 * depth]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.75], [1, reduce ? 1 : 0]);
  const fieldY = useTransform(scrollYProgress, [0, 1], [0, 120 * depth]);
  const sculptureY = useTransform(scrollYProgress, [0, 1], [0, 200 * depth]);
  const sculptureScale = useTransform(scrollYProgress, [0, 1], [1, 1 + 0.12 * depth]);
  const stripY = useTransform(scrollYProgress, [0, 1], [0, -60 * depth]);

  // Cursor tilt for the sculpture (fine pointers only).
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const rotateY = useSpring(useTransform(px, [-1, 1], [-8, 8]), { stiffness: 70, damping: 20 });
  const rotateX = useSpring(useTransform(py, [-1, 1], [6, -6]), { stiffness: 70, damping: 20 });
  const tilt = fine && !reduce;

  const intro = useIntroDelay();
  const appear = (delay: number) => ({
    initial: reduce ? (false as const) : { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    transition: reduce ? { duration: 0 } : { delay: delay + intro, duration: 0.9, ease: ease.out },
  });

  return (
    <section
      id="top"
      ref={ref}
      aria-labelledby="hero-h"
      onPointerMove={(e) => {
        if (!tilt) return;
        px.set((e.clientX / window.innerWidth) * 2 - 1);
        py.set((e.clientY / window.innerHeight) * 2 - 1);
      }}
      className="glass-sky section-dark noise cursor-glow relative isolate flex min-h-[100svh] flex-col overflow-hidden pt-[calc(var(--nav-h)+1.25rem)] sm:pt-[calc(var(--nav-h)+2.5rem)]"
    >
      {/* Layer: interactive node field */}
      <motion.div aria-hidden style={{ y: fieldY }} className="absolute inset-0 -z-30">
        <NodeField className="h-full w-full [mask-image:radial-gradient(ellipse_90%_80%_at_60%_40%,#000_30%,transparent_100%)]" />
      </motion.div>

      {/* Content */}
      <motion.div style={{ y: contentY, opacity: contentOpacity }} className="glass-stage frame relative flex-1">
        <div className="glass-copy">
          <motion.p {...appear(0.1)} className="annot mb-6 flex items-center gap-3 sm:mb-8">
            <span className="inline-block h-px w-8 bg-electric" aria-hidden />
            {site.identity}
          </motion.p>

          <HeroHeadline delay={0.25 + intro} className="display text-paper" />

          <div className="mt-6 max-w-[32rem]">
            <motion.p {...appear(1)} className="lede max-sm:!text-[1.0625rem] max-sm:!leading-relaxed">
              {site.summary}
            </motion.p>
            {/* Phones: two equal full-width buttons, primary first. From sm up: inline pair. */}
            <div className="mt-7 grid grid-cols-1 gap-3 sm:mt-8 sm:flex sm:flex-wrap">
              <motion.div {...appear(1.12)}>
                <MagneticLink href="#projects" className="btn-sheen w-full justify-center sm:w-auto">
                  Explore Projects
                </MagneticLink>
              </motion.div>
              <motion.div {...appear(1.22)}>
                <MagneticLink href="#about" variant="ghost" className="w-full justify-center sm:w-auto">
                  About PRCUISA
                </MagneticLink>
              </motion.div>
            </div>
          </div>
        </div>
        {/* Layer: glass sculpture with cursor tilt */}
        <motion.div
          aria-hidden
          style={{ y: sculptureY, scale: sculptureScale }}
          className="glass-art pointer-events-none [perspective:1200px]"
        >
          <motion.div
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={reduce ? { duration: 0 } : { duration: 1.6, delay: 0.4 + intro }}
            style={tilt ? { rotateX, rotateY } : undefined}
            className="w-full"
          >
            <Image priority unoptimized src="/glass-knot.webp" alt="" width={1250} height={1250} />
          </motion.div>
        </motion.div>

        <motion.ul {...appear(1.15)} aria-label="Tagline" className="glass-tagline hidden gap-4 lg:grid lg:grid-cols-3">
          {taglineParts.map((t) => (
            <li key={t} className="border-t border-paper/15 pt-3">
              <span className="block font-display text-lg leading-tight text-paper/85">{t}.</span>
            </li>
          ))}
        </motion.ul>
      </motion.div>

      {/* Discipline strip: the four areas, equal weight */}
      <motion.div style={{ y: stripY }} className="frame relative pb-8">
        <motion.ul {...appear(1.3)} className="glass-panel grid grid-cols-2 rounded-[2rem] px-5 py-2 sm:grid-cols-4 sm:px-8" aria-label="Disciplines">
          {disciplines.map((d) => (
            <li
              key={d.key}
              className="border-paper/10 py-4 odd:pr-4 even:border-l even:pl-4 [&:nth-child(n+3)]:border-t sm:border-l sm:px-0 sm:pl-6 sm:first:border-l-0 sm:first:pl-0 sm:[&:nth-child(n+3)]:border-t-0"
            >
              <a href="#disciplines" className="group flex items-center gap-3 text-sm text-paper/80 transition-colors hover:text-paper">
                <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: accentVar[d.accent] }} aria-hidden />
                <span className="truncate">{d.title.split(" & ")[0]}</span>
              </a>
            </li>
          ))}
        </motion.ul>
      </motion.div>
    </section>
  );
}
