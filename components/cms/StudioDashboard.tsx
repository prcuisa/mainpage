"use client";
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowRight,
  ArrowUpRight,
  AtSign,
  Boxes,
  Check,
  CircleAlert,
  FlaskConical,
  FolderKanban,
  HeartHandshake,
  NotebookPen,
  Languages,
  GalleryHorizontal,
  PenLine,
  Heading,
  Layers,
  Menu,
  Search,
  Sparkles,
  Workflow,
  type LucideIcon,
} from "lucide-react";
import { allExperiments, featuredProjects, experiments } from "@/config/projects";
import { disciplines, process, stackLayers } from "@/config/content";
import { navigation } from "@/config/navigation";
import { seo, site } from "@/config/site";
import { socialLinks } from "@/config/social";
import { donation } from "@/config/donation";
import { CMS_BRANCH, CMS_REPO, gh, liveStatus, short, timeAgo, type GhCommit, type GhUser, type LiveStatus } from "@/lib/cms";

/* ------------------------------------------------------------------ */
/* What the dashboard knows about the published content                */
/* ------------------------------------------------------------------ */

const homeTitle = seo.titleOverride ?? `${site.name} — ${site.identity}`;

const seoChecks = [
  { ok: seo.description.length >= 120 && seo.description.length <= 160, label: `Meta description ${seo.description.length} chars`, hint: "aim for 120–160" },
  { ok: homeTitle.length <= 60, label: `Title ${homeTitle.length} chars`, hint: "keep ≤ 60" },
  { ok: seo.keywords.length >= 5, label: `${seo.keywords.length} keywords`, hint: "5 or more" },
  { ok: Boolean(seo.googleSiteVerification), label: "Search Console verified", hint: "add the token" },
  { ok: seo.allowIndexing, label: seo.allowIndexing ? "Indexing on" : "Indexing off", hint: "site is hidden from Google" },
  {
    ok: featuredProjects.every((p) => p.seoDescription.length >= 100 && p.seoDescription.length <= 170),
    label: "Project SEO descriptions",
    hint: "100–170 chars each",
  },
];
const seoScore = seoChecks.filter((c) => c.ok).length;

type PostStats = { published: number; drafts: number; translated?: number; latest: { slug: string; title: string; publishedAt: string }[] };
const articleMeta = (p: PostStats | null) => (p ? `${p.published} published${p.drafts ? ` · ${p.drafts} draft${p.drafts > 1 ? "s" : ""}` : ""}` : "Loading…");

type Card = { key: string; title: string; body: string; meta: string; icon: LucideIcon; tone: string };
type Group = { title: string; note: string; cards: Card[] };

