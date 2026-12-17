import { donation } from "@/config/donation";
import type { Supporter, SupportFeed } from "@/lib/support";

/**
 * Recent paid donations from the donation site, for the supporters wall. The donation site
 * doesn't allow cross-origin reads, so this fetches it on the server, keeps only public
 * fields of paid donations, and caches the result for 15 seconds (the wall polls it).
 */
export const revalidate = 15;

const text = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");

export async function GET() {
  const empty: SupportFeed = { count: 0, recent: [] };
  if (!donation.donateUrl) return Response.json(empty);
  try {
    const res = await fetch(`${donation.donateUrl}/api/feed`, { next: { revalidate: 15 }, signal: AbortSignal.timeout(5000) });
    if (!res.ok) return Response.json(empty);
    const f = (await res.json()) as { count?: unknown; recent?: Record<string, unknown>[] };
    const recent: Supporter[] = (Array.isArray(f.recent) ? f.recent : [])
      .filter((d) => d.status === "paid" && typeof d.amount === "number")
      .map((d) => ({ name: text(d.name, 40) || "Anonim", message: text(d.message, 140), amount: d.amount as number, paidAt: typeof d.paidAt === "number" ? d.paidAt : 0 }))
      .slice(0, 8);
    const count = typeof f.count === "number" ? f.count : recent.length;
    return Response.json({ count, recent } satisfies SupportFeed, { headers: { "Cache-Control": "public, s-maxage=15, stale-while-revalidate=30" } });
  } catch {
    return Response.json(empty);
  }
}
