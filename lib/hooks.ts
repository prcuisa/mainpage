"use client";
import { useEffect, useState } from "react";

function useMedia(query: string, initial = false) {
  const [match, setMatch] = useState(initial);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const update = () => setMatch(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [query]);
  return match;
}

/** True only on devices with a precise hovering pointer (mouse/trackpad). iPad touch returns false. */
export const useFinePointer = () => useMedia("(hover: hover) and (pointer: fine)");

/** Desktop layout breakpoint (Tailwind `lg`). */
export const useIsDesktop = () => useMedia("(min-width: 1024px)");

/** Keep the server and first client render in sync, then follow the OS preference. */
export const useReducedMotion = () => useMedia("(prefers-reduced-motion: reduce)");

/** 1 on desktop, 0.5 on tablet, 0.25 on phones, 0 with reduced motion. Scales parallax distances. */
export function useMotionDepth() {
  const reduce = useReducedMotion();
  const [depth, setDepth] = useState(1);
  useEffect(() => {
    const update = () => {
      const w = window.innerWidth;
      setDepth(w >= 1024 ? 1 : w >= 640 ? 0.5 : 0.25);
    };
    update();
    window.addEventListener("resize", update, { passive: true });
    return () => window.removeEventListener("resize", update);
  }, []);
  return reduce ? 0 : depth;
}

/**
 * Rough capability check so expensive effects (canvas field) can step down
 * on low-power devices: few cores, little memory, or Save-Data.
 */
export function useLowPower() {
  const [low, setLow] = useState(false);
  useEffect(() => {
    const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
    setLow(
      (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4 || Boolean(nav.connection?.saveData)
    );
  }, []);
  return low;
}
