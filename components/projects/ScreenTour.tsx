"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Screen } from "@/config/projects";
import { cn, pad2 } from "@/lib/utils";
import { PhoneMockup } from "./PhoneMockup";

/**
 * "Inside the app": a guided tour of a project's real screens.
 * Desktop: numbered list of screens beside one large frame. Touch/small screens:
 * a swipeable strip (scroll-snap), so it works without JS too.
 */
export function ScreenTour({ screens, name, domain, color }: { screens: Screen[]; name: string; domain: string; color: string }) {
  const [active, setActive] = useState(0);
  const strip = useRef<HTMLDivElement>(null);
  const s = screens[active];

  const go = (i: number) => {
    const n = (i + screens.length) % screens.length;
    setActive(n);
    const el = strip.current?.children[n] as HTMLElement | undefined;
    el?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "start" });
  };

  const onScroll = () => {
    const el = strip.current;
    if (!el) return;
    const w = (el.children[0] as HTMLElement | undefined)?.offsetWidth ?? 1;
    const i = Math.round(el.scrollLeft / (w + 16));
    if (i !== active && i >= 0 && i < screens.length) setActive(i);
  };

  return (
    <div>
      {/* Large screens: list + stage */}
      <div className="hidden gap-10 lg:grid lg:grid-cols-12">
        <ol className="border-t hairline lg:col-span-4" role="tablist" aria-label={`${name} screens`}>
          {screens.map((x, i) => (
            <li key={x.image} className="border-b hairline">
              <button
                type="button"
                role="tab"
                aria-selected={i === active}
                aria-controls="screen-stage"
                onClick={() => setActive(i)}
                className={cn("group flex w-full items-start gap-4 py-4 text-left transition-colors", i === active ? "text-charcoal" : "text-charcoal/55 hover:text-charcoal")}
              >
                <span className="mt-1 font-mono text-[0.72rem] tracking-[0.08em]" style={i === active ? { color } : undefined}>
                  {pad2(i + 1)}
                </span>
                <span className="flex-1">
                  <span className="flex items-center gap-2 font-display text-xl font-medium">
                    {x.title}
                    {x.device === "mobile" && <span className="rounded-full border hairline px-2 py-0.5 font-mono text-[0.6rem] uppercase tracking-[0.08em] text-charcoal/60">Phone</span>}
                  </span>
                  {i === active && x.caption && <span className="mt-2 block text-[0.95rem] leading-relaxed text-charcoal/75">{x.caption}</span>}
                </span>
              </button>
            </li>
          ))}
        </ol>
        <div id="screen-stage" role="tabpanel" className="flex flex-col justify-center lg:col-span-8 lg:min-h-[560px]">
          <Frame screen={s} name={name} domain={domain} priority={false} />
          <div className="mt-4 flex items-center justify-between font-mono text-[0.72rem] uppercase tracking-[0.08em] text-charcoal/60">
            <span>
              {pad2(active + 1)} / {pad2(screens.length)} · {s.title}
            </span>
            <span className="flex gap-2">
              <Arrow label="Previous screen" onClick={() => go(active - 1)} icon={<ChevronLeft className="h-4 w-4" aria-hidden />} />
              <Arrow label="Next screen" onClick={() => go(active + 1)} icon={<ChevronRight className="h-4 w-4" aria-hidden />} />
            </span>
          </div>
        </div>
      </div>

      {/* Phones and tablets: swipe */}
      <div className="lg:hidden">
        <div ref={strip} onScroll={onScroll} className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-4 [scrollbar-width:none] sm:-mx-8 sm:scroll-px-8 sm:px-8">
          {screens.map((x) => (
            <figure key={x.image} className={cn("shrink-0 snap-start", x.device === "mobile" ? "w-[62%] sm:w-[38%]" : "w-[88%] sm:w-[75%]")}>
              <Frame screen={x} name={name} domain={domain} />
              <figcaption className="mt-4">
                <span className="block font-display text-lg font-medium">{x.title}</span>
                {x.caption && <span className="mt-1 block text-sm leading-relaxed text-charcoal/70">{x.caption}</span>}
              </figcaption>
            </figure>
          ))}
        </div>
        <div className="mt-2 flex justify-center gap-2" aria-hidden>
          {screens.map((x, i) => (
            <span key={x.image} className="h-1.5 rounded-full transition-all duration-300" style={{ width: i === active ? 22 : 6, background: i === active ? color : "rgb(var(--rgb-charcoal) / 0.2)" }} />
          ))}
        </div>
      </div>
    </div>
  );
}

function Arrow({ label, onClick, icon }: { label: string; onClick: () => void; icon: React.ReactNode }) {
  return (
    <button type="button" aria-label={label} onClick={onClick} className="grid h-9 w-9 place-items-center rounded-full border hairline text-charcoal transition-colors hover:bg-card">
      {icon}
    </button>
  );
}

function Frame({ screen, name, domain, priority = false }: { screen: Screen; name: string; domain: string; priority?: boolean }) {
  const alt = `${name} — ${screen.title}`;
  if (screen.device === "mobile") {
    return <PhoneMockup src={screen.image} alt={alt} bar={screen.bar} sizes="280px" className="mx-auto w-full max-w-[280px] pb-6" />;
  }
  return (
    <div className="overflow-hidden rounded-lg border hairline bg-card shadow-[0_30px_60px_-34px_rgba(0,0,0,0.4)]">
      <div className="flex items-center gap-3 border-b hairline px-4 py-2.5">
        <span className="flex gap-1.5" aria-hidden>
          <span className="h-2.5 w-2.5 rounded-full bg-charcoal/15" />
          <span className="h-2.5 w-2.5 rounded-full bg-charcoal/15" />
          <span className="h-2.5 w-2.5 rounded-full bg-charcoal/15" />
        </span>
        <span className="truncate rounded-md bg-charcoal/[0.06] px-3 py-1 font-mono text-[0.68rem] text-charcoal/60">{domain}</span>
      </div>
      <div className="relative aspect-[16/10]">
        <Image src={screen.image} alt={alt} fill sizes="(min-width: 1024px) 60vw, 88vw" className="object-cover object-top" priority={priority} />
      </div>
    </div>
  );
}
