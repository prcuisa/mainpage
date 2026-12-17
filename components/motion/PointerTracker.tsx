"use client";
import { useEffect } from "react";
import { useFinePointer, useReducedMotion } from "@/lib/hooks";

/**
 * Writes the pointer position to --mx / --my on <html>, batched into one
 * rAF per frame. No React state, so nothing re-renders while moving.
 */
export function PointerTracker() {
  const fine = useFinePointer();
  const reduce = useReducedMotion();
  useEffect(() => {
    if (!fine || reduce) return;
    const root = document.documentElement;
    let frame = 0;
    let x = 0;
    let y = 0;
    const onMove = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        root.style.setProperty("--mx", `${x}px`);
        root.style.setProperty("--my", `${y}px`);
        root.style.setProperty("--px", ((x / window.innerWidth) * 2 - 1).toFixed(3));
        root.style.setProperty("--py", ((y / window.innerHeight) * 2 - 1).toFixed(3));
        frame = 0;
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(frame);
    };
  }, [fine, reduce]);
  return null;
}
