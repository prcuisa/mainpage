/**
 * 19:00 WIB: what publishes tomorrow, so there's an evening to review it.
 *  - scheduled drafts (Terbit otomatis): 👀 Review · ✏️ Edit / tunda · 🚀 Terbitkan sekarang
 *  - drafts dated tomorrow that are not scheduled yet: a nudge to tick "Terbit otomatis"
 *  - calendar articles for tomorrow that have no article yet
 *
 *   DRY_RUN=true node scripts/telegram-review.mjs      print instead of sending
 *   TODAY=YYYY-MM-DD                                  pretend it's another day
 */
import fs from "node:fs";
import { readPosts, readTranslations } from "./lib/posts.mjs";
import { SITE, STUDIO, addDays, configured, dateLabel, editUrl, esc, previewUrl, send, todayWib } from "./lib/telegram.mjs";

if (!configured()) {
  console.log("Telegram secrets not set; skipping.");
  process.exit(0);
}

const tomorrow = addDays(todayWib(), 1);
const posts = readPosts();
const ids = readTranslations();
const drafts = posts.filter((p) => p.draft && p.publishedAt === tomorrow);
const calendar = (JSON.parse(fs.readFileSync("content/calendar.json", "utf8")).items ?? []).filter(
  (i) => i.date === tomorrow && i.type === "article" && i.status !== "posted" && !(i.article && posts.some((p) => p.slug === i.article))
);
const ACTIONS = process.env.GITHUB_REPOSITORY ? `https://github.com/${process.env.GITHUB_REPOSITORY}/actions/workflows/auto-publish.yml` : null;

if (!drafts.length && !calendar.length) {
  console.log(`Nothing publishes on ${tomorrow}.`);
  process.exit(0);
}

const clip = (s, n) => (s.length > n ? `${s.slice(0, n - 3)}…` : s);

for (const p of drafts) {
  const id = ids.get(p.slug);
  const text = [
    p.autoPublish ? `🗓️ <b>Besok terbit otomatis · 06:00 WIB</b>` : `✋ <b>Draft untuk besok belum dijadwalkan</b>`,
    `<i>${esc(dateLabel(tomorrow))}</i>`,
    "",
    id ? `🇮🇩 <b>${esc(id.title)}</b>` : "🇮🇩 <i>Belum ada versi Indonesia</i>",
    `🇬🇧 ${esc(p.title ?? p.slug)}`,
    (id?.excerpt ?? p.excerpt) ? `\n<i>${esc(clip(id?.excerpt ?? p.excerpt, 200))}</i>` : "",
    "",
    p.autoPublish
      ? "Cek dulu malam ini. Kalau mau ditunda: Edit → ganti Publish date. Kalau sudah oke, biarkan saja — besok pagi terbit sendiri dan kamu dapat notifikasi untuk posting ke IG &amp; TikTok."
      : "Centang <b>Terbit otomatis di Publish date</b> di CMS supaya besok 06:00 terbit sendiri, atau terbitkan manual (hapus centang Draft → Save).",
  ]
    .filter((x) => x !== "")
    .join("\n");
  await send(text, {
    buttons: [
      [id ? { text: "👀 Review 🇮🇩", url: previewUrl(p.slug, "id") } : null, { text: id ? "👀 Review 🇬🇧" : "👀 Review", url: previewUrl(p.slug) }],
      [{ text: p.autoPublish ? "✏️ Edit / tunda" : "🗓️ Jadwalkan", url: editUrl(p.slug) }, ACTIONS ? { text: "🚀 Terbitkan sekarang", url: ACTIONS } : null],
    ],
  });
}

if (calendar.length) {
  await send(
    [
      `⚠️ <b>Besok jadwal artikel, tapi belum ada draft-nya</b>`,
      ...calendar.map((i) => `• ${esc(i.title)}${i.keyword ? ` <i>(🔎 ${esc(i.keyword)})</i>` : ""}`),
      "",
      "Tulis sekarang, atau geser tanggalnya di kalender.",
    ].join("\n"),
    { buttons: [[{ text: "✍️ Tulis artikel", url: `${STUDIO}/collection/posts/create` }, { text: "🗓️ Kalender", url: `${SITE}/carousel` }]] }
  );
}
