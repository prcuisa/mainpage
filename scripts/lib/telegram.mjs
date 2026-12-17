/** Shared Telegram helpers for the GitHub Actions scripts. */

export const SITE = "https://prcuisa.com";
export const STUDIO = `${SITE}/keystatic/branch/main`;

export const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export async function telegram(method, body) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) throw new Error("Add the TELEGRAM_BOT_TOKEN secret in GitHub (Settings → Secrets and variables → Actions).");
  // The connection to Telegram from GitHub's runners sometimes times out: try a few times.
  for (let attempt = 1; ; attempt++) {
    let retry = false;
    try {
      const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body ?? {}),
        signal: AbortSignal.timeout(30000),
      });
      const json = await res.json();
      if (json.ok) return json.result;
      retry = res.status === 429 || res.status >= 500;
      if (!retry || attempt >= 5) throw new Error(`Telegram ${method}: ${json.description}`);
      const wait = (json.parameters?.retry_after ?? 0) * 1000;
      await new Promise((r) => setTimeout(r, Math.max(wait, attempt * 10000)));
      continue;
    } catch (err) {
      if (retry || attempt >= 5 || String(err.message).startsWith(`Telegram ${method}:`)) throw err;
      console.log(`Telegram ${method}: ${err.cause?.code ?? err.name}, retrying (${attempt}/4)…`);
      await new Promise((r) => setTimeout(r, attempt * 15000));
    }
  }
}

/**
 * Sends an HTML message to TELEGRAM_CHAT_ID, or prints it when DRY_RUN=true.
 * `buttons`: rows of link buttons under the message, e.g. [[{ text: "👀 Review", url }]].
 */
export async function send(text, { preview = false, buttons } = {}) {
  const rows = (buttons ?? []).map((r) => r.filter((b) => b && b.url)).filter((r) => r.length);
  if (process.env.DRY_RUN === "true") {
    console.log(text);
    for (const r of rows) console.log(r.map((b) => `[${b.text}](${b.url})`).join("  "));
    console.log("---");
    return;
  }
  const chat = process.env.TELEGRAM_CHAT_ID;
  if (!chat) throw new Error("Add the TELEGRAM_CHAT_ID secret in GitHub (Settings → Secrets and variables → Actions).");
  // Telegram caps a message at 4096 characters.
  await telegram("sendMessage", {
    chat_id: chat,
    text: text.slice(0, 4000),
    parse_mode: "HTML",
    link_preview_options: { is_disabled: !preview },
    ...(rows.length ? { reply_markup: { inline_keyboard: rows.slice(0, 20) } } : {}),
  });
  console.log("Sent.");
}

/** True when both secrets are set (notifications are optional). */
export const configured = () => process.env.DRY_RUN === "true" || Boolean(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID);

/** Studio page to edit an article (untick Draft and save to publish it now, or change its date). */
export const editUrl = (slug) => `${STUDIO}/collection/posts/item/${slug}`;
/** Signed-in preview of an article, drafts included. */
export const previewUrl = (slug, lang = "en") => `${SITE}/preview/${slug}${lang === "id" ? "/id" : ""}`;
/** Carousel studio page of an article: slides, caption and the Gemini video prompt. */
export const carouselUrl = (slug, lang = "en") => `${SITE}/carousel/blog-${slug}${lang === "id" ? "-id" : ""}`;

/** Today in Jakarta (the schedule is planned in WIB), or TODAY=YYYY-MM-DD. */
export function todayWib() {
  const forced = (process.env.TODAY || "").trim();
  if (forced && !(/^\d{4}-\d{2}-\d{2}$/.test(forced) && !Number.isNaN(Date.parse(`${forced}T00:00:00Z`)))) {
    throw new Error(`Date "${forced}" is not valid. Use YYYY-MM-DD, e.g. 2026-12-14.`);
  }
  return forced || new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);
}
export const addDays = (iso, n) => {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
export const dateLabel = (iso) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
