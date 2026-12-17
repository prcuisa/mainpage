"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

/**
 * 404 schematic: a trace runs from "you are here" (the requested path) towards its
 * destination and breaks halfway, with a spark at the gap. Also binds H → home.
 */
export function BrokenCircuit() {
  const [path, setPath] = useState("/…");
  const router = useRouter();

  useEffect(() => {
    setPath(decodeURIComponent(window.location.pathname) || "/");
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (e.metaKey || e.ctrlKey || e.altKey || el.closest("input, textarea, [contenteditable]")) return;
      if (e.key.toLowerCase() === "h") router.push("/");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router]);

  const shown = path.length > 26 ? `${path.slice(0, 25)}…` : path;

  return (
    <figure className="relative">
      <svg viewBox="0 0 640 150" className="h-auto w-full" role="img" aria-label={`The route ${path} is not connected to anything`} fill="none">
        {/* origin node */}
        <rect x="8" y="55" width="40" height="40" rx="6" fill="var(--color-bg-dark)" stroke="var(--color-electric)" strokeWidth="1.6" />
        <rect x="23" y="70" width="10" height="10" fill="var(--color-electric)" className="animate-blink" />
        {/* live trace up to the break */}
        <path d="M48 75 H170 L190 55 H262" stroke="rgb(var(--rgb-bg-light) / 0.18)" strokeWidth="1.4" />
        <path d="M48 75 H170 L190 55 H262" stroke="var(--color-electric)" strokeWidth="1.8" strokeLinecap="round" className="animate-signal" />
        {/* the break: frayed ends + spark */}
        <path d="M262 55 l8 -6 M262 55 l9 3 M262 55 l5 9" stroke="var(--color-coral)" strokeWidth="1.4" strokeLinecap="round" />
        <g className="nf-spark" style={{ transformOrigin: "300px 60px" }}>
          <path d="M300 44 v-10 M300 76 v10 M284 60 h-10 M316 60 h10 M289 49 l-7 -7 M311 71 l7 7 M311 49 l7 -7 M289 71 l-7 7" stroke="var(--color-lime)" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="300" cy="60" r="3" fill="var(--color-lime)" />
        </g>
        <path d="M338 65 l-8 -5 M338 65 l-9 5 M338 65 l-4 -9" stroke="var(--color-coral)" strokeWidth="1.4" strokeLinecap="round" />
        {/* dead trace to a destination that never answers */}
        <path d="M338 65 H440 L460 85 H592" stroke="rgb(var(--rgb-bg-light) / 0.18)" strokeWidth="1.4" strokeDasharray="3 6" />
        <rect x="592" y="65" width="40" height="40" rx="6" fill="var(--color-bg-dark)" stroke="rgb(var(--rgb-bg-light) / 0.25)" strokeWidth="1.4" strokeDasharray="3 4" />
        <text x="612" y="90" textAnchor="middle" fontSize="16" fontFamily="var(--font-mono)" fill="rgb(var(--rgb-bg-light) / 0.35)" className="nf-flicker">?</text>
        {/* labels */}
        <text x="8" y="40" fontSize="11" fontFamily="var(--font-mono)" fill="rgb(var(--rgb-bg-light) / 0.5)" letterSpacing="1">YOU ARE HERE</text>
        <text x="8" y="122" fontSize="13" fontFamily="var(--font-mono)" fill="var(--color-electric)">{shown}</text>
        <text x="632" y="128" textAnchor="end" fontSize="11" fontFamily="var(--font-mono)" fill="rgb(var(--rgb-bg-light) / 0.45)" letterSpacing="1">NO ROUTE · 404</text>
      </svg>
    </figure>
  );
}
