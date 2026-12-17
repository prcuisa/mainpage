"use client";
import { useReducedMotion } from "@/lib/hooks";
import { useRef, useState } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { stackLayers } from "@/config/content";
import { sections } from "@/config/sections";
import { accentVar, cn, pad2 } from "@/lib/utils";
import { SplitHeading } from "@/components/motion/SplitHeading";
import { Reveal } from "@/components/motion/Reveal";
import { Parallax } from "@/components/motion/Parallax";

const CX = 200;
const W = 150;
const H = 86;
const T = 8;
const TOP = 120;

/** Maps a 100x100 plane onto the isometric face of a layer. */
const iso = (cy: number) => `matrix(${W / 100} ${H / 100} ${-W / 100} ${H / 100} ${CX} ${cy - H})`;

/** A different technical pattern per layer, drawn on the flat plane before projection. */
function Pattern({ k }: { k: (typeof stackLayers)[number]["key"] }) {
  const s = { vectorEffect: "non-scaling-stroke" as const };
  switch (k) {
    case "interface":
      return (
        <g {...s}>
          <rect x="12" y="12" width="76" height="76" rx="3" style={s} />
          <path d="M12 26h76M24 40h30M24 50h44M24 60h22" style={s} />
          <rect x="60" y="56" width="18" height="18" style={s} />
        </g>
      );
    case "software":
      return (
        <g>
          {[18, 30, 42, 54, 66, 78].map((y, i) => (
            <path key={y} d={`M${14 + (i % 3) * 8} ${y}h${30 + ((i * 17) % 40)}`} style={s} />
          ))}
        </g>
      );
    case "network":
      return (
        <g>
          <path d="M20 20L50 50L80 22M50 50L22 80M50 50L80 78M20 20L22 80M80 22L80 78" style={s} />
          {[
            [20, 20],
            [80, 22],
            [50, 50],
            [22, 80],
            [80, 78],
          ].map(([x, y]) => (
            <circle key={`${x}${y}`} cx={x} cy={y} r="3.5" style={s} />
          ))}
        </g>
      );
    case "hardware":
      return (
        <g>
          <rect x="32" y="32" width="36" height="36" style={s} />
          {[38, 46, 54, 62].map((p) => (
            <path key={p} d={`M${p} 32V18M${p} 68v14M32 ${p}H18M68 ${p}h14`} style={s} />
          ))}
        </g>
      );
    default:
      return (
        <g>
          {[14, 26, 38].map((r) => (
            <ellipse key={r} cx="50" cy="50" rx={r} ry={r * 0.8} style={s} />
          ))}
        </g>
      );
  }
}

function Layer({ i, gap, active, dim, onEnter }: { i: number; gap: MotionValue<number>; active: boolean; dim: boolean; onEnter: () => void }) {
  const l = stackLayers[i];
  const y = useTransform(gap, (g) => i * g);
  const cy = TOP;
  const c = accentVar[l.accent];
  return (
    <motion.g style={{ y }} onPointerEnter={onEnter} className="cursor-default" opacity={dim ? 0.35 : 1}>
      {/* side faces */}
      <path d={`M${CX - W} ${cy} L${CX} ${cy + H} V${cy + H + T} L${CX - W} ${cy + T} Z`} fill="var(--iso-left)" stroke="rgb(var(--rgb-charcoal) / 0.35)" strokeWidth="1" />
      <path d={`M${CX} ${cy + H} L${CX + W} ${cy} V${cy + T} L${CX} ${cy + H + T} Z`} fill="var(--iso-right)" stroke="rgb(var(--rgb-charcoal) / 0.35)" strokeWidth="1" />
      {/* top face */}
      <path
        d={`M${CX} ${cy - H} L${CX + W} ${cy} L${CX} ${cy + H} L${CX - W} ${cy} Z`}
        fill="var(--iso-top)"
        stroke={active ? "var(--color-charcoal)" : "rgb(var(--rgb-charcoal) / 0.4)"}
        strokeWidth={active ? 1.5 : 1}
        style={{ transition: "stroke .4s" }}
      />
      <path d={`M${CX} ${cy - H} L${CX + W} ${cy} L${CX} ${cy + H} L${CX - W} ${cy} Z`} fill={c} opacity={active ? 0.22 : 0.08} style={{ transition: "opacity .4s" }} />
      <g transform={iso(cy)} fill="none" stroke={active ? "var(--color-charcoal)" : "rgb(var(--rgb-charcoal) / 0.45)"} strokeWidth="1">
        <Pattern k={l.key} />
      </g>
      {/* leader + label */}
      <path d={`M${CX + W} ${cy} h40`} stroke="rgb(var(--rgb-charcoal) / 0.35)" strokeDasharray="2 3" />
      <circle cx={CX + W} cy={cy} r="2.5" fill={c} stroke="var(--color-charcoal)" strokeWidth="0.75" />
      <text x={CX + W + 48} y={cy - 2} fontSize="13" fontWeight="600" fill="var(--color-charcoal)" fontFamily="var(--font-display)">
        {l.label}
      </text>
      <text x={CX + W + 48} y={cy + 13} fontSize="9.5" fill="rgb(var(--rgb-charcoal) / 0.7)" fontFamily="var(--font-mono)" letterSpacing="0.06em">
        {pad2(i + 1)} · {l.note.toUpperCase()}
      </text>
    </motion.g>
  );
}

