import { LOGO_PATH } from "./logo-path";
import { splashCounterScript } from "@/lib/theme";

/**
 * Splash, once per browser session: the mark draws itself (outline 0→100%, then fill, then the outline
 * fades so it ends at normal weight) while a 0–100% counter and bar fill over 2s; then the screen lifts.
 * Never with reduced motion or without JS (the `splash` class comes from the inline script in app/layout.tsx).
 * Animation lives in styles/motion.css.
 */
export function Splash() {
  return (
    <div
      id="splash"
      role="status"
      aria-label="Loading PRCUISA"
      className="fixed inset-0 z-[100] flex-col items-center justify-center gap-10 bg-[#0d1314] text-[#f5f4f0] [:root[data-theme='light']_&]:bg-[#f5f4f0] [:root[data-theme='light']_&]:text-[#1e2223]"
    >
      <div className="relative h-24 w-24 sm:h-28 sm:w-28" aria-hidden>
        <div className="splash-glow absolute -inset-10 rounded-full bg-[radial-gradient(circle,rgb(0_194_204/0.3),transparent_65%)]" />
        <svg viewBox="0 0 512 512" overflow="visible" className="relative h-full w-full">
          <defs>
            <linearGradient id="splash-grad" x1="0.18" y1="0.12" x2="0.86" y2="0.9">
              <stop offset="0.35" style={{ stopColor: "var(--logo-start)" }} />
              <stop offset="0.72" style={{ stopColor: "var(--logo-end)" }} />
            </linearGradient>
          </defs>
          <path
            className="splash-mark"
            d={LOGO_PATH}
            fill="url(#splash-grad)"
            fillRule="evenodd"
            stroke="url(#splash-grad)"
            strokeWidth={5}
            strokeLinejoin="round"
            pathLength={1}
          />
        </svg>
      </div>

      <div className="flex w-40 flex-col items-center gap-3" aria-hidden>
        <span id="splash-pct" suppressHydrationWarning className="font-mono text-sm tabular-nums tracking-[0.08em] opacity-70">
          0%
        </span>
        <span className="relative block h-px w-full overflow-hidden bg-[rgb(128_128_128/0.25)]">
          <span className="splash-bar absolute inset-0 origin-left bg-[#00c2cc] [:root[data-theme='light']_&]:bg-[#009aa5]" />
        </span>
      </div>

      <script dangerouslySetInnerHTML={{ __html: splashCounterScript }} />
    </div>
  );
}
