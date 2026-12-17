import { makeRouteHandler } from "@keystatic/next/route-handler";
import config from "../../../../keystatic.config";

/**
 * Built on first request rather than at import, so the site still builds and deploys
 * before the GitHub App env vars exist (see docs/CMS.md). Until then the API answers 503.
 */
type Handler = (req: Request) => Promise<Response>;
let handlers: { GET: Handler; POST: Handler } | null = null;

const configured = () =>
  config.storage.kind !== "github" ||
  Boolean(process.env.KEYSTATIC_GITHUB_CLIENT_ID && process.env.KEYSTATIC_GITHUB_CLIENT_SECRET && process.env.KEYSTATIC_SECRET);

function get() {
  if (!configured()) return null;
  handlers ??= makeRouteHandler({ config }) as { GET: Handler; POST: Handler };
  return handlers;
}

const notReady = () => Response.json({ error: "The CMS is not set up yet. See docs/CMS.md." }, { status: 503 });

export const dynamic = "force-dynamic";
export const GET = (req: Request) => get()?.GET(req) ?? notReady();
export const POST = (req: Request) => get()?.POST(req) ?? notReady();
