"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  CircleDot,
  ExternalLink,
  GitCommitHorizontal,
  Info,
  Keyboard,
  Loader2,
  LogOut,
  RefreshCw,
  Rocket,
  X,
  XCircle,
} from "lucide-react";
import { CMS_BRANCH, CMS_REPO, clock, gh, liveStatus, short, timeAgo, type GhCommit, type GhUser, type LiveStatus } from "@/lib/cms";

/* ------------------------------------------------------------------ */
/* Toasts                                                              */
/* ------------------------------------------------------------------ */

type Kind = "success" | "error" | "info" | "loading" | "warning";
type Toast = {
  id: string;
  kind: Kind;
  title: string;
  body?: string;
  action?: { label: string; href: string };
  /** 0..1 for a determinate bar, "indeterminate" for a running one. */
  progress?: number | "indeterminate";
  ttl?: number;
};

const icons: Record<Kind, typeof Info> = {
  success: CheckCircle2,
  error: XCircle,
  info: Info,
  loading: Loader2,
  warning: AlertTriangle,
};
const defaultTtl: Record<Kind, number | undefined> = { success: 6000, info: 5000, warning: 10000, error: 12000, loading: undefined };

function useToasts() {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>());

  const dismiss = useCallback((id: string) => {
    setToasts((t) => t.filter((x) => x.id !== id));
    clearTimeout(timers.current.get(id));
    timers.current.delete(id);
  }, []);

  const arm = useCallback(
    (t: Toast) => {
      clearTimeout(timers.current.get(t.id));
      const ttl = t.ttl ?? defaultTtl[t.kind];
      if (ttl) timers.current.set(t.id, setTimeout(() => dismiss(t.id), ttl));
    },
    [dismiss]
  );

  /** Adds a toast, or replaces the one with the same id. */
  const show = useCallback(
    (t: Omit<Toast, "id"> & { id?: string }) => {
      const toast = { ...t, id: t.id ?? Math.random().toString(36).slice(2) } as Toast;
      setToasts((list) => {
        const rest = list.filter((x) => x.id !== toast.id);
        return [...rest, toast].slice(-4);
      });
      arm(toast);
      return toast.id;
    },
    [arm]
  );

  useEffect(() => {
    const map = timers.current;
    return () => map.forEach(clearTimeout);
  }, []);

  return { toasts, show, dismiss };
}

function ToastView({ t, onClose }: { t: Toast; onClose: () => void }) {
  const Icon = icons[t.kind];
  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 16, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: 40, transition: { duration: 0.2 } }}
      transition={{ type: "spring", stiffness: 420, damping: 34 }}
      className="cms-toast"
      data-kind={t.kind}
      role={t.kind === "error" ? "alert" : "status"}
    >
      <Icon className={`cms-toast__icon ${t.kind === "loading" ? "animate-spin" : ""}`} aria-hidden />
      <div className="cms-toast__text">
        <strong>{t.title}</strong>
        {t.body ? <span>{t.body}</span> : null}
        {t.action ? (
          <a href={t.action.href} target="_blank" rel="noopener noreferrer">
            {t.action.label} <ArrowUpRight className="h-3 w-3" aria-hidden />
          </a>
        ) : null}
      </div>
      <button type="button" onClick={onClose} className="cms-toast__close" aria-label="Dismiss notification">
        <X className="h-3.5 w-3.5" aria-hidden />
      </button>
      {t.progress !== undefined ? (
        <span className="cms-toast__bar" data-indeterminate={t.progress === "indeterminate"}>
          <span style={typeof t.progress === "number" ? { transform: `scaleX(${t.progress})` } : undefined} />
        </span>
      ) : null}
    </motion.li>
  );
}

/* ------------------------------------------------------------------ */
/* Publish tracking                                                    */
/* ------------------------------------------------------------------ */

type Publish = { sha: string; message: string; startedAt: number; state: "publishing" | "live" | "slow" | "untracked"; tookMs?: number };

/** Typical Vercel build for this site; drives the progress bar, which then keeps running. */
const EXPECTED_MS = 75_000;
const SLOW_MS = 6 * 60_000;

/* ------------------------------------------------------------------ */
/* Chrome                                                              */
/* ------------------------------------------------------------------ */

