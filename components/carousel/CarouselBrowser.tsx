"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight } from "lucide-react";

export type CarouselCard = {
  slug: string;
  title: string;
  slides: number;
  lang: "id" | "en";
  kind: "article" | "studio";
  meta: string;
  /** Project slug, or "" for carousels that belong to no project. */
  group: string;
  thumbs: string[];
};

export type CarouselGroup = { id: string; label: string };

const OTHER = "lainnya";

/** The carousel list, split into one tab per project so the page stays short. */
export function CarouselBrowser({ cards, groups }: { cards: CarouselCard[]; groups: CarouselGroup[] }) {
  const tabs = useMemo(() => {
    const list = groups.map((g) => ({ ...g, count: cards.filter((c) => c.group === g.id).length }));
    const other = cards.filter((c) => !c.group).length;
    return [...list, ...(other ? [{ id: OTHER, label: "Lainnya", count: other }] : [])].filter((t) => t.count > 0);
  }, [cards, groups]);
  const [active, setActive] = useState(tabs[0]?.id ?? OTHER);

  // Remember the tab in the address (#markets), so a refresh or a shared link opens it.
  useEffect(() => {
    const fromHash = decodeURIComponent(window.location.hash.slice(1));
    if (tabs.some((t) => t.id === fromHash)) setActive(fromHash);
  }, [tabs]);

  const pick = (id: string) => {
    setActive(id);
    history.replaceState(null, "", `#${id}`);
  };

  const shown = cards.filter((c) => (active === OTHER ? !c.group : c.group === active));
  const sections = [
    { title: "Dari artikel", note: "Otomatis untuk setiap artikel dan terjemahannya", items: shown.filter((c) => c.kind === "article") },
    { title: "Dibuat di Studio", note: "Disusun manual di Studio → Social carousels", items: shown.filter((c) => c.kind === "studio") },
  ];

  return (
    <div className="carousel-browser">
      <div className="carousel-tabs" role="tablist" aria-label="Project">
        {tabs.map((t) => (
          <button key={t.id} type="button" role="tab" aria-selected={active === t.id} className="carousel-tab" onClick={() => pick(t.id)}>
            {t.label} <span>{t.count}</span>
          </button>
        ))}
      </div>
      <div role="tabpanel">
        {sections.map((group) =>
          group.items.length ? (
            <section key={group.title} className="carousel-section" aria-label={group.title}>
              <header>
                <h2>
                  {group.title} <span className="text-[rgb(var(--rgb-charcoal)/0.45)]">· {group.items.length}</span>
                </h2>
                <p>{group.note}</p>
              </header>
              <ul className="carousel-cards">
                {group.items.map((c) => (
                  <li key={c.slug}>
                    <a href={`/carousel/${c.slug}`} className="carousel-card">
                      <div className="carousel-card__stack" aria-hidden>
                        {c.thumbs.map((src, i) => (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img key={src} src={src} alt="" width={1080} height={1350} loading="lazy" data-depth={c.thumbs.length - 1 - i} />
                        ))}
                      </div>
                      <div className="carousel-card__body">
                        <strong>
                          {c.title}
                          <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden />
                        </strong>
                        <span>
                          {c.slides} slide · {c.lang === "id" ? "ID" : "EN"} · {c.meta}
                        </span>
                      </div>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ) : null
        )}
      </div>
    </div>
  );
}
