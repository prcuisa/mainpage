"use client";
import { useEffect, useRef } from "react";
import { useFinePointer, useReducedMotion } from "@/lib/hooks";

/**
 * Optional desktop-only cursor ring. The native cursor stays visible,
 * so links, text selection and accessibility tools are unaffected.
 */
export function CustomCursor() {
  const fine = useFinePointer();
  const reduce = useReducedMotion();
  const ring = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!fine || reduce || !ring.current) return;
    const el = ring.current;
    let tx = -100, ty = -100, x = -100, y = -100, frame = 0;
    const loop = () => {
      x += (tx - x) * 0.2;
      y += (ty - y) * 0.2;
      el.style.transform = `translate3d(${x - 16}px, ${y - 16}px, 0)`;
      frame = requestAnimationFrame(loop);
    };
    const move = (e: PointerEvent) => {
      tx = e.clientX;
      ty = e.clientY;
      const interactive = (e.target as Element)?.closest?.("a, button, [data-cursor]");
      el.dataset.active = interactive ? "true" : "false";
    };
    window.addEventListener("pointermove", move, { passive: true });
    frame = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener("pointermove", move);
      cancelAnimationFrame(frame);
    };
  }, [fine, reduce]);

  if (!fine || reduce) return null;
  return (
    <div
      ref={ring}
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-[70] h-8 w-8 rounded-full border border-electric/60 transition-[width,height,border-color,background-color] duration-200 data-[active=true]:border-lime data-[active=true]:bg-lime/10"
    />
  );
}