const groups: Group[] = [
  {
    title: "Blog",
    note: "Articles at prcuisa.com/blog",
    cards: [
      {
        key: "collection/posts/create",
        title: "Write a new article",
        body: "Rich editor with headings, images, tables, code, video, callouts and raw HTML.",
        meta: "Saved as a draft until you untick Draft",
        icon: PenLine,
        tone: "electric",
      },
      {
        key: "collection/posts",
        title: "All articles",
        body: "Edit, publish, pin or delete articles, and set their cover, tags and SEO.",
        meta: "ARTICLES",
        icon: NotebookPen,
        tone: "teal",
      },
      {
        key: "collection/translations",
        title: "Indonesian translations",
        body: "Bahasa Indonesia versions of articles, shown at /blog/<article>/id with an EN / ID switch.",
        meta: "TRANSLATIONS",
        icon: Languages,
        tone: "lime",
      },
    ],
  },
  {
    title: "Social",
    note: "Instagram & TikTok carousels",
    cards: [
      {
        key: "collection/carousels",
        title: "Social carousels",
        body: "Every article gets one automatically. Build your own from projects here: Instagram 4:5 and TikTok / Reels 9:16.",
        meta: "Preview, download or share: Carousels button above (signed-in only)",
        icon: GalleryHorizontal,
        tone: "violet",
      },
    ],
  },
  {
    title: "Work",
    note: "What people come to see",
    cards: [
      {
        key: "projects",
        title: "Projects",
        body: "Featured products, screenshots, highlights and each project page’s SEO.",
        meta: `${featuredProjects.length} projects · ${featuredProjects.filter((p) => p.image).length} with screenshots`,
        icon: FolderKanban,
        tone: "teal",
      },
      {
        key: "experiments",
        title: "Experiments & labs",
        body: "Smaller builds, prototypes and studies. New public GitHub repos are added automatically every day.",
        meta: `${experiments.length} shown${allExperiments.length > experiments.length ? ` · ${allExperiments.length - experiments.length} hidden` : ""} · ${experiments.filter((e) => e.demo).length} with demos`,
        icon: FlaskConical,
        tone: "coral",
      },
    ],
  },
  {
    title: "Website & SEO",
    note: "Identity, search and navigation",
    cards: [
      { key: "site", title: "Brand & hero", body: "Name, tagline, hero headline, typing words and the maker profile.", meta: `“${site.headline[0]}”`, icon: Sparkles, tone: "electric" },
      { key: "seo", title: "SEO", body: "Title, meta description, keywords, Search Console and indexing.", meta: `${seoScore}/${seoChecks.length} checks passed`, icon: Search, tone: "lime" },
      { key: "social", title: "Social links", body: "CV, GitHub and LinkedIn shown in the About section and footer.", meta: `${socialLinks.length} links shown`, icon: AtSign, tone: "violet" },
      { key: "navigation", title: "Navigation menu", body: "Menu items, their order and where they point.", meta: `${navigation.length} menu items`, icon: Menu, tone: "teal" },
    ],
  },
  {
    title: "Home page",
    note: "Sections from top to bottom",
    cards: [
      { key: "sections", title: "Section headings", body: "Small labels, big headings and intros for every section.", meta: "7 sections", icon: Heading, tone: "electric" },
      { key: "disciplines", title: "Disciplines", body: "The four areas of work, their topics, colours and illustrations.", meta: `${disciplines.length} disciplines`, icon: Layers, tone: "lime" },
      { key: "philosophy", title: "Philosophy layers", body: "The five-layer stack in “Built beyond the screen”.", meta: `${stackLayers.length} layers`, icon: Boxes, tone: "violet" },
      { key: "process", title: "Process", body: "The stages in “From ideas to working systems”.", meta: `${process.length} stages`, icon: Workflow, tone: "coral" },
    ],
  },
  {
    title: "Support",
    note: "Donations",
    cards: [
      {
        key: "donation",
        title: "Donation / QRIS",
        body: "QRIS image, merchant name, copyable details and other ways to support.",
        meta: donation.qris.src ? `QRIS published${donation.merchantName ? ` · ${donation.merchantName}` : ""}` : "QRIS not uploaded yet",
        icon: HeartHandshake,
        tone: "coral",
      },
    ],
  },
];

const stats = [
  { value: featuredProjects.length, label: "Projects", key: "projects" },
  { value: "ARTICLES", label: "Articles", key: "collection/posts" },
  { value: experiments.length, label: "Experiments", key: "experiments" },
  { value: `${seoScore}/${seoChecks.length}`, label: "SEO checks", key: "seo" },
];

/* ------------------------------------------------------------------ */
/* Routing helpers                                                     */
/* ------------------------------------------------------------------ */

/** Keystatic's dashboard: /keystatic or /keystatic/branch/<name>. */
const DASHBOARD = /^\/keystatic(\/branch\/[^/]+)?\/?$/;

function prefix() {
  const m = location.pathname.match(/^\/keystatic(\/branch\/[^/]+)?/);
  return m ? m[0] : "/keystatic";
}

/** Uses Keystatic's own sidebar link when there is one, so navigation stays client-side. */
function go(key: string) {
  const href = `${prefix()}/${key.includes("/") ? key : `singleton/${key}`}`;
  const link = document.querySelector<HTMLAnchorElement>(`a[href="${href}"]:not(.cms-dash a)`);
  if (link) link.click();
  else location.assign(href);
}

function greeting() {
  const h = new Date().getHours();
  return h < 5 ? "Working late" : h < 11 ? "Good morning" : h < 15 ? "Good afternoon" : h < 19 ? "Good evening" : "Good evening";
}

/* ------------------------------------------------------------------ */
/* Mount: replaces Keystatic's card grid on the dashboard route        */
/* ------------------------------------------------------------------ */

