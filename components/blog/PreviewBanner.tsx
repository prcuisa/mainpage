import type { Post } from "@/lib/blog";
import { formatDate } from "@/lib/blog";

const STUDIO = "/keystatic/branch/main/collection/posts/item";

/** Shown on /preview pages: what state the article is in, and where to change it. */
export function PreviewBanner({ p }: { p: Post }) {
  const state = !p.draft
    ? "Sudah terbit"
    : p.autoPublish
      ? `Terbit otomatis ${formatDate(p.publishedAt, "id")} · 06:00 WIB`
      : "Draft · belum dijadwalkan";
  return (
    <div className="preview-banner" role="status">
      <span className="preview-banner__state">
        <span className="preview-banner__dot" aria-hidden />
        <span>
          <b>Pratinjau</b> · {state}
        </span>
      </span>
      <a href={`${STUDIO}/${p.slug}`}>Edit / jadwalkan</a>
      {p.draft ? null : <a href={`/blog/${p.slug}${p.lang === "id" ? "/id" : ""}`}>Lihat versi live</a>}
    </div>
  );
}