export function Philosophy() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const [active, setActive] = useState<number | null>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  // Layers separate as the section moves into view: a system taken apart.
  const gap = useTransform(scrollYProgress, [0.15, 0.55], reduce ? [74, 74] : [22, 74], { clamp: true });

  return (
    <section
      ref={ref}
      id="philosophy"
      aria-labelledby="philosophy-h"
      className="section section-light relative z-10 -mt-8 overflow-hidden rounded-t-[2rem] sm:rounded-t-[2.75rem]"
    >
      <Parallax speed={50} aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="bg-dots h-full w-full [mask-image:linear-gradient(to_bottom,#000,transparent_80%)]" />
      </Parallax>

      <div className="frame grid gap-14 lg:grid-cols-12 lg:items-center lg:gap-8">
        <div className="lg:col-span-5">
          <div className="mb-10 flex items-center gap-4 border-t hairline pt-4">
            <span className="annot">00</span>
            <span className="annot opacity-70">{sections.philosophy.label}</span>
          </div>
          <SplitHeading id="philosophy-h" lines={sections.philosophy.lines} className="h2" />
          <Reveal>
            <p className="lede mt-8">{sections.philosophy.lede}</p>
          </Reveal>
          <Reveal delay={120}>
            <ol className="mt-10 flex flex-wrap gap-2" aria-label="System layers">
              {stackLayers.map((l, i) => (
                <li key={l.key}>
                  <button
                    type="button"
                    onPointerEnter={() => setActive(i)}
                    onPointerLeave={() => setActive(null)}
                    onFocus={() => setActive(i)}
                    onBlur={() => setActive(null)}
                    onClick={() => setActive((a) => (a === i ? null : i))}
                    aria-pressed={active === i}
                    className={cn(
                      "chip border-charcoal/20 font-medium",
                      active === i ? "border-charcoal bg-charcoal text-paper" : "hover:border-charcoal/50"
                    )}
                  >
                    <span className="h-2 w-2 rounded-[2px]" style={{ background: accentVar[l.accent] }} aria-hidden />
                    {l.label}
                  </button>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>

        <div className="lg:col-span-7" onPointerLeave={() => setActive(null)}>
          <svg viewBox="0 0 600 560" className="mx-auto h-auto w-full max-w-[36rem]" role="img" aria-labelledby="stack-title">
            <title id="stack-title">Five layers of a system, from interface down to the physical world</title>
            {/* vertical axis through the stack */}
            <path d={`M${CX} 20V545`} stroke="rgb(var(--rgb-charcoal) / 0.2)" strokeDasharray="1 5" />
            {stackLayers
              .map((_, i) => i)
              .reverse()
              .map((i) => (
                <Layer key={i} i={i} gap={gap} active={active === i} dim={active !== null && active !== i} onEnter={() => setActive(i)} />
              ))}
          </svg>
        </div>
      </div>
    </section>
  );
}