export function StudioDashboard({ mode }: { mode: "github" | "local" }) {
  const [host, setHost] = useState<HTMLElement | null>(null);

  useEffect(() => {
    let container: HTMLElement | null = null;
    const sync = () => {
      const panel = document.getElementById("keystatic-main-panel");
      const scroll = panel?.querySelector<HTMLElement>("[data-scrollable=true]") ?? null;
      const onDashboard = DASHBOARD.test(location.pathname) && scroll;
      if (!onDashboard) {
        panel?.removeAttribute("data-cms-dashboard");
        if (container) {
          container.remove();
          container = null;
          setHost(null);
        }
        return;
      }
      panel!.setAttribute("data-cms-dashboard", "true");
      if (!container || !scroll!.contains(container)) {
        container?.remove();
        container = document.createElement("div");
        container.className = "cms-dash-host";
        scroll!.prepend(container);
        setHost(container);
      }
    };
    sync();
    const id = setInterval(sync, 250);
    return () => {
      clearInterval(id);
      container?.remove();
      document.getElementById("keystatic-main-panel")?.removeAttribute("data-cms-dashboard");
    };
  }, []);

  return host ? createPortal(<Dashboard mode={mode} />, host) : null;
}

/* ------------------------------------------------------------------ */
/* Dashboard                                                           */
/* ------------------------------------------------------------------ */

