"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import type { PostSummary } from "@/lib/blog";
import { PostCard } from "./PostCard";
import { CATEGORIES, categoryPath, type CategoryValue } from "@/lib/categories";

/** Article list with category tabs, tag filter and search. The first (or pinned) article is shown large. */
export function BlogIndex({ posts, category, counts }: { posts: PostSummary[]; category?: CategoryValue; counts?: Partial<Record<CategoryValue, number>> }) {
  const [tag, setTag] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const cats = useRef<HTMLElement>(null);

  // On a phone the category row scrolls sideways: bring the current one into view.
  useEffect(() => {
    const row = cats.current;
    const cur = row?.querySelector<HTMLElement>('[aria-current="page"]');
    if (row && cur) row.scrollLeft = cur.offsetLeft - row.offsetLeft - 16;
  }, []);

  const tags = useMemo(() => {
    const count = new Map<string, number>();
    for (const p of posts) for (const t of p.tags) count.set(t, (count.get(t) ?? 0) + 1);
    return [...count.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([t]) => t);
  }, [posts]);

  const ordered = useMemo(() => [...posts.filter((p) => p.featured), ...posts.filter((p) => !p.featured)], [posts]);

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return ordered.filter(
      (p) =>
        (!tag || p.tags.includes(tag)) &&
        (!needle || `${p.title} ${p.excerpt} ${p.tags.join(" ")}`.toLowerCase().includes(needle))
    );
  }, [ordered, tag, q]);

  const filtering = Boolean(tag || q.trim());
  const [lead, ...rest] = shown;

  return (
    <>
      <nav ref={cats} aria-label="Categories" className="blog-cats">
        <a href="/blog" aria-current={!category ? "page" : undefined}>
          All
        </a>
        {CATEGORIES.map((c) => (
          <a key={c.value} href={categoryPath(c)} aria-current={category === c.value ? "page" : undefined}>
            <span aria-hidden>{c.emoji}</span> {c.label}
            {counts?.[c.value] ? <span className="blog-cats__n">{counts[c.value]}</span> : null}
          </a>
        ))}
      </nav>
      <div className="blog-tools">
        <label className="blog-search">
          <Search className="h-4 w-4 shrink-0 opacity-60" aria-hidden />
          <span className="sr-only">Search articles</span>
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search articles" />
          {q ? (
            <button type="button" onClick={() => setQ("")} aria-label="Clear search">
              <X className="h-4 w-4" aria-hidden />
            </button>
          ) : null}
        </label>
        {tags.length ? (
          <ul className="blog-tags" aria-label="Filter by topic">
            <li>
              <button type="button" aria-pressed={!tag} onClick={() => setTag(null)}>
                All
              </button>
            </li>
            {tags.map((t) => (
              <li key={t}>
                <button type="button" aria-pressed={tag === t} onClick={() => setTag(tag === t ? null : t)}>
                  {t}
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      {posts.length === 0 && category ? (
        <div className="blog-empty">
          <p className="annot">Segera terbit · Coming soon</p>
          <p>Artikel pertama di kategori ini sedang ditulis. The first articles in this category are on the way.</p>
          <a href="/blog">Baca artikel lain · Read other articles</a>
        </div>
      ) : shown.length === 0 ? (
        <div className="blog-empty">
          <p>No articles match{tag ? ` “${tag}”` : ""}{q ? ` “${q}”` : ""}.</p>
          <button
            type="button"
            onClick={() => {
              setTag(null);
              setQ("");
            }}
          >
            Show all articles
          </button>
        </div>
      ) : (
        <>
          {!filtering && lead ? (
            <div className="mb-6 sm:mb-8">
              <PostCard post={lead} lead priority />
            </div>
          ) : null}
          <div className="blog-grid">
            {(filtering ? shown : rest).map((p) => (
              <PostCard key={p.slug} post={p} />
            ))}
          </div>
        </>
      )}
    </>
  );
}
