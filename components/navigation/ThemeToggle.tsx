"use client";
import { useReducedMotion } from "@/lib/hooks";
import { useEffect, useId, useRef, useState } from "react";
import { motion } from "framer-motion";
import { THEME_KEY, type Theme } from "@/lib/theme";
import { ease } from "@/lib/animations";
import { cn } from "@/lib/utils";

type DocWithVT = Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } };

/**
 * Light/dark switch. The icon morphs between sun and moon; the page change is revealed
 * as a circle expanding from the button (View Transitions API), with a plain cross-fade
 * fallback and no motion at all under reduced motion.
 */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const [theme, setTheme] = useState<Theme>("light");
  const [mounted, setMounted] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const reduce = useReducedMotion();
  const maskId = `moon-${useId().replace(/:/g, "")}`;

  useEffect(() => {
    setTheme((document.documentElement.dataset.theme as Theme) || "light");
    setMounted(true);
    // Follow OS changes while the visitor hasn't picked a theme.
    const mq = matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      let stored: string | null = null;
      try {
        stored = localStorage.getItem(THEME_KEY);
      } catch {}
      if (!stored) apply(mq.matches ? "dark" : "light", false);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function apply(next: Theme, persist = true) {
    const root = document.documentElement;
    const commit = () => {
      root.dataset.theme = next;
      setTheme(next);
    };
    if (persist) {
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch {}
    }

    const doc = document as DocWithVT;
    if (reduce || !doc.startViewTransition || !btn.current) {
      root.classList.add("theme-fade");
      commit();
      window.setTimeout(() => root.classList.remove("theme-fade"), 500);
      return;
    }
    const r = btn.current.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const vt = doc.startViewTransition(commit);
    vt.ready.then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 650, easing: "cubic-bezier(0.65, 0, 0.35, 1)", pseudoElement: "::view-transition-new(root)" }
      );
    });
  }

  const dark = theme === "dark";
  const spring = { type: "spring", stiffness: 260, damping: 20 } as const;

  return (
    <motion.button
      ref={btn}
      type="button"
      onClick={() => apply(dark ? "light" : "dark")}
      whileTap={{ scale: 0.88 }}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      aria-pressed={dark}
      title={dark ? "Light mode" : "Dark mode"}
      className={cn(
        "group relative inline-flex h-11 w-11 items-center justify-center overflow-hidden rounded-full border border-paper/15 text-paper transition-colors duration-300 hover:border-electric hover:text-electric",
        className
      )}
    >
      {/* Ripple that blooms on each toggle */}
      <motion.span
        key={theme}
        aria-hidden
        initial={mounted && !reduce ? { scale: 0, opacity: 0.5 } : false}
        animate={{ scale: 2.4, opacity: 0 }}
        transition={{ duration: 0.6, ease: ease.out }}
        className="absolute inset-0 rounded-full bg-electric"
      />
      <motion.svg
        viewBox="0 0 24 24"
        className="relative h-[18px] w-[18px]"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        aria-hidden
        animate={{ rotate: dark ? 40 : 220 }}
        transition={reduce ? { duration: 0 } : spring}
      >
        <mask id={maskId}>
          <rect width="24" height="24" fill="#fff" />
          <motion.circle
            r="8"
            fill="#000"
            initial={false}
            animate={dark ? { cx: 17, cy: 7 } : { cx: 30, cy: -6 }}
            transition={reduce ? { duration: 0 } : spring}
          />
        </mask>
        {/* Body: small sun disc, or large disc cut into a crescent */}
        <motion.circle
          cx="12"
          cy="12"
          fill="currentColor"
          mask={`url(#${maskId})`}
          initial={false}
          animate={{ r: dark ? 8.5 : 4.5 }}
          transition={reduce ? { duration: 0 } : spring}
          stroke="none"
        />
        {/* Rays retract when the moon is shown */}
        <motion.g initial={false} animate={{ opacity: dark ? 0 : 1, scale: dark ? 0.4 : 1 }} transition={reduce ? { duration: 0 } : spring} style={{ originX: "12px", originY: "12px" }}>
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i * Math.PI) / 4;
            return <line key={i} x1={12 + Math.cos(a) * 7.5} y1={12 + Math.sin(a) * 7.5} x2={12 + Math.cos(a) * 10} y2={12 + Math.sin(a) * 10} />;
          })}
        </motion.g>
      </motion.svg>
    </motion.button>
  );
}
