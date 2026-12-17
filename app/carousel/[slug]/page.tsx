import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { fullCaption, getCarousel, getCarousels, studioHref } from "@/lib/carousel";
import { Nav } from "@/components/navigation/Nav";
import { Footer } from "@/components/footer/Footer";
import { CarouselStudio } from "@/components/carousel/CarouselStudio";
import { videoPrompts } from "@/lib/video-prompt";
import { ASSETS, assetsFor } from "@/lib/video-assets";

type Params = { params: { slug: string } };

export async function generateStaticParams() {
  return (await getCarousels()).map((c) => ({ slug: c.slug }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const c = await getCarousel(params.slug);
  return { title: c ? `${c.title} · Carousel` : "Carousel", robots: { index: false, follow: false } };
}

export default async function CarouselPage({ params }: Params) {
  const c = await getCarousel(params.slug);
  if (!c) notFound();
  const auto = c.source.kind === "article" ? c.source : null;
  return (
    <>
      <Nav />
      <main id="main" className="section-light bg-paper pb-20 pt-[calc(var(--nav-h)+2.5rem)] sm:pt-[calc(var(--nav-h)+3.5rem)]">
        <div className="frame">
          <a href="/carousel" className="inline-flex items-center gap-1.5 text-sm font-medium text-prcuisa hover:underline">
            <ArrowLeft className="h-4 w-4" aria-hidden /> Semua carousel
          </a>
          <header className="mb-8 mt-4 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="annot mb-2">{auto ? "Otomatis dari artikel" : c.project ? `${c.project.name} · ${c.project.domain}` : "Carousel"}</p>
              <h1 className="h2 !text-[clamp(1.9rem,4vw,3rem)]">{c.title}</h1>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {auto ? (
                <a href={auto.path} className="carousel-lang carousel-lang--link">
                  Buka artikel ↗
                </a>
              ) : null}
              <span className="carousel-lang">{c.lang === "id" ? "Bahasa Indonesia" : "English"}</span>
            </div>
          </header>
          <CarouselStudio
            slug={c.slug}
            title={c.title}
            count={c.slides.length}
            caption={fullCaption(c)}
            linkedin={c.linkedin}
            video={videoPrompts(c, assetsFor(c).find((a): a is "phone" | "tablet" | "laptop" => a === "phone" || a === "tablet" || a === "laptop"))}
            assets={assetsFor(c).map((name) => ({ name, label: ASSETS[name].label, file: ASSETS[name].file, src: `/social/${c.slug}/asset/${name}?v=${process.env.SLIDE_VERSION}` }))}
            site={c.link && c.source.kind === "studio" ? c.link : "prcuisa.com"}
            editHref={studioHref(auto ? `collection/posts/item/${auto.slug}` : `collection/carousels/item/${c.slug}`)}
            editLabel={auto ? "Edit artikel" : "Edit di Studio"}
            autoNote={
              auto
                ? "Dibuat otomatis dari judul, cover, subjudul, daftar dan tips di artikel. Ubah artikelnya, carousel ikut berubah setelah deploy. Mau versi sendiri? Buat Social carousel dan pilih artikel ini di “Replaces the automatic carousel of”."
                : undefined
            }
          />
        </div>
      </main>
      <Footer />
    </>
  );
}
