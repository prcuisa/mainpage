import { getCarousel } from "@/lib/carousel";
import { ASSETS, isAsset, renderAsset } from "@/lib/video-assets";

/**
 * A supporting image for a carousel's Gemini video: /social/<slug>/asset/<name>
 * (mockups with transparent backgrounds, logo, lockup, end card). Drawn on first
 * request and cached by the CDN until the next deploy, like the slides.
 */
export const dynamic = "force-dynamic";

export async function GET(req: Request, { params }: { params: { slug: string; name: string } }) {
  const c = await getCarousel(params.slug);
  if (!c || !isAsset(params.name)) return new Response("Not found", { status: 404 });
  const buf = await renderAsset(c, params.name);
  if (!buf) return new Response("Not found", { status: 404 });
  const headers: Record<string, string> = {
    "Content-Type": "image/png",
    "Cache-Control": "public, max-age=3600, s-maxage=31536000, stale-while-revalidate=86400",
  };
  if (new URL(req.url).searchParams.has("download")) headers["Content-Disposition"] = `attachment; filename="${c.slug}-${ASSETS[params.name].file}"`;
  return new Response(new Uint8Array(buf), { headers });
}