function Dashboard({ mode }: { mode: "github" | "local" }) {
  const [user, setUser] = useState<GhUser | null>(null);
  const [live, setLive] = useState<LiveStatus | null>(null);
  const [commits, setCommits] = useState<GhCommit[] | null>(mode === "github" ? null : []);
  const [hello, setHello] = useState("Welcome");
  const [posts, setPosts] = useState<PostStats | null>(null);

  useEffect(() => {
    setHello(greeting());
    fetch("/api/cms/posts")
      .then((r) => (r.ok ? r.json() : null))
      .then(setPosts)
      .catch(() => setPosts(null));
    liveStatus().then(setLive);
    if (mode !== "github") return;
    gh<GhUser>("/user").then(setUser);
    gh<GhCommit[]>(`/repos/${CMS_REPO}/commits?sha=${CMS_BRANCH}&per_page=5`).then((c) => setCommits(c ?? []));
  }, [mode]);

  const firstName = user?.name?.split(" ")[0] || user?.login;
  const lastChange = commits?.[0];
  const pending = useMemo(() => {
    if (!commits || !live?.sha) return 0;
    const i = commits.findIndex((c) => c.sha === live.sha);
    return i === -1 ? 0 : i;
  }, [commits, live]);

  return (
    <div className="cms-dash">
      {/* Hero */}
      <header className="cms-dash__hero">
        <div className="cms-dash__hero-grid" aria-hidden />
        <div className="cms-dash__hero-text">
          <p className="cms-dash__eyebrow">PRCUISA Studio</p>
          <h1>
            {hello}
            {firstName ? `, ${firstName}` : ""}.
          </h1>
          <p>What do you want to update today? Pick an area below. Every save goes live in about a minute.</p>
          <div className="cms-dash__chips">
            <span className="cms-chip" data-tone={pending ? "busy" : live?.sha ? "ok" : "idle"}>
              <i aria-hidden />
              {pending ? `${pending} change${pending > 1 ? "s" : ""} publishing` : live?.sha ? `Live · ${short(live.sha)}` : mode === "local" ? "Local mode" : "Checking status…"}
            </span>
            {lastChange ? <span className="cms-chip">Last change {timeAgo(lastChange.commit.author?.date)}</span> : null}
            <span className="cms-chip">Branch · {CMS_BRANCH}</span>
          </div>
        </div>
        <div className="cms-dash__actions">
          <a className="cms-dbtn cms-dbtn--primary" href="/" target="_blank" rel="noopener noreferrer">
            View website <ArrowUpRight className="h-4 w-4" aria-hidden />
          </a>
          <button type="button" className="cms-dbtn" onClick={() => go("collection/posts/create")}>
            <PenLine className="h-4 w-4" aria-hidden /> New article
          </button>
          <a className="cms-dbtn" href="/carousel" target="_blank" rel="noopener noreferrer">
            <GalleryHorizontal className="h-4 w-4" aria-hidden /> Carousels
          </a>
          <button type="button" className="cms-dbtn" onClick={() => go("seo")}>
            Check SEO
          </button>
        </div>
      </header>

      {/* Numbers */}
      <ul className="cms-dash__stats">
        {stats.map((s) => (
          <li key={s.label}>
            <button type="button" onClick={() => go(s.key)}>
              <strong>{s.value === "ARTICLES" ? (posts?.published ?? "–") : s.value}</strong>
              <span>{s.label}</span>
            </button>
          </li>
        ))}
      </ul>

      <div className="cms-dash__body">
        {/* Areas */}
        <div className="cms-dash__groups">
          {groups.map((g) => (
            <section key={g.title} className="cms-dash__group" aria-label={g.title}>
              <header>
                <h2>{g.title}</h2>
                <span>{g.note}</span>
              </header>
              <ul className="cms-dash__cards">
                {g.cards.map((c) => (
                  <li key={c.key}>
                    <button type="button" className="cms-dcard" data-tone={c.tone} onClick={() => go(c.key)}>
                      <span className="cms-dcard__icon">
                        <c.icon className="h-5 w-5" aria-hidden />
                      </span>
                      <span className="cms-dcard__text">
                        <strong>{c.title}</strong>
                        <span>{c.body}</span>
                        <small>
                          {c.meta === "ARTICLES"
                            ? articleMeta(posts)
                            : c.meta === "TRANSLATIONS"
                              ? posts
                                ? `${posts.translated ?? 0} of ${posts.published} articles translated`
                                : "Loading…"
                              : c.meta}
                        </small>
                      </span>
                      <ArrowRight className="cms-dcard__arrow h-4 w-4" aria-hidden />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        {/* Side column */}
        <aside className="cms-dash__side">
          <section className="cms-panelcard">
            <header>
              <h2>SEO health</h2>
              <span className="cms-score" data-good={seoScore >= seoChecks.length - 1}>
                {seoScore}/{seoChecks.length}
              </span>
            </header>
            <ul className="cms-checks">
              {seoChecks.map((c) => (
                <li key={c.label} data-ok={c.ok}>
                  {c.ok ? <Check className="h-3.5 w-3.5" aria-hidden /> : <CircleAlert className="h-3.5 w-3.5" aria-hidden />}
                  <span>
                    {c.label}
                    {!c.ok ? <small> · {c.hint}</small> : null}
                  </span>
                </li>
              ))}
            </ul>
            <button type="button" className="cms-linkbtn" onClick={() => go("seo")}>
              Open SEO settings <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </button>
          </section>

          <section className="cms-panelcard">
            <header>
              <h2>Recent changes</h2>
              {mode === "github" ? (
                <a className="cms-linkbtn" href={`https://github.com/${CMS_REPO}/commits/${CMS_BRANCH}`} target="_blank" rel="noopener noreferrer">
                  All <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                </a>
              ) : null}
            </header>
            {commits === null ? (
              <ul className="cms-activity" aria-busy>
                {[0, 1, 2].map((i) => (
                  <li key={i} className="cms-skeleton" />
                ))}
              </ul>
            ) : commits.length === 0 ? (
              <p className="cms-dash__empty">{mode === "local" ? "History isn’t available in local mode." : "No changes yet."}</p>
            ) : (
              <ul className="cms-activity">
                {commits.map((c, i) => (
                  <li key={c.sha}>
                    <a href={c.html_url} target="_blank" rel="noopener noreferrer">
                      <span className="cms-activity__dot" data-state={live?.sha === c.sha ? "live" : i < pending ? "busy" : "done"} aria-hidden />
                      <span>
                        <strong>{c.commit.message.split("\n")[0]}</strong>
                        <small>
                          {c.author?.login ?? c.commit.author?.name} · {timeAgo(c.commit.author?.date)}
                          {live?.sha === c.sha ? " · live now" : i < pending ? " · publishing" : ""}
                        </small>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="cms-panelcard cms-panelcard--tips">
            <h2>Tips</h2>
            <ul>
              <li>Drag items in a list to reorder them on the site.</li>
              <li>Headings: one line per row becomes one line on the page.</li>
              <li>
                <kbd>⌘</kbd>/<kbd>Ctrl</kbd> + <kbd>S</kbd> saves the page you’re on.
              </li>
              <li>Screenshots: 1600 × 1000, WebP or PNG.</li>
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}
