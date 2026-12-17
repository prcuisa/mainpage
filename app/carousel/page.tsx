import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { getCarousels, slidePath, studioHref } from "@/lib/carousel";
import { Nav } from "@/components/navigation/Nav";
import { Footer } from "@/components/footer/Footer";
import { ContentCalendar } from "@/components/carousel/ContentCalendar";
import { CarouselBrowser, type CarouselCard } from "@/components/carousel/CarouselBrowser";
import { featuredProjects } from "@/config/projects";
import { getCalendar } from "@/lib/calendar";

export const metadata: Metadata = { title: "Carousels", robots: { index: false, follow: false } };
/** Refreshed hourly so "this week" in the calendar moves on without a deploy. */
export const revalidate = 3600;

/** Every social carousel, ready to preview, download and share. Not linked from the site. */
export default async function CarouselsPage() {
  const [all, weeks] = await Promise.all([getCarousels(), getCalendar()]);
  // Jakarta date, so "this week" matches the posting schedule.
  const cards: CarouselCard[] = all.map((c) => ({
    slug: c.slug,
    title: c.title,
    slides: c.slides.length,
    lang: c.lang,
    kind: c.source.kind,
    meta: c.source.kind === "article" ? c.source.path : (c.project?.domain ?? "prcuisa.com"),
    group: c.project?.slug ?? "",
    // Back to front, so the first slide sits on top of the stack.
    thumbs: [2, 1, 0].filter((i) => i < c.slides.length).map((i) => slidePath(c.slug, "feed", i + 1)),
  }));
  const today = new Date(Date.now() + 7 * 3600 * 1000).toISOString().slice(0, 10);
  return (
    <>
      <Nav />
      <main id="main" className="section-light bg-paper pb-20 pt-[calc(var(--nav-h)+2.5rem)] sm:pt-[calc(var(--nav-h)+3.5rem)]">
        <div className="frame">
          <header className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="annot mb-2">Social</p>
              <h1 className="h2 !text-[clamp(2rem,4.5vw,3.4rem)]">Carousel Instagram &amp; TikTok</h1>
              <p className="mt-3 max-w-[38rem] text-[rgb(var(--rgb-charcoal)/0.7)]">
                Slide siap posting dalam format feed Instagram (4:5) dan TikTok / Reels (9:16). Setiap artikel otomatis punya carousel; carousel lain bisa disusun di Studio.
              </p>
            </div>
            <a href={studioHref("collection/carousels/create")} className="carousel-btn carousel-btn--primary">
              <Plus className="h-4 w-4" aria-hidden /> Carousel baru
            </a>
          </header>
          <ContentCalendar weeks={weeks} known={all.map((c) => c.slug)} editHref={studioHref("singleton/calendar")} today={today} />
          <CarouselBrowser cards={cards} groups={featuredProjects.map((p) => ({ id: p.slug, label: p.name }))} />
        </div>
      </main>
      <Footer />
    </>
  );
}
