"use client";
import { useEffect, useRef, useState } from "react";
import { ListTree } from "lucide-react";
import type { TocItem } from "@/lib/blog";

/** "On this page" box: open beside the article on desktop, collapsed above it on phones. Highlights the section being read. */
export function TableOfContents({ items, label = "On this page" }: { items: TocItem[]; label?: string }) {
  const [active, setActive] = useState(items[0]?.id ?? "");
  const box = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    if (box.current && window.matchMedia("(min-width: 1024px)").matches) box.current.open = true;
  }, []);

  useEffect(() => {
    const heads = items.map((i) => document.getElementById(i.id)).filter((h): h is HTMLElement => Boolean(h));
    if (!heads.length) return;
    const onScroll = () => {
      const line = window.innerHeight * 0.3;
      let current = heads[0].id;
      for (const h of heads) if (h.getBoundingClientRect().top <= line) current = h.id;
      setActive(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [items]);

  return (
    <details ref={box} className="toc-box">
      <summary>
        <ListTree className="h-4 w-4" aria-hidden />
        {label}
        <span className="toc-box__count">{items.length}</span>
      </summary>
      <ol className="toc">
        {items.map((i) => (
          <li key={i.id} data-level={i.level}>
            <a href={`#${i.id}`} aria-current={active === i.id ? "location" : undefined}>
              {i.text}
            </a>
          </li>
        ))}
      </ol>
    </details>
  );
}
