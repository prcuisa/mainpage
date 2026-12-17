import { getCarousel, isFormat } from "@/lib/carousel";
import { carouselSlide } from "@/lib/carousel-image";

/**
 * One carousel slide as a PNG: /social/<slug>/<feed|story>/<1…n>.
 * Drawn on the first request and kept in Vercel's CDN cache, which starts fresh on every
 * deploy. Drawing all slides at build time would add minutes to every CMS save.
 */
export const dynamic = "force-dynamic";

export async function GET(_: Request, { params }: { params: { slug: string; format: string; n: string } }) {
  const c = await getCarousel(params.slug);
  const i = Number(params.n) - 1;
  if (!c || !isFormat(params.format) || !(i >= 0 && i < c.slides.length)) return new Response("Not found", { status: 404 });
  const res = await carouselSlide(c, params.format, i);
  res.headers.set("Cache-Control", "public, max-age=3600, s-maxage=31536000, stale-while-revalidate=86400");
  return res;
}
