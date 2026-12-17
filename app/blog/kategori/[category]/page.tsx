import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Rss } from "lucide-react";
import { countByCategory, getPosts } from "@/lib/blog";
import { site } from "@/config/site";
import { Nav } from "@/components/navigation/Nav";
import { Footer } from "@/components/footer/Footer";
import { BlogIndex } from "@/components/blog/BlogIndex";
import { CATEGORIES, categoryBySlug, categoryPath } from "@/lib/categories";
import { shareImage } from "@/lib/illustration";

/** A landing page per category (Info Teknologi, Tips & Trik): the link to share from Instagram and TikTok bios. */
export const dynamicParams = false;

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ category: c.slug }));
}

export function generateMetadata({ params }: { params: { category: string } }): Metadata {
  const c = categoryBySlug(params.category);
  if (!c) return {};
  const title = `${c.label}: ${c.short}`;
  const path = categoryPath(c);
  return {
    title,
    description: c.descriptionId,
    alternates: { canonical: path },
    openGraph: { type: "website", url: path, siteName: site.name, title: `${c.label} — ${site.name}`, description: c.descriptionId },
    twitter: { card: "summary_large_image", title: `${c.label} — ${site.name}`, description: c.descriptionId },
  };
}

export default async function CategoryPage({ params }: { params: { category: string } }) {
  const c = categoryBySlug(params.category);
  if (!c) notFound();
  const all = await getPosts();
  const posts = all.filter((p) => p.category === c.value);
  const path = categoryPath(c);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${c.label} — ${site.name}`,
    url: `${site.url}${path}`,
    description: c.descriptionId,
    inLanguage: ["id", "en"],
    isPartOf: { "@type": "Blog", name: `${site.name} Blog`, url: `${site.url}/blog` },
    breadcrumb: {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: site.name, item: site.url },
        { "@type": "ListItem", position: 2, name: "Blog", item: `${site.url}/blog` },
        { "@type": "ListItem", position: 3, name: c.label, item: `${site.url}${path}` },
      ],
    },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: posts.slice(0, 20).map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: `${site.url}/blog/${p.slug}`,
        name: p.title,
        ...(p.cover ? { image: `${site.url}${shareImage(p.cover)}` } : {}),
      })),
    },
  };

  return (
    <>
      <Nav />
      <main id="main">
        <section className="glass-sky section-dark relative isolate overflow-hidden bg-ink pb-14 pt-[calc(var(--nav-h)+3.5rem)] sm:pb-20 sm:pt-[calc(var(--nav-h)+5rem)]">
          <div className="bg-grid absolute inset-0 -z-10 opacity-60" aria-hidden />
          <div
            className={`absolute -right-40 -top-40 -z-10 h-[32rem] w-[32rem] rounded-full blur-3xl ${c.value === "tips" ? "bg-lime/10" : "bg-electric/10"}`}
            aria-hidden
          />
          <div className="frame">
            <nav aria-label="Breadcrumb" className="mb-10 font-mono text-[0.72rem] uppercase tracking-[0.08em] text-paper/50">
              <ol className="flex flex-wrap items-center gap-2">
                <li>
                  <a href="/" className="hover:text-electric">
                    {site.name}
                  </a>
                </li>
                <li aria-hidden>/</li>
                <li>
                  <a href="/blog" className="hover:text-electric">
                    Blog
                  </a>
                </li>
                <li aria-hidden>/</li>
                <li aria-current="page" className="text-paper/80">
                  {c.label}
                </li>
              </ol>
            </nav>
            <div className="flex flex-wrap items-end justify-between gap-8">
              <div>
                <p className="annot mb-5">
                  Category · {posts.length} {posts.length === 1 ? "article" : "articles"}
                </p>
                <h1 className="display text-paper">
                  <span aria-hidden>{c.emoji} </span>
                  <span className={c.value === "tips" ? "text-lime" : "text-electric"}>{c.label}</span>
                </h1>
                <p className="lede mt-6">{c.descriptionId}</p>
                <p className="mt-3 max-w-[40rem] text-sm text-paper/55" lang="en">
                  {c.description}
                </p>
              </div>
              <a href="/blog/rss.xml" className="chip border-paper/15 text-paper/75 hover:border-electric hover:text-electric">
                <Rss className="h-4 w-4" aria-hidden />
                RSS feed
              </a>
            </div>
          </div>
        </section>

        <section className="section-light bg-paper pb-24 pt-10 sm:pb-32 sm:pt-14">
          <div className="frame">
            <BlogIndex posts={posts} category={c.value} counts={countByCategory(all)} />
          </div>
        </section>
      </main>
      <Footer />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
