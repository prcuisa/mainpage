/**
 * 06:00 WIB: publishes scheduled drafts. An article with Draft and "Terbit otomatis" ticked
 * goes live on its Publish date: Draft is unticked here, then the workflow commits and pushes,
 * Vercel deploys, and scripts/telegram-article-live.mjs announces it with the post buttons.
 *
 *   node scripts/auto-publish.mjs            edit the files (the workflow commits them)
 *   DRY_RUN=true node scripts/auto-publish.mjs   list what would be published
 *   TODAY=YYYY-MM-DD                          pretend it's another day
 *   SLUG=<web address>                        publish this one draft now, whatever its date
 *   ANY_HOUR=true                             don't wait for 06:00 WIB (runs started by hand)
 *
 * The workflow runs hourly because GitHub starts scheduled runs late; before 06:00 WIB a run
 * does nothing, so an article never goes live in the night before its date.
 *
 * Calendar items linked to a published article move from Idea/Writing to "Ready to post".
 * Writes `published=<slugs>` to $GITHUB_OUTPUT.
 */
import fs from "node:fs";
import { readPosts } from "./lib/posts.mjs";
import { todayWib } from "./lib/telegram.mjs";

const today = todayWib();
const only = (process.env.SLUG || "").trim();
const hourWib = new Date(Date.now() + 7 * 3600e3).getUTCHours();
if (!only && !process.env.TODAY && process.env.ANY_HOUR !== "true" && hourWib < 6) {
  console.log(`It's ${hourWib}:00 WIB; articles go live from 06:00. Nothing to do yet.`);
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, "published=\n");
  process.exit(0);
}
const due = readPosts().filter((p) => p.draft && (only ? p.slug === only : p.autoPublish && p.publishedAt && p.publishedAt <= today));

if (only && !due.length) throw new Error(`No draft called "${only}" in content/posts (already published, or a typo?).`);
if (!due.length) {
  console.log(`Nothing scheduled for ${today}.`);
} else {
  for (const p of due) {
    console.log(`${process.env.DRY_RUN === "true" ? "Would publish" : "Publishing"}: ${p.slug} (${p.publishedAt})`);
    if (process.env.DRY_RUN === "true") continue;
    let doc = p.doc.replace(/^draft: true$/m, "draft: false").replace(/^autoPublish: true\n/m, "");
    // Published early by hand: the date becomes today so the blog orders it correctly.
    if (only && p.publishedAt > today) doc = doc.replace(/^publishedAt: .*$/m, `publishedAt: '${today}'`);
    fs.writeFileSync(p.path, doc);
  }
  const CAL = "content/calendar.json";
  if (process.env.DRY_RUN !== "true" && fs.existsSync(CAL)) {
    const cal = JSON.parse(fs.readFileSync(CAL, "utf8"));
    const slugs = new Set(due.map((p) => p.slug));
    let moved = 0;
    for (const i of cal.items ?? []) {
      if (slugs.has(i.article) && (i.status === "idea" || i.status === "writing")) (i.status = "ready"), moved++;
    }
    if (moved) fs.writeFileSync(CAL, `${JSON.stringify(cal, null, 2)}\n`);
  }
}
if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `published=${due.map((p) => p.slug).join(" ")}\n`);
