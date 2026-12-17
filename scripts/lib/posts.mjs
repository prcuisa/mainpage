/** Reading articles' front matter (Keystatic YAML) without a YAML library. */
import fs from "node:fs";

/** A front matter value: plain, quoted or folded (>-) string. */
export function field(doc, key) {
  const fm = doc?.match(/^---\n([\s\S]*?)\n---/)?.[1];
  if (!fm) return undefined;
  const lines = fm.split("\n");
  const i = lines.findIndex((l) => l.startsWith(`${key}:`));
  if (i < 0) return undefined;
  const raw = lines[i].slice(key.length + 1).trim();
  if (/^[>|]-?$/.test(raw)) {
    const block = [];
    for (const l of lines.slice(i + 1)) {
      if (!/^\s+/.test(l)) break;
      block.push(l.trim());
    }
    return block.join(" ");
  }
  if (raw.startsWith("'")) return raw.slice(1, -1).replace(/''/g, "'");
  if (raw.startsWith('"')) return JSON.parse(raw);
  return raw;
}

/** Every English article: slug, file, raw text and the fields the scripts use. */
export function readPosts(dir = "content/posts") {
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".mdoc"))
    .map((f) => {
      const path = `${dir}/${f}`;
      const doc = fs.readFileSync(path, "utf8");
      return {
        slug: f.slice(0, -".mdoc".length),
        path,
        doc,
        title: field(doc, "title"),
        excerpt: field(doc, "excerpt"),
        draft: field(doc, "draft") === "true",
        autoPublish: field(doc, "autoPublish") === "true",
        publishedAt: (field(doc, "publishedAt") || "").slice(0, 10),
      };
    });
}

/** Indonesian translations, keyed by the article they translate. */
export function readTranslations(dir = "content/posts-id") {
  const map = new Map();
  if (!fs.existsSync(dir)) return map;
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".mdoc"))) {
    const doc = fs.readFileSync(`${dir}/${f}`, "utf8");
    const article = field(doc, "article");
    if (article) map.set(article, { title: field(doc, "title"), excerpt: field(doc, "excerpt") });
  }
  return map;
}
