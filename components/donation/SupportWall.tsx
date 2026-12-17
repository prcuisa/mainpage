"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { rupiah, treatFor, type SupportFeed } from "@/lib/support";

const ago = (ms: number, lang: "en" | "id") => {
  const rtf = new Intl.RelativeTimeFormat(lang, { numeric: "auto" });
  const s = (ms - Date.now()) / 1000;
  for (const [unit, sec] of [["year", 31536000], ["month", 2592000], ["week", 604800], ["day", 86400], ["hour", 3600], ["minute", 60]] as const) {
    if (Math.abs(s) >= sec) return rtf.format(Math.round(s / sec), unit);
  }
  return lang === "id" ? "barusan" : "just now";
};

/** A stable, well-spread colour per name (FNV-1a hash). */
const hue = (name: string) => [...name].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261) % 360;

/**
 * Live wall of recent supporters from the donation site (via /api/support-feed): who treated
 * the lab to what, with their message. Hidden until there is something to show.
 */
export function SupportWall({ lang = "en", limit = 5 }: { lang?: "en" | "id"; limit?: number }) {
  const [feed, setFeed] = useState<SupportFeed | null>(null);
  // Live: refreshes every 20 s while the tab is visible, on returning to the tab, and right after
  // a donation made in the pop-up (embed.js fires prcuisa-donate:paid). The feed is cached ~15 s.
  useEffect(() => {
    let alive = true;
    const load = () =>
      fetch("/api/support-feed")
        .then((r) => r.json())
        .then((f: SupportFeed) => alive && setFeed(f))
        .catch(() => alive && setFeed((prev) => prev ?? { count: 0, recent: [] }));
    load();
    const tick = setInterval(() => !document.hidden && load(), 20_000);
    const onVisible = () => !document.hidden && load();
    const timers: number[] = [];
    const onPaid = () => timers.push(window.setTimeout(load, 2_000), window.setTimeout(load, 17_000));
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("prcuisa-donate:paid", onPaid);
    return () => {
      alive = false;
      clearInterval(tick);
      timers.forEach(clearTimeout);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("prcuisa-donate:paid", onPaid);
    };
  }, []);
  const L = (en: string, id: string) => (lang === "id" ? id : en);

  if (feed && !feed.recent.length)
    return <p className="mt-10 rounded-2xl border border-dashed border-charcoal/25 p-5 text-sm text-charcoal/70">{L("No names on the wall yet. Yours could be the first. ✨", "Wall-nya masih kosong. Namamu bisa jadi yang pertama. ✨")}</p>;

  return (
    <div className="lg:mt-4" aria-live="polite">
      <div className="flex items-center gap-2.5">
        <span className="relative flex h-2.5 w-2.5" aria-hidden>
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-prcuisa opacity-60" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-prcuisa" />
        </span>
        <p className="annot">
          {feed ? L(`Supporters wall · ${feed.count} so far`, `Wall supporter · ${feed.count} orang sejauh ini`) : L("Supporters wall", "Wall supporter")}
        </p>
      </div>
      <ul className="mt-4 grid gap-2.5">
        <AnimatePresence initial={false}>
          {(feed?.recent ?? Array.from({ length: 3 }, () => null)).slice(0, limit).map((d, i) =>
            d ? (
              <motion.li
                key={`${d.name}${d.paidAt}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08, duration: 0.4 }}
                className="flex items-start gap-3 rounded-2xl border hairline bg-card/60 p-3.5"
              >
                <span
                  aria-hidden
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm font-semibold text-white"
                  style={{ background: `hsl(${hue(d.name)} 55% 42%)` }}
                >
                  {d.name.charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0 flex-1 text-sm">
                  <p className="leading-snug">
                    <strong className="font-semibold">{d.name}</strong>{" "}
                    <span className="text-charcoal/70">
                      {L("treated the lab to", "traktir")} {treatFor(d.amount)?.emoji ?? "💚"} <span className="font-mono">{rupiah(d.amount)}</span>
                    </span>
                  </p>
                  {d.message ? <p className="mt-1 break-words italic text-charcoal/85">“{d.message}”</p> : null}
                  {d.paidAt ? <p className="mt-1 font-mono text-[0.7rem] text-charcoal/50">{ago(d.paidAt, lang)}</p> : null}
                </div>
              </motion.li>
            ) : (
              <li key={i} aria-hidden className="h-[4.25rem] animate-pulse rounded-2xl bg-charcoal/[0.05]" />
            )
          )}
        </AnimatePresence>
      </ul>
    </div>
  );
}
