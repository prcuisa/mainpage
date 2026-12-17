import { NextResponse, type NextRequest } from "next/server";
import { cmsRepository } from "@/config/cms";

/**
 * Carousels are a CMS tool: /carousel (the studio pages), /social (the slide images) and
 * /preview (draft articles, for review before they publish)
 * open only for someone signed in to PRCUISA Studio with write access to the repo.
 * Keystatic keeps the GitHub user token in the keystatic-gh-access-token cookie; it is
 * checked against GitHub and the answer is remembered for a few minutes per instance.
 */

const TTL = 5 * 60 * 1000;
/** Cookie holding the carousel page to return to after signing in (read by app/keystatic). */
const RETURN = "cms-return";
const seen = new Map<string, { ok: boolean; until: number }>();

async function canWrite(token: string) {
  const hit = seen.get(token);
  if (hit && hit.until > Date.now()) return hit.ok;
  let ok = false;
  try {
    const res = await fetch(`https://api.github.com/repos/${cmsRepository}`, {
      headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json", "User-Agent": "prcuisa-studio" },
      cache: "no-store",
    });
    if (res.ok) {
      const repo = (await res.json()) as { permissions?: { push?: boolean } };
      ok = repo.permissions?.push === true;
    }
  } catch {
    return false; // don't remember network errors
  }
  if (seen.size > 200) seen.clear();
  seen.set(token, { ok, until: Date.now() + TTL });
  return ok;
}

export async function middleware(req: NextRequest) {
  // Local development edits files on disk, without GitHub sign-in.
  if (process.env.NODE_ENV === "development" && !process.env.NEXT_PUBLIC_KEYSTATIC_GITHUB_APP_SLUG) return NextResponse.next();

  const token = req.cookies.get("keystatic-gh-access-token")?.value;
  const ok = token ? await canWrite(decodeURIComponent(token)) : false;
  if (ok) {
    const res = NextResponse.next();
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    if (req.cookies.has(RETURN)) res.cookies.delete(RETURN);
    return res;
  }

  if (req.nextUrl.pathname.startsWith("/social")) return new NextResponse("Sign in to PRCUISA Studio to view this slide.", { status: 401 });
  const res = NextResponse.redirect(new URL("/keystatic", req.url));
  // Signed out: come back here after signing in. Signed in without access: no return trip (it would loop).
  if (token) res.cookies.delete(RETURN);
  else res.cookies.set(RETURN, req.nextUrl.pathname, { path: "/", maxAge: 600, sameSite: "lax", httpOnly: true, secure: true });
  return res;
}

export const config = { matcher: ["/carousel", "/carousel/:path*", "/social/:path*", "/preview/:path*"] };