export function StudioChrome({ mode }: { mode: "github" | "local" }) {
  const { toasts, show, dismiss } = useToasts();
  const [user, setUser] = useState<GhUser | null>(null);
  const [live, setLive] = useState<LiveStatus | null>(null);
  const [commits, setCommits] = useState<GhCommit[] | null>(null);
  const [publish, setPublish] = useState<Publish | null>(null);
  const [open, setOpen] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const publishRef = useRef<Publish | null>(null);
  publishRef.current = publish;

  const refresh = useCallback(async () => {
    const [l, c] = await Promise.all([liveStatus(), mode === "github" ? gh<GhCommit[]>(`/repos/${CMS_REPO}/commits?sha=${CMS_BRANCH}&per_page=6`) : null]);
    setLive(l);
    if (c) setCommits(c);
    return l;
  }, [mode]);

  /* First load: who is signed in, what is live */
  useEffect(() => {
    refresh();
    if (mode !== "github") {
      show({ id: "mode", kind: "info", title: "Local mode", body: "Saves write straight to the files in content/. Commit and push to publish.", ttl: 7000 });
      return;
    }
    gh<GhUser>("/user").then((u) => {
      if (!u) return;
      setUser(u);
      try {
        if (sessionStorage.getItem("cms-welcomed") !== u.login) {
          sessionStorage.setItem("cms-welcomed", u.login);
          show({ id: "welcome", kind: "success", title: `Welcome back, ${u.name?.split(" ")[0] || u.login}`, body: "Pick something on the left to start editing. Press ⌘/Ctrl + S to save." });
        }
      } catch {
        /* storage blocked: skip the greeting */
      }
    });
  }, [mode, refresh, show]);

  /* Watch Keystatic's own save requests */
  useEffect(() => {
    const original = window.fetch;
    const patched: typeof fetch = async (input, init) => {
      const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
      const body = typeof init?.body === "string" ? init.body : "";
      const isCommit = url.startsWith("https://api.github.com/graphql") && body.includes("createCommitOnBranch");
      const isLocal = url.includes("/api/keystatic/update") && (init?.method ?? "GET").toUpperCase() === "POST";
      if (!isCommit && !isLocal) return original(input, init);

      let message = "Content update";
      try {
        message = JSON.parse(body)?.variables?.input?.message?.headline ?? message;
      } catch {
        /* not JSON */
      }
      show({ id: "save", kind: "loading", title: "Saving…", body: message, progress: "indeterminate" });

      try {
        const res = await original(input, init);
        const data = await res
          .clone()
          .json()
          .catch(() => null);
        if (isLocal) {
          if (res.ok) show({ id: "save", kind: "success", title: "Saved to local files", body: "Commit and push to publish the change." });
          else show({ id: "save", kind: "error", title: "Couldn’t save", body: `The local server answered ${res.status}.` });
          return res;
        }
        const sha: string | undefined = data?.data?.createCommitOnBranch?.ref?.target?.oid;
        if (res.ok && sha) {
          dismiss("save");
          setPublish({ sha, message, startedAt: Date.now(), state: "publishing" });
          return res;
        }
        const reason: string = data?.errors?.[0]?.message ?? `GitHub answered ${res.status}.`;
        const conflict = /expected|head|oid/i.test(reason);
        show({
          id: "save",
          kind: "error",
          title: conflict ? "Someone else changed this first" : "Couldn’t save",
          body: conflict ? "The content changed on GitHub since you opened it. Copy your edits, reload the page and save again." : reason,
        });
        return res;
      } catch (err) {
        show({ id: "save", kind: "error", title: "Couldn’t reach GitHub", body: "Check your connection and press Save again. Your edits are still here." });
        throw err;
      }
    };
    window.fetch = patched;
    return () => {
      if (window.fetch === patched) window.fetch = original;
    };
  }, [show, dismiss]);

  /* Poll until the saved commit is the one the website serves */
  useEffect(() => {
    if (!publish || publish.state === "live" || publish.state === "untracked") return;
    let stop = false;
    const tick = async () => {
      const p = publishRef.current;
      if (!p || stop) return;
      const l = await refresh();
      if (stop) return;
      if (!l?.sha) {
        setPublish({ ...p, state: "untracked" });
        return;
      }
      if (l.sha === p.sha) {
        setPublish({ ...p, state: "live", tookMs: Date.now() - p.startedAt });
        return;
      }
      if (p.state === "publishing" && Date.now() - p.startedAt > SLOW_MS) setPublish({ ...p, state: "slow" });
    };
    const first = setTimeout(tick, 1500);
    const id = setInterval(tick, 5000);
    return () => {
      stop = true;
      clearTimeout(first);
      clearInterval(id);
    };
  }, [publish?.sha, publish?.state, refresh]); // eslint-disable-line react-hooks/exhaustive-deps

  /* One live toast per publish, updated as it moves along */
  const running = publish?.state === "publishing" || publish?.state === "slow";
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [running]);

  useEffect(() => {
    if (!publish) return;
    const commitUrl = `https://github.com/${CMS_REPO}/commit/${publish.sha}`;
    const site = typeof window === "undefined" ? "/" : `${location.origin}/`;
    const elapsed = now - publish.startedAt;
    if (publish.state === "publishing") {
      show({
        id: "publish",
        kind: "loading",
        title: "Saved · publishing",
        body: `“${publish.message}” · ${clock(elapsed)} · usually live in about a minute`,
        progress: elapsed < EXPECTED_MS ? Math.max(0.04, elapsed / EXPECTED_MS) * 0.9 : "indeterminate",
      });
    } else if (publish.state === "slow") {
      show({
        id: "publish",
        kind: "warning",
        title: "Still publishing",
        body: `It’s been ${clock(elapsed)}. The build may have failed. The commit page shows the Vercel check.`,
        action: { label: "Open commit", href: commitUrl },
        progress: "indeterminate",
      });
    } else if (publish.state === "live") {
      show({
        id: "publish",
        kind: "success",
        title: "Live on the website",
        body: `“${publish.message}” went live in ${clock(publish.tookMs ?? 0)}.`,
        action: { label: "View site", href: site },
        ttl: 9000,
      });
    } else {
      show({
        id: "publish",
        kind: "success",
        title: "Saved",
        body: `“${publish.message}” · commit ${short(publish.sha)}. Live status isn’t available here; the site updates after the next deploy.`,
        action: { label: "Open commit", href: commitUrl },
      });
    }
  }, [publish, now, show]);

  /* Connection */
  useEffect(() => {
    const off = () => show({ id: "net", kind: "warning", title: "You’re offline", body: "Keep editing; save once the connection is back.", ttl: 0 });
    const on = () => show({ id: "net", kind: "success", title: "Back online", ttl: 3000 });
    window.addEventListener("offline", off);
    window.addEventListener("online", on);
    return () => {
      window.removeEventListener("offline", off);
      window.removeEventListener("online", on);
    };
  }, [show]);

  /* ⌘/Ctrl + S saves; inside an item editor it closes the editor first */
  useEffect(() => {
    const findButton = (root: ParentNode, re: RegExp) =>
      Array.from(root.querySelectorAll<HTMLButtonElement>("button")).find((b) => re.test((b.textContent ?? "").trim()));
    const onKey = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== "s") return;
      e.preventDefault();
      const dialog = document.querySelector<HTMLElement>("[role=dialog]");
      const done = dialog ? findButton(dialog, /^done$/i) : undefined;
      if (done) done.click();
      setTimeout(() => {
        const save = findButton(document, /^(save|create)$/i);
        if (!save) show({ kind: "info", title: "Nothing to save here", body: "Open a page on the left, make a change, then save.", ttl: 3500 });
        else if (save.disabled) show({ kind: "info", title: "No changes to save", ttl: 2500 });
        else save.click();
      }, done ? 120 : 0);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [show]);

  /* Refresh the panel while it is open */
  useEffect(() => {
    if (!open) return;
    refresh();
    setNow(Date.now());
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, refresh]);

  /* Dock summary */
  const dock =
    mode === "local"
      ? { state: "local", label: "Local mode" }
      : running
        ? { state: "busy", label: `Publishing · ${clock(now - (publish?.startedAt ?? now))}` }
        : live?.sha
          ? { state: "ok", label: "Live · up to date" }
          : { state: "idle", label: "Studio" };

  const liveIndex = commits && live?.sha ? commits.findIndex((c) => c.sha === live.sha) : -1;

  return (
    <>
      <ol className="cms-toasts" data-panel={open} aria-live="polite">
        <AnimatePresence initial={false}>
          {toasts.map((t) => (
            <ToastView key={t.id} t={t} onClose={() => dismiss(t.id)} />
          ))}
        </AnimatePresence>
      </ol>

      <div className="cms-dock">
        <AnimatePresence>
          {open ? (
            <motion.section
              key="panel"
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98, transition: { duration: 0.15 } }}
              transition={{ type: "spring", stiffness: 380, damping: 32 }}
              className="cms-panel"
              aria-label="Publishing and account"
            >
              {user ? (
                <header className="cms-panel__user">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={user.avatar_url} alt="" width={36} height={36} />
                  <span>
                    <strong>{user.name || user.login}</strong>
                    <small>@{user.login}</small>
                  </span>
                  <a href="/api/keystatic/github/logout" className="cms-iconbtn" title="Sign out" aria-label="Sign out">
                    <LogOut className="h-4 w-4" aria-hidden />
                  </a>
                </header>
              ) : (
                <header className="cms-panel__user">
                  <span>
                    <strong>{mode === "local" ? "Local mode" : "PRCUISA Studio"}</strong>
                    <small>{mode === "local" ? "Editing files on this computer" : "Signed in with GitHub"}</small>
                  </span>
                </header>
              )}

              <div className="cms-panel__block">
                <p className="cms-eyebrow">Website</p>
                <div className="cms-panel__site">
                  <span className="cms-dot" data-state={running ? "busy" : live?.sha ? "ok" : "idle"} aria-hidden />
                  <span>
                    <strong>{running ? "Publishing your latest save…" : live?.sha ? "Live" : mode === "local" ? "Running locally" : "Status unavailable"}</strong>
                    <small>
                      {live?.sha ? `Version ${short(live.sha)}` : mode === "local" ? "Not deployed from here" : "Deployed version unknown"}
                      {live?.sha && live.builtAt ? ` · deployed ${timeAgo(live.builtAt, now)}` : ""}
                    </small>
                  </span>
                  <a href="/" target="_blank" rel="noopener noreferrer" className="cms-btn cms-btn--small">
                    View <ExternalLink className="h-3 w-3" aria-hidden />
                  </a>
                </div>
              </div>

              {mode === "github" ? (
                <div className="cms-panel__block">
                  <p className="cms-eyebrow cms-eyebrow--row">
                    Recent changes
                    <button type="button" onClick={() => refresh()} className="cms-iconbtn" aria-label="Refresh">
                      <RefreshCw className="h-3.5 w-3.5" aria-hidden />
                    </button>
                  </p>
                  {commits === null ? (
                    <p className="cms-muted cms-small">Loading…</p>
                  ) : commits.length === 0 ? (
                    <p className="cms-muted cms-small">No changes yet.</p>
                  ) : (
                    <ul className="cms-commits">
                      {commits.map((c, i) => {
                        const tag = liveIndex === -1 ? null : i < liveIndex ? "Publishing" : i === liveIndex ? "Live" : null;
                        return (
                          <li key={c.sha}>
                            <a href={c.html_url} target="_blank" rel="noopener noreferrer">
                              {c.author?.avatar_url ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={c.author.avatar_url} alt="" width={22} height={22} />
                              ) : (
                                <GitCommitHorizontal className="h-[22px] w-[22px] p-0.5" aria-hidden />
                              )}
                              <span>
                                <strong>{c.commit.message.split("\n")[0]}</strong>
                                <small>
                                  {c.author?.login ?? c.commit.author?.name} · {timeAgo(c.commit.author?.date, now)} · {short(c.sha)}
                                </small>
                              </span>
                              {tag ? (
                                <em data-tag={tag}>
                                  {tag === "Live" ? <CircleDot className="h-3 w-3" aria-hidden /> : <Loader2 className="h-3 w-3 animate-spin" aria-hidden />}
                                  {tag}
                                </em>
                              ) : null}
                            </a>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              ) : null}

              <div className="cms-panel__block cms-panel__tips">
                <p className="cms-tip-keys">
                  <Keyboard className="h-3.5 w-3.5" aria-hidden /> <kbd>⌘</kbd>/<kbd>Ctrl</kbd> + <kbd>S</kbd> saves the page you’re on
                </p>
                <p>
                  <Rocket className="h-3.5 w-3.5" aria-hidden />{" "}
                  {mode === "local" ? "Saves go to content/; commit and push to publish" : "Each save is live in about a minute"}
                </p>
                <a href={`https://github.com/${CMS_REPO}/blob/main/docs/CMS.md`} target="_blank" rel="noopener noreferrer">
                  <BookOpen className="h-3.5 w-3.5" aria-hidden /> Guide: what each page edits
                </a>
              </div>
            </motion.section>
          ) : null}
        </AnimatePresence>

        <button type="button" className="cms-pill" data-state={dock.state} onClick={() => setOpen((o) => !o)} aria-expanded={open}>
          <span className="cms-dot" data-state={dock.state} aria-hidden />
          <span>{dock.label}</span>
          {user ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={user.avatar_url} alt="" width={22} height={22} />
          ) : null}
          <ChevronDown className={`h-3.5 w-3.5 transition-transform ${open ? "" : "rotate-180"}`} aria-hidden />
        </button>
      </div>
    </>
  );
}
