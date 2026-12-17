"use client";
import { useEffect, useRef } from "react";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

const SCRIPT_ID = "adsbygoogle-js";

/** Loads the AdSense script once, the first time any slot comes near the screen. */
function loadScript(client: string) {
  if (document.getElementById(SCRIPT_ID)) return;
  const s = document.createElement("script");
  s.id = SCRIPT_ID;
  s.async = true;
  s.crossOrigin = "anonymous";
  s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${client}`;
  document.head.appendChild(s);
}

/**
 * One responsive AdSense unit with its space reserved up front (no layout shift),
 * filled only when the reader scrolls near it. Hidden again if Google has no ad for it.
 */
export function AdSlot({ client, slot, label }: { client: string; slot: string; label: string }) {
  const box = useRef<HTMLDivElement>(null);
  const done = useRef(false);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const fill = () => {
      if (done.current) return;
      done.current = true;
      loadScript(client);
      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      } catch {
        /* blocked by an ad blocker */
      }
    };
    const io = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && (fill(), io.disconnect()), { rootMargin: "600px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [client]);

  return (
    <aside ref={box} className="ad-slot" aria-label={label}>
      <span className="ad-slot__label">{label}</span>
      <ins className="adsbygoogle ad-slot__ins" style={{ display: "block" }} data-ad-client={client} data-ad-slot={slot} data-ad-format="auto" data-full-width-responsive="true" />
    </aside>
  );
}
