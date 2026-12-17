/**
 * After a push to main: if it publishes an article (new, or Draft unticked) or adds an
 * Indonesian translation of a published article, wait until prcuisa.com serves that
 * commit, then announce it on Telegram with the links to read and share it.
 *
 *   BEFORE=<sha> AFTER=<sha> node scripts/telegram-article-live.mjs
 *   DRY_RUN=true    print instead of sending; SKIP_WAIT=true to not wait for the deploy
 */
import { execFileSync } from "node:child_process";
import { SITE, carouselUrl, configured, esc, send } from "./lib/telegram.mjs";
import { field, readTranslations } from "./lib/posts.mjs";

const { BEFORE, AFTER = "HEAD" } = process.env;
const git = (...args) => execFileSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
const show = (rev, path) => {
  try {
    return git("show", `${rev}:${path}`);
  } catch {
    return null; // file didn't exist at that commit
  }
};

const published = (doc) => doc !== null && field(doc, "draft") !== "true";

if (!BEFORE || /^0+$/.test(BEFORE)) {
  console.log("No previous commit to compare with.");
  process.exit(0);
}
if (!configured()) {
  console.log("Telegram secrets not set; skipping.");
  process.exit(0);
}

const changed = git("diff", "--name-only", "--diff-filter=AM", BEFORE, AFTER, "--", "content/posts", "content/posts-id")
  .split("\n")
  .filter((f) => f.endsWith(".mdoc"));

const live = [];
for (const path of changed) {
  const now = show(AFTER, path);
  const was = show(BEFORE, path);
  if (path.startsWith("content/posts/")) {
    const slug = path.slice("content/posts/".length, -".mdoc".length);
    if (published(now) && !published(was)) live.push({ lang: "en", slug, title: field(now, "title"), excerpt: field(now, "excerpt"), path: `/blog/${slug}` });
  } else if (was === null) {
    // A new translation goes live with its article.
    const slug = field(now, "article");
    if (slug && published(show(AFTER, `content/posts/${slug}.mdoc`))) live.push({ lang: "id", slug, title: field(now, "title"), excerpt: field(now, "excerpt"), path: `/blog/${slug}/id` });
  }
}

if (!live.length) {
  console.log("No newly published articles in this push.");
  process.exit(0);
}

// Wait for prcuisa.com to serve this commit (Vercel builds take a few minutes).
let deployed = process.env.SKIP_WAIT === "true";
for (let i = 0; !deployed && i < 60; i++) {
  try {
    const s = await (await fetch(`${SITE}/api/cms/status?t=${Date.now()}`, { cache: "no-store" })).json();
    deployed = Boolean(s.sha) && (s.sha === AFTER || s.sha.startsWith(AFTER));
  } catch {
    /* try again */
  }
  if (!deployed) await new Promise((r) => setTimeout(r, 15000));
}

const head = deployed
  ? "🚀 <b>Artikel baru live di prcuisa.com</b>"
  : "⏳ <b>Artikel baru terbit, deploy masih berjalan</b>\nCoba buka beberapa menit lagi.";

// One message per article. Indonesian first (the audience), English as the second link.
const ids = readTranslations();
const bySlug = new Map();
for (const a of live) {
  const e = bySlug.get(a.slug) ?? { slug: a.slug };
  e[a.lang] = a;
  if (a.lang === "en" && ids.has(a.slug)) e.id ??= { lang: "id", slug: a.slug, ...ids.get(a.slug), path: `/blog/${a.slug}/id` };
  bySlug.set(a.slug, e);
}

for (const e of bySlug.values()) {
  const a = e.id ?? e.en;
  const other = e.id && e.en ? e.en : null;
  const text = [
    head,
    "",
    `${a.lang === "id" ? "🇮🇩" : "🇬🇧"} <b>${esc(a.title ?? a.slug)}</b>`,
    other ? `🇬🇧 ${esc(other.title ?? other.slug)}` : "",
    a.excerpt ? `<i>${esc(a.excerpt.length > 180 ? `${a.excerpt.slice(0, 177)}…` : a.excerpt)}</i>` : "",
    `📖 ${SITE.replace("https://", "")}${a.path}`,
    "",
    "📣 <b>Saatnya posting</b>",
    "1. Instagram: buka Carousel → Simpan slide → salin caption → posting (feed) + Story dengan link.",
    "2. TikTok / Reels: di halaman yang sama, salin prompt video Gemini → render → unggah.",
    "3. Tandai Terposting di kalender ✅",
  ]
    .filter((x, i, arr) => x !== "" || arr[i - 1] !== "")
    .join("\n");
  await send(text, {
    preview: true,
    buttons: [
      [{ text: "📖 Baca", url: `${SITE}${a.path}` }, other ? { text: "🇬🇧 English", url: `${SITE}${other.path}` } : null],
      [{ text: "📱 Carousel & caption", url: carouselUrl(a.slug, a.lang) }, { text: "🎬 Prompt video", url: `${carouselUrl(a.slug, a.lang)}#video` }],
      [{ text: "✅ Tandai terposting di kalender", url: `${SITE}/carousel` }],
    ],
  });
}
