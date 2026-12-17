"use client";
import { useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";
import { ArrowUpRight, ArrowRight } from "lucide-react";
import { useFinePointer, useReducedMotion } from "@/lib/hooks";
import { spring } from "@/lib/animations";
import { cn, external as ext } from "@/lib/utils";

type Variant = "primary" | "ghost" | "dark" | "outline";
type Props = {
  href: string;
  children: ReactNode;
  variant?: Variant;
  external?: boolean;
  className?: string;
  icon?: boolean;
};

const styles: Record<Variant, string> = {
  /** On dark: electric fill */
  primary: "bg-electric text-ink hover:bg-lime",
  /** On dark: hairline */
  ghost: "border border-paper/20 text-paper hover:border-electric hover:text-electric",
  /** On light: charcoal fill */
  dark: "bg-charcoal text-paper hover:bg-prcuisa",
  /** On light: hairline */
  outline: "border border-charcoal/25 text-charcoal hover:border-prcuisa hover:text-prcuisa",
};

type Ripple = { id: number; x: number; y: number; size: number };

/**
 * Button-styled link.
 * - Fine pointers: magnetic pull, arrow swaps on hover.
 * - Every pointer (touch included): presses in, the arrow nudges forward, and a ripple
 *   spreads from the exact point that was touched.
 */
export function MagneticLink({ href, children, variant = "primary", external, className = "", icon = true }: Props) {
  const ref = useRef<HTMLAnchorElement>(null);
  const fine = useFinePointer();
  const reduce = useReducedMotion();
  const x = useSpring(useMotionValue(0), spring.magnetic);
  const y = useSpring(useMotionValue(0), spring.magnetic);
  const active = fine && !reduce;
  const Icon = external ? ArrowUpRight : ArrowRight;
  const [ripples, setRipples] = useState<Ripple[]>([]);

  return (
    <motion.a
      ref={ref}
      href={href}
      {...(external ? ext : {})}
      style={active ? { x, y } : undefined}
      onPointerMove={(e) => {
        if (!active || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        x.set((e.clientX - (r.left + r.width / 2)) * 0.25);
        y.set((e.clientY - (r.top + r.height / 2)) * 0.35);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
      onPointerDown={(e) => {
        if (reduce || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        const ripple = { id: e.timeStamp, x: e.clientX - r.left, y: e.clientY - r.top, size: Math.max(r.width, r.height) * 2.2 };
        setRipples((list) => [...list.slice(-2), ripple]);
      }}
      whileTap={{ scale: 0.97 }}
      className={cn(
        "glass-action group relative isolate inline-flex min-h-12 items-center gap-3 overflow-hidden rounded-full px-6 text-[0.95rem] font-medium transition-[background-color,border-color,color] duration-300 ease-out",
        styles[variant],
        className
      )}
    >
      <AnimatePresence>
        {ripples.map((rp) => (
          <motion.span
            key={rp.id}
            aria-hidden
            initial={{ scale: 0, opacity: 0.32 }}
            animate={{ scale: 1, opacity: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            onAnimationComplete={() => setRipples((list) => list.filter((r) => r.id !== rp.id))}
            className="pointer-events-none absolute -z-10 rounded-full bg-current"
            style={{ left: rp.x - rp.size / 2, top: rp.y - rp.size / 2, width: rp.size, height: rp.size }}
          />
        ))}
      </AnimatePresence>
      <span>{children}</span>
      {icon ? (
        <span className="relative h-4 w-4 overflow-hidden transition-transform duration-200 ease-out group-active:translate-x-1" aria-hidden>
          <Icon className="absolute inset-0 h-4 w-4 transition-transform duration-500 ease-out group-hover:translate-x-4 group-hover:-translate-y-4" />
          <Icon className="absolute inset-0 h-4 w-4 -translate-x-4 translate-y-4 transition-transform duration-500 ease-out group-hover:translate-x-0 group-hover:translate-y-0" />
        </span>
      ) : null}
      {external ? <span className="sr-only"> (opens in a new tab)</span> : null}
    </motion.a>
  );
}
