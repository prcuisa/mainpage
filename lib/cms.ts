/** Small helpers shared by the CMS chrome (components/cms). Browser-only. */

export { cmsRepository as CMS_REPO } from "@/config/cms";
export const CMS_BRANCH = "main";

export type LiveStatus = { sha: string | null; ref: string | null; message: string | null; env: string | null; builtAt: string | null };
export type GhUser = { login: string; name: string | null; avatar_url: string; html_url: string };
export type GhCommit = {
  sha: string;
  html_url: string;
  commit: { message: string; author: { name: string; date: string } | null };
  author: { login: string; avatar_url: string } | null;
};

/** The GitHub user token Keystatic keeps in a (non-httpOnly) cookie. */
export function githubToken() {
  const m = document.cookie.match(/(?:^|;\s*)keystatic-gh-access-token=([^;]+)/);
  return m ? decodeURIComponent(m[1]) : null;
}

export async function gh<T>(path: string): Promise<T | null> {
  const token = githubToken();
  if (!token) return null;
  try {
    const res = await fetch(`https://api.github.com${path}`, {
      headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json" },
      cache: "no-store",
    });
    return res.ok ? ((await res.json()) as T) : null;
  } catch {
    return null;
  }
}

export async function liveStatus(): Promise<LiveStatus | null> {
  try {
    const res = await fetch(`/api/cms/status?t=${Date.now()}`, { cache: "no-store" });
    return res.ok ? ((await res.json()) as LiveStatus) : null;
  } catch {
    return null;
  }
}

export const short = (sha: string | null | undefined) => (sha ? sha.slice(0, 7) : "—");

export function timeAgo(iso: string | null | undefined, now = Date.now()) {
  if (!iso) return "";
  const s = Math.max(0, Math.round((now - new Date(iso).getTime()) / 1000));
  if (s < 45) return "just now";
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.round(h / 24);
  return d < 30 ? `${d} d ago` : new Date(iso).toLocaleDateString();
}

export const clock = (ms: number) => {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};
