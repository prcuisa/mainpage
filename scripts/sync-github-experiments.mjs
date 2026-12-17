/**
 * Adds new public GitHub repositories to Experiments & labs (content/experiments.json).
 *
 * Every repo the sync has seen is remembered in content/github-sync.json, so an entry
 * you delete in the CMS is not added back. Forks, archived repos, the profile repo and
 * repos already linked from a project or experiment are skipped.
 *
 *   GITHUB_TOKEN=… node scripts/sync-github-experiments.mjs            # add repos created since the last run
 *   INCLUDE_EXISTING=true node scripts/sync-github-experiments.mjs     # also add older repos not listed yet
 *
 * The first run only records the repos that exist today, unless INCLUDE_EXISTING is set.
 */
import fs from "node:fs";

const OWNER = process.env.GITHUB_OWNER || "prcuisa";
const SKIP = new Set([OWNER.toLowerCase(), "prcuisa-page"]);
const EXP = "content/experiments.json";
const PROJECTS = "content/projects.json";
const STATE = "content/github-sync.json";

const read = (f, fallback) => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : fallback);
const write = (f, v) => fs.writeFileSync(f, `${JSON.stringify(v, null, 2)}\n`);
const norm = (u) => (u || "").toLowerCase().replace(/\.git$/, "").replace(/\/+$/, "");

async function repos() {
  if (process.env.REPOS_JSON) return read(process.env.REPOS_JSON, []); // offline testing
  const out = [];
  for (let page = 1; ; page++) {
    const res = await fetch(`https://api.github.com/users/${OWNER}/repos?type=owner&sort=created&per_page=100&page=${page}`, {
      headers: { Accept: "application/vnd.github+json", ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}) },
    });
    if (!res.ok) throw new Error(`GitHub API ${res.status}: ${await res.text()}`);
    const batch = await res.json();
    out.push(...batch);
    if (batch.length < 100) return out;
  }
}

const CATEGORY_RULES = [
  ["Games", /\b(game|games|gaming|quiz|puzzle|arcade)\b/],
  ["Hardware & IoT", /\b(iot|esp32|esp8266|arduino|raspberry|hardware|sensor|mqtt|firmware)\b/],
  ["Web3", /\b(web3|crypto|blockchain|nft|solidity|defi|token|wallet)\b/],
  ["AI", /\b(ai|llm|gpt|openai|claude|gemini|agent|chatbot|chat|ml|rag)\b/],
  ["Automation", /\b(bot|automation|automate|n8n|scraper|cron|workflow)\b/],
  ["Utilities", /\b(tool|tools|util|utils|utility|generator|converter|cli|qr)\b/],
];

function category(r) {
  const hay = `${r.name.replace(/[-_]/g, " ")} ${r.description || ""} ${(r.topics || []).join(" ")}`.toLowerCase();
  return CATEGORY_RULES.find(([, re]) => re.test(hay))?.[0] ?? "Web";
}

const title = (name) =>
  name
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((w) => (/\d/.test(w) ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1)))
    .join(" ");

function slug(name, taken) {
  const base = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "repo";
  let s = base;
  for (let i = 2; taken.has(s); i++) s = `${base}-${i}`;
  taken.add(s);
  return s;
}

const exp = read(EXP, { items: [] });
const projects = read(PROJECTS, { items: [] });
const state = read(STATE, null);
const firstRun = !state;
const seen = new Set((state?.seen ?? []).map((s) => s.toLowerCase()));
const includeExisting = process.env.INCLUDE_EXISTING === "true";

const linked = new Set([...exp.items.map((e) => norm(e.repo)), ...projects.items.map((p) => norm(p.repo))].filter(Boolean));
const slugs = new Set(exp.items.map((e) => e.slug));

const all = (await repos()).filter((r) => !r.private && !r.fork && !r.archived && !SKIP.has(r.name.toLowerCase()));
const added = [];
for (const r of all.sort((a, b) => b.created_at.localeCompare(a.created_at))) {
  const key = r.full_name.toLowerCase();
  const wanted = !linked.has(norm(r.html_url)) && (includeExisting || (!firstRun && !seen.has(key)));
  seen.add(key);
  if (!wanted) continue;
  const entry = {
    name: title(r.name),
    slug: slug(r.name, slugs),
    category: category(r),
    status: "experiment",
    note: (r.description || "").trim() || "A new build on GitHub.",
    year: r.created_at.slice(0, 4),
    ...(r.language ? { stack: r.language } : {}),
    ...(r.homepage ? { demo: r.homepage } : {}),
    repo: r.html_url,
    hidden: false,
  };
  added.push(entry);
}

if (added.length) {
  exp.items = [...added, ...exp.items];
  write(EXP, exp);
}
write(STATE, { owner: OWNER, seen: [...seen].sort() });

console.log(firstRun && !includeExisting ? `First run: recorded ${seen.size} existing repos, nothing added.` : `Added ${added.length}: ${added.map((a) => a.name).join(", ") || "none"}`);
if (process.env.GITHUB_OUTPUT) {
  fs.appendFileSync(process.env.GITHUB_OUTPUT, `added=${added.map((a) => a.name).join(", ")}\n`);
  // For the Telegram notification.
  fs.appendFileSync(process.env.GITHUB_OUTPUT, `added_json=${JSON.stringify(added.map(({ name, category, note, repo, demo }) => ({ name, category, note, repo, demo })))}\n`);
}
