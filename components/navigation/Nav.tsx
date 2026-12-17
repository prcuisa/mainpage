"use client";
import { useReducedMotion } from "@/lib/hooks";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { navigation, sectionIds } from "@/config/navigation";
import { Lockup } from "@/components/brand/Logo";
import { ThemeToggle } from "./ThemeToggle";
import { ease, spring } from "@/lib/animations";
import { useIntroDelay } from "@/lib/intro";
import { cn, external as ext, pad2 } from "@/lib/utils";
import { donation } from "@/config/donation";

export function Nav() {
  const { scrollY } = useScroll();
  const reduce = useReducedMotion();
  const intro = useIntroDelay();
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");
  const pathname = usePathname();

  // Flip state only when the threshold is crossed, not on every scroll tick.
  useMotionValueEvent(scrollY, "change", (v) => {
    const next = v > 32;
    if (next !== solid) setSolid(next);
  });

  // Active section = the one crossing the middle band of the viewport.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(sectionIds.includes(e.target.id) ? e.target.id : "")),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    // Observe every section; ones that are not nav targets simply clear the indicator.
    document.querySelectorAll("main > section[id]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <motion.header
      initial={reduce ? false : { y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, delay: 0.2 + intro, ease: ease.out }}
      className="section-dark fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5"
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-10 focus:rounded focus:bg-lime focus:px-3 focus:py-2 focus:text-ink"
      >
        Skip to content
      </a>
      <nav
        aria-label="Primary"
        className={cn(
          "mx-auto flex h-14 max-w-frame items-center justify-between rounded-full border pl-3 pr-2 transition-[background-color,border-color,box-shadow] duration-500 ease-out",
          solid || open
            ? "border-paper/10 bg-ink/80 shadow-[0_10px_40px_-20px_rgb(0_0_0/0.8)] backdrop-blur-md"
            : "border-transparent bg-transparent"
        )}
      >
        <a href="/#top" aria-label="PRCUISA, back to top" className="flex h-11 items-center rounded-full leading-none">
          <Lockup />
        </a>

        <ul className="hidden items-center lg:flex">
          {navigation.map((item) => {
            const isActive =
              !item.external && (item.href.startsWith("/#") ? active === item.href.replace("/#", "") : pathname === item.href || pathname.startsWith(`${item.href}/`));
            return (
              <li key={item.href}>
                <a
                  href={item.href}
                  {...(item.external ? ext : {})}
                  aria-current={isActive ? "location" : undefined}
                  className={cn(
                    "relative isolate flex items-center gap-1 rounded-full px-4 py-2 text-sm transition-colors duration-300",
                    isActive ? "text-ink" : "text-paper/70 hover:text-paper"
                  )}
                >
                  {isActive ? (
                    <motion.span layoutId="nav-pill" transition={spring.indicator} className="absolute inset-0 -z-10 rounded-full bg-paper" />
                  ) : null}
                  {item.label}
                  {item.external ? (
                    <>
                      <ArrowUpRight className="h-3.5 w-3.5 opacity-60" aria-hidden />
                      <span className="sr-only"> (opens in a new tab)</span>
                    </>
                  ) : null}
                </a>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <a
            href={donation.donateUrl ?? "/#support"}
            className="hidden min-h-10 items-center rounded-full bg-electric px-4 text-sm font-medium text-ink transition-colors duration-300 hover:bg-lime sm:inline-flex"
          >
            Support the lab
          </a>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="relative inline-flex h-11 w-11 items-center justify-center rounded-full border border-paper/15 lg:hidden"
          >
            <span aria-hidden className="relative block h-3 w-5">
              <span className={cn("absolute left-0 h-[1.5px] w-full bg-current transition-transform duration-500 ease-out", open ? "top-[5px] rotate-45" : "top-0")} />
              <span className={cn("absolute left-0 h-[1.5px] w-full bg-current transition-transform duration-500 ease-out", open ? "top-[5px] -rotate-45" : "top-[10px]")} />
            </span>
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open ? (
          <motion.div
            id="mobile-menu"
            initial={{ clipPath: "inset(0 0 100% 0 round 28px)" }}
            animate={{ clipPath: "inset(0 0 0% 0 round 28px)" }}
            exit={{ clipPath: "inset(0 0 100% 0 round 28px)" }}
            transition={{ duration: 0.6, ease: ease.inOut }}
            className="fixed inset-x-3 bottom-3 top-[4.5rem] overflow-y-auto rounded-[28px] border border-paper/10 bg-ink-surface sm:inset-x-5 lg:hidden"
          >
            <ul className="flex flex-col px-6 pt-6">
              {navigation.map((item, i) => (
                <motion.li
                  key={item.href}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 + i * 0.05, duration: 0.6, ease: ease.out }}
                >
                  <a
                    href={item.href}
                    {...(item.external ? ext : {})}
                    onClick={() => setOpen(false)}
                    className="flex items-baseline justify-between border-b border-paper/10 py-5 font-display text-[2rem] font-medium tracking-[-0.03em]"
                  >
                    <span className="flex items-center gap-2">
                      {item.label}
                      {item.external ? <ArrowUpRight className="h-6 w-6 text-electric" aria-hidden /> : null}
                    </span>
                    <span className="annot">{pad2(i + 1)}</span>
                  </a>
                </motion.li>
              ))}
            </ul>
            <p className="px-6 pb-8 pt-8 text-sm text-paper/50">Independent Technology Lab</p>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.header>
  );
}
