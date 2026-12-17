"use client";
import { useEffect } from "react";
import Lenis from "lenis";

/**
 * Inertial smooth scrolling (Lenis) for wheel and trackpad. Touch keeps the native feel.
 * Lenis drives the real document scroll, so Framer Motion's useScroll and
 * IntersectionObservers keep working unchanged. Skipped for reduced motion.
 */
export function SmoothScroll() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // The CMS dashboard has its own scroll areas.
    if (location.pathname.startsWith("/keystatic")) return;

    const root = document.documentElement;
    // scroll-padding-top is set to var(--nav-h) and resolves to pixels.
    const navH = () => parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 1,
      autoRaf: true,
      // Let nested scroll areas (mobile menu, code blocks) scroll on their own.
      prevent: (node) => node.closest?.("[data-lenis-prevent]") != null || node.classList?.contains("overflow-y-auto"),
    });

    // Same-page anchor links glide with Lenis, offset by the fixed nav.
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as HTMLElement).closest?.("a[href*='#']") as HTMLAnchorElement | null;
      if (!a) return;
      const url = new URL(a.href, location.href);
      if (url.pathname !== location.pathname || url.origin !== location.origin || !url.hash) return;
      const target = url.hash === "#top" ? 0 : document.getElementById(decodeURIComponent(url.hash.slice(1)));
      if (target === null) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: target === 0 ? 0 : -navH() });
      history.pushState(null, "", url.hash);
    };
    document.addEventListener("click", onClick);

    // Pause while the splash or the mobile menu locks the page.
    const sync = () => {
      const locked = root.classList.contains("splash-lock") || root.style.overflow === "hidden";
      if (locked) lenis.stop();
      else lenis.start();
    };
    sync();
    const mo = new MutationObserver(sync);
    mo.observe(root, { attributes: true, attributeFilter: ["class", "style"] });

    return () => {
      mo.disconnect();
      document.removeEventListener("click", onClick);
      lenis.destroy();
    };
  }, []);

  return null;
}
