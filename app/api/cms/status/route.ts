/**
 * Which version of the site this deployment serves. The CMS polls it after a Save to tell
 * when the new commit is live. Vercel exposes the VERCEL_GIT_* system variables at runtime.
 */
export const dynamic = "force-dynamic";

export function GET() {
  const sha = process.env.VERCEL_GIT_COMMIT_SHA || null;
  return Response.json(
    {
      sha,
      ref: process.env.VERCEL_GIT_COMMIT_REF || null,
      message: process.env.VERCEL_GIT_COMMIT_MESSAGE || null,
      env: process.env.VERCEL_ENV || (process.env.NODE_ENV === "development" ? "development" : null),
      builtAt: process.env.CMS_BUILT_AT || null,
    },
    { headers: { "Cache-Control": "no-store, max-age=0" } }
  );
}
