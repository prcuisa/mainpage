/**
 * Morning Telegram reminder from the content calendar (content/calendar.json):
 * what to post or write today, what's coming tomorrow, and anything overdue.
 * On Mondays it also lists the whole week.
 *
 *   TELEGRAM_BOT_TOKEN=… TELEGRAM_CHAT_ID=… node scripts/telegram-calendar.mjs
 *   MODE=test        send a test message
 *   MODE=chat-id     print the chat IDs that have messaged the bot (to find yours)
 *   TODAY=YYYY-MM-DD  daily mode: send the reminder as if it were that day
 *   DRY_RUN=true     print the message instead of sending it
 *   TODAY=2026-12-14 pretend it's another day
 */
import fs from "node:fs";
import { SITE, STUDIO, esc, send, telegram } from "./lib/telegram.mjs";

const { TELEGRAM_BOT_TOKEN: token, MODE = "daily" } = process.env;

if (MODE === "chat-id") {
  if (!token) throw new Error("Set TELEGRAM_BOT_TOKEN first.");
  // donate.prcuisa.com may own the bot's webhook (Konfirmasi buttons); getUpdates is refused then.
  const updates = await telegram("getUpdates").catch((e) => {
    if (!/webhook/i.test(e.message)) throw e;
    console.log("This bot has a webhook (donate.prcuisa.com uses it for the Konfirmasi buttons), so this mode can't read chats.\nSend /chatid@YourBot in the group or in a private chat with the bot: it replies with the chat ID.");
    process.exit(0);
  });
  const chats = new Map(
    updates
      .map((u) => u.message?.chat ?? u.channel_post?.chat ?? u.my_chat_member?.chat)
      .filter(Boolean)
      .map((c) => [c.id, `${c.title || [c.first_name, c.last_name].filter(Boolean).join(" ") || c.username} (${c.type})`])
  );
  console.log(
    chats.size
      ? [...chats].map(([id, name]) => `Chat ID ${id} — ${name}`).join("\n")
      : "No messages yet: open your bot in Telegram, press Start or send any message (in a group: /start@YourBot), then run this again."
  );
  process.exit(0);
}

// Jakarta date, since the schedule is planned in WIB.
// TODAY (YYYY-MM-DD) simulates another day, e.g. from the workflow's "date" input.
const forced = (process.env.TODAY || "").trim();
if (forced && !(/^\d{4}-\d{2}-\d{2}$/.test(forced) && !Number.isNaN(Date.parse(`${forced}T00:00:00Z`)))) {
  throw new Error(`Date "${forced}" is not valid. Use YYYY-MM-DD, e.g. 2026-12-14.`);
}
const today = forced || new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);
const addDays = (iso, n) => {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
const label = (iso) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
const short = (iso) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("id-ID", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
const STATUS = { idea: "ide", writing: "ditulis", ready: "siap posting", posted: "terposting" };

const items = (JSON.parse(fs.readFileSync("content/calendar.json", "utf8")).items ?? []).filter((i) => i.date && i.title).sort((a, b) => a.date.localeCompare(b.date));
const carouselOf = (i) => i.carousel || (i.article ? `blog-${i.article}` : null);

function line(i, { date = false } = {}) {
  const icon = i.type === "social" ? "📱" : "📝";
  const head = `${icon} ${date ? `<i>${short(i.date)}</i> · ` : ""}<b>${esc(i.title)}</b> <i>(${STATUS[i.status] ?? i.status})</i>`;
  const extra = [];
  const c = carouselOf(i);
  if (i.type === "social" && c) extra.push(`→ <a href="${SITE}/carousel/${c}">Buka carousel</a> (bagikan / prompt video Gemini)`);
  if (i.type === "social" && !c) extra.push("→ Carousel belum ditautkan di kalender");
  if (i.type === "article" && !i.article) extra.push(`→ <a href="${STUDIO}/collection/posts/create">Tulis artikel</a>`);
  if (i.type === "article" && i.article) extra.push(`→ <a href="${SITE}/blog/${i.article}">Lihat artikel</a>`);
  if (i.keyword) extra.push(`🔎 ${esc(i.keyword)}`);
  if (i.affiliate) extra.push(`💰 ${esc(i.affiliate)}`);
  if (i.notes) extra.push(`📌 ${esc(i.notes)}`);
  return [head, ...extra.map((e) => `   ${e}`)].join("\n");
}

function message() {
  if (MODE === "test") return `✅ <b>Notifikasi PRCUISA tersambung.</b>\nPengingat kalender konten akan dikirim setiap pagi.\n\n<a href="${SITE}/carousel">Buka kalender</a>`;

  const on = (d) => items.filter((i) => i.date === d && i.status !== "posted");
  const now = on(today);
  const next = on(addDays(today, 1));
  const overdue = items.filter((i) => i.date < today && i.status !== "posted");
  const monday = new Date(`${today}T00:00:00Z`).getUTCDay() === 1;
  const week = monday ? items.filter((i) => i.date >= today && i.date <= addDays(today, 6)) : [];

  if (!now.length && !next.length && !week.length && !overdue.length) return null;

  const parts = [`☀️ <b>Konten PRCUISA · ${label(today)}</b>`];
  if (now.length) parts.push(`<b>Hari ini</b>\n${now.map((i) => line(i)).join("\n\n")}`);
  else parts.push("<b>Hari ini</b>\nTidak ada jadwal. Waktunya mencicil artikel berikutnya ✍️");
  if (next.length) parts.push(`<b>Besok</b>\n${next.map((i) => `${i.type === "social" ? "📱" : "📝"} ${esc(i.title)}`).join("\n")}`);
  if (monday && week.length) parts.push(`<b>Minggu ini</b>\n${week.map((i) => `${i.type === "social" ? "📱" : "📝"} <i>${short(i.date)}</i> · ${esc(i.title)}`).join("\n")}`);
  if (overdue.length)
    parts.push(
      `⚠️ <b>Terlewat (${overdue.length})</b>\n${overdue
        .slice(-5)
        .map((i) => `• <i>${short(i.date)}</i> · ${esc(i.title)}`)
        .join("\n")}\nSudah diposting? Ubah statusnya jadi Terposting.`
    );
  parts.push(`<a href="${SITE}/carousel">Kalender</a> · <a href="${STUDIO}/singleton/calendar">Ubah status</a>`);
  return parts.join("\n\n");
}

const text = message();
if (!text) {
  console.log(`Nothing scheduled around ${today}; no message sent.`);
  process.exit(0);
}
await send(text);
