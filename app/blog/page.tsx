import type { Metadata } from "next";
import { Rss } from "lucide-react";
import { countByCategory, getPosts } from "@/lib/blog";
import { site } from "@/config/site";
import { Nav } from "@/components/navigation/Nav";
import { Footer } from "@/components/footer/Footer";
import { BlogIndex } from "@/components/blog/BlogIndex";
import { shareImage } from "@/lib/illustration";

const title = "Blog";
const description = `Notes, build logs and write-ups from ${site.name}: software, hardware, automation and the experiments in between.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/blog", types: { "application/rss+xml": [{ url: "/blog/rss.xml", title: `${site.name} Blog` }] } },
  openGraph: { type: "website", url: "/blog", siteName: site.name, title: `${title} — ${site.name}`, description },
  twitter: { card: "summary_large_image", title: `${title} — ${site.name}`, description },
};

export default async function BlogPage() {
  const posts = await getPosts();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: `${site.name} Blog`,
    url: `${site.url}/blog`,
    description,
    publisher: { "@type": "Organization", name: site.name, url: site.url },
    blogPost: posts.slice(0, 20).map((p) => ({
      "@type": "BlogPosting",
      headline: p.title,
      url: `${site.url}/blog/${p.slug}`,
      datePublished: p.publishedAt,
      ...(p.cover ? { image: `${site.url}${shareImage(p.cover)}` } : {}),
    })),
  };

  return (
    <>
      <Nav />
      <main id="main">
        <section className="glass-sky section-dark relative isolate overflow-hidden bg-ink pb-14 pt-[calc(var(--nav-h)+3.5rem)] sm:pb-20 sm:pt-[calc(var(--nav-h)+5rem)]">
          <div className="bg-grid absolute inset-0 -z-10 opacity-60" aria-hidden />
          <div className="absolute -right-40 -top-40 -z-10 h-[32rem] w-[32rem] rounded-full bg-electric/10 blur-3xl" aria-hidden />
          <div className="frame">
            <nav aria-label="Breadcrumb" className="mb-10 font-mono text-[0.72rem] uppercase tracking-[0.08em] text-paper/50">
              <ol className="flex flex-wrap items-center gap-2">
                <li>
                  <a href="/" className="hover:text-electric">
                    {site.name}
                  </a>
                </li>
                <li aria-hidden>/</li>
                <li aria-current="page" className="text-paper/80">
                  Blog
                </li>
              </ol>
            </nav>
            <div className="flex flex-wrap items-end justify-between gap-8">
              <div>
                <p className="annot mb-5">Journal · {posts.length} {posts.length === 1 ? "article" : "articles"}</p>
                <h1 className="display text-paper">
                  Notes from
                  <br />
                  <span className="text-electric">the lab.</span>
                </h1>
                <p className="lede mt-6">{description}</p>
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
            {posts.length ? (
              <BlogIndex posts={posts} counts={countByCategory(posts)} />
            ) : (
              <div className="blog-empty blog-empty--first">
                <p className="annot mb-3">Coming soon</p>
                <p>The first articles are being written. Check back shortly, or follow the RSS feed.</p>
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
