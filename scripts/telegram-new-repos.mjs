/**
 * Telegram message for repos the daily sync just added to Experiments & labs.
 *   ADDED_JSON='[{"name":…,"category":…,"note":…,"repo":…,"demo":…}]' node scripts/telegram-new-repos.mjs
 */
import { SITE, STUDIO, configured, esc, send } from "./lib/telegram.mjs";

const added = JSON.parse(process.env.ADDED_JSON || "[]");
if (!added.length) process.exit(0);
if (!configured()) {
  console.log("Telegram secrets not set; skipping.");
  process.exit(0);
}

const list = added
  .map((r) =>
    [
      `🧪 <b>${esc(r.name)}</b> · ${esc(r.category)}`,
      r.note ? `<i>${esc(r.note)}</i>` : "",
      [`<a href="${r.repo}">Repo</a>`, r.demo ? `<a href="${r.demo}">Demo</a>` : ""].filter(Boolean).join(" · "),
    ]
      .filter(Boolean)
      .join("\n")
  )
  .join("\n\n");

await send(
  [
    `🆕 <b>${added.length > 1 ? `${added.length} repo baru` : "Repo baru"} masuk ke Experiments &amp; labs</b>`,
    list,
    `Tampil di <a href="${SITE}/#experiments">prcuisa.com</a> setelah deploy (±2–4 menit). Kategori dan catatan diisi otomatis: rapikan atau sembunyikan di <a href="${STUDIO}/singleton/experiments">Studio</a>.`,
  ].join("\n\n")
);
