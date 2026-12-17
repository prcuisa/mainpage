import { adsense } from "@/lib/ads";

export const dynamic = "force-static";

/** ads.txt authorises Google to sell ads on this domain (and its subdomains). */
export function GET() {
  if (!adsense.client) return new Response("", { status: 404 });
  const pub = adsense.client.replace(/^ca-/, "");
  return new Response(`google.com, ${pub}, DIRECT, f08c47fec0942fa0\n`, { headers: { "content-type": "text/plain; charset=utf-8" } });
}
