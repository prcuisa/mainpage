import { SupportNudge } from "./SupportNudge";
import { categoryOf, categoryPath } from "@/lib/categories";
import type { Metadata } from "next";
import Image from "next/image";
import { ArrowLeft, CalendarDays, Clock, Languages } from "lucide-react";
import { formatDate, googleTranslateUrl, postPath, type Post, type PostSummary } from "@/lib/blog";
import { t } from "@/lib/blog-i18n";
import { site } from "@/config/site";
import { Nav } from "@/components/navigation/Nav";
import { Footer } from "@/components/footer/Footer";
import { ArticleBody } from "./ArticleBody";
import { AdSlot } from "@/components/ads/AdSlot";
import { adsense, withInArticleAd } from "@/lib/ads";
import { PostCard } from "./PostCard";
import { ShareButtons } from "./ShareButtons";
import { TableOfContents } from "./TableOfContents";
import { isIllustration, shareImage } from "@/lib/illustration";

/** Metadata for an article page, with hreflang links between the English and Indonesian versions. */
export function articleMetadata(p: Post): Metadata {
  const url = postPath(p.slug, p.lang);
  const images = p.cover ? [{ url: shareImage(p.cover)!, alt: p.coverAlt }] : undefined;
  const languages = p.hasId ? { en: postPath(p.slug, "en"), id: postPath(p.slug, "id"), "x-default": postPath(p.slug, "en") } : undefined;
  return {
    title: p.seoTitle,
    description: p.seoDescription,
    keywords: p.tags,
    authors: [{ name: p.author }],
    alternates: { canonical: url, languages },
    robots: p.draft ? { index: false, follow: false } : undefined,
    openGraph: {
      type: "article",
      url,
      siteName: site.name,
      locale: p.lang === "id" ? "id_ID" : "en_US",
      title: p.seoTitle,
      description: p.seoDescription,
      publishedTime: p.publishedAt,
      modifiedTime: p.updatedAt ?? p.publishedAt,
      authors: [p.author],
      tags: p.tags,
      images,
    },
    twitter: { card: "summary_large_image", title: p.seoTitle, description: p.seoDescription, images: p.cover ? [shareImage(p.cover)!] : undefined },
  };
}

function LanguageSwitch({ p }: { p: Post }) {
  const s = t[p.lang];
  if (!p.hasId) {
    return (
      <a href={googleTranslateUrl(p.slug)} target="_blank" rel="noopener noreferrer" className="lang-switch lang-switch--link">
        <Languages className="h-4 w-4" aria-hidden />
        {t.en.translate}
      </a>
    );
  }
  return (
    <nav aria-label={s.language} className="lang-switch">
      <Languages className="h-4 w-4" aria-hidden />
      <a href={postPath(p.slug, "en")} hrefLang="en" lang="en" aria-current={p.lang === "en" ? "page" : undefined}>
        English
      </a>
      <a href={postPath(p.slug, "id")} hrefLang="id" lang="id" aria-current={p.lang === "id" ? "page" : undefined}>
        Bahasa Indonesia
      </a>
    </nav>
  );
}

export function ArticleView({ p, all }: { p: Post; all: PostSummary[] }) {
  const s = t[p.lang];
  const index = all.findIndex((o) => o.slug === p.slug);
  const newer = index > 0 ? all[index - 1] : undefined;
  const older = index >= 0 && index < all.length - 1 ? all[index + 1] : undefined;
  const related = all
    .filter((o) => o.slug !== p.slug)
    .map((o) => ({ o, score: o.tags.filter((tag) => p.tags.includes(tag)).length }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ o }) => o);

  // Links to other articles stay in the reader's language when a translation exists.
  const category = categoryOf(p.category);
  const link = (o: PostSummary) => postPath(o.slug, p.lang === "id" && o.hasId ? "id" : "en");
  const name = (o: PostSummary) => (p.lang === "id" && o.titleId ? o.titleId : o.title);
  const path = postPath(p.slug, p.lang);
  const url = `${site.url}${path}`;
  const story = `${path}/story.png`;
  const showToc = p.toc.length >= 3;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        headline: p.title,
        description: p.seoDescription,
        inLanguage: p.lang === "id" ? "id-ID" : "en",
        url,
        mainEntityOfPage: url,
        datePublished: p.publishedAt,
        dateModified: p.updatedAt ?? p.publishedAt,
        keywords: p.tags.join(", "),
        timeRequired: `PT${p.minutes}M`,
        ...(p.cover ? { image: `${site.url}${shareImage(p.cover)}` } : {}),
        author: { "@type": "Person", name: p.author, url: "https://cv.prcuisa.com" },
        publisher: { "@type": "Organization", name: site.name, url: site.url, logo: { "@type": "ImageObject", url: `${site.url}/icon.svg` } },
        ...(p.lang === "id" ? { translationOfWork: { "@id": `${site.url}${postPath(p.slug, "en")}` } } : {}),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: site.name, item: site.url },
          { "@type": "ListItem", position: 2, name: "Blog", item: `${site.url}/blog` },
          { "@type": "ListItem", position: 3, name: p.title, item: url },
        ],
      },
    ],
  };

  return (
    <>
      <Nav />
      <main id="main" lang={p.lang === "id" ? "id" : undefined}>
        {/* Header */}
        <section className="section-dark relative isolate overflow-hidden bg-ink pb-12 pt-[calc(var(--nav-h)+3rem)] sm:pb-16 sm:pt-[calc(var(--nav-h)+4.5rem)]">
          <div className="bg-grid absolute inset-0 -z-10 opacity-50" aria-hidden />
          <div className="absolute -left-40 top-0 -z-10 h-[30rem] w-[30rem] rounded-full bg-electric/10 blur-3xl" aria-hidden />
          <div className="frame">
            <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
              <nav aria-label="Breadcrumb" className="font-mono text-[0.72rem] uppercase tracking-[0.08em] text-paper/50">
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
                  <li aria-current="page" className="line-clamp-1 max-w-[50vw] text-paper/80">
                    {p.title}
                  </li>
                </ol>
              </nav>
              <LanguageSwitch p={p} />
            </div>

            <div className="max-w-[56rem]">
              {p.draft || p.tags.length || category ? (
                <ul className="mb-6 flex flex-wrap gap-2">
                  {p.draft ? <li className="article-tag article-tag--draft">{s.draft}</li> : null}
                  {category ? (
                    <li>
                      <a href={categoryPath(category)} className={`article-tag article-tag--cat article-tag--cat-${category.value}`}>
                        <span aria-hidden>{category.emoji}</span> {category.label}
                      </a>
                    </li>
                  ) : null}
                  {p.tags.map((tag) => (
                    <li key={tag} className="article-tag">
                      {tag}
                    </li>
                  ))}
                </ul>
              ) : null}
              <h1 className="article-title text-paper">{p.title}</h1>
              {p.excerpt ? <p className="lede mt-6 !max-w-[44rem]">{p.excerpt}</p> : null}
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-paper/65">
                <span className="flex items-center gap-2.5">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-electric/15 font-display text-sm font-semibold text-electric" aria-hidden>
                    {p.author.slice(0, 1)}
                  </span>
                  <span className="text-paper/85">{p.author}</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <CalendarDays className="h-4 w-4" aria-hidden />
                  <time dateTime={p.publishedAt}>{formatDate(p.publishedAt, p.lang)}</time>
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="h-4 w-4" aria-hidden />
                  {s.minRead(p.minutes)}
                </span>
                {p.updatedAt && p.updatedAt !== p.publishedAt ? (
                  <span>
                    {s.updated} {formatDate(p.updatedAt, p.lang)}
                  </span>
                ) : null}
              </div>
            </div>

            {p.cover ? (
              <div className={`relative mt-12 aspect-[16/9] overflow-hidden rounded-lg border hairline bg-ink-surface sm:mt-16${isIllustration(p.cover) ? " cover-art" : ""}`}>
                <Image src={p.cover} alt={p.coverAlt} fill priority sizes="(min-width: 1440px) 1344px, 100vw" className="object-cover" />
              </div>
            ) : null}
          </div>
        </section>

        {/* Body */}
        <section className="section-light bg-paper py-14 sm:py-20">
          <div className="frame grid gap-10 lg:grid-cols-12 lg:gap-8">
            <aside className="lg:col-span-3 lg:col-start-10 lg:row-start-1">
              <div className="space-y-8 lg:sticky lg:top-[calc(var(--nav-h)+2rem)]">
                {showToc ? <TableOfContents items={p.toc} label={s.onThisPage} /> : null}
                <div className="hidden lg:block">
                  <p className="annot mb-3">{s.share}</p>
                  <ShareButtons url={url} title={p.title} storyImage={story} labels={s.shareLabels} />
                </div>
              </div>
            </aside>

            <article className="min-w-0 lg:col-span-8 lg:row-start-1">
              {p.disclaimer !== "none" ? (
                <aside className="article-disclaimer" data-kind={p.disclaimer} role="note">
                  <strong>{s.disclaimer[p.disclaimer].title}</strong>
                  <span>{s.disclaimer[p.disclaimer].body}</span>
                </aside>
              ) : null}
              {p.hasAffiliate ? <p className="aff-note">{s.affiliate(site.name)}</p> : null}
              <ArticleBody tree={withInArticleAd(p.tree)} adLabel={s.ad} buyLabel={s.buyOn} />
              {adsense.client && adsense.slot ? <AdSlot client={adsense.client} slot={adsense.slot} label={s.ad} /> : null}

              <SupportNudge lang={p.lang} />
              <footer className="mt-14 border-t hairline pt-8">
                <p className="annot mb-3">{s.shareArticle}</p>
                <ShareButtons url={url} title={p.title} storyImage={story} labels={s.shareLabels} />
                <nav aria-label={s.keepReading} className="mt-10 grid gap-3 sm:grid-cols-2">
                  {older ? (
                    <a href={link(older)} className="article-pager">
                      <small>{s.older}</small>
                      <span>{name(older)}</span>
                    </a>
                  ) : (
                    <span className="hidden sm:block" />
                  )}
                  {newer ? (
                    <a href={link(newer)} className="article-pager sm:text-right">
                      <small>{s.newer}</small>
                      <span>{name(newer)}</span>
                    </a>
                  ) : null}
                </nav>
              </footer>
            </article>
          </div>
        </section>

        {related.length ? (
          <section aria-labelledby="more-h" className="section-light border-t hairline bg-paper-surface py-16 sm:py-24">
            <div className="frame">
              <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
                <h2 id="more-h" className="h2 !text-[clamp(1.9rem,4vw,3rem)]">
                  {s.keepReading}
                </h2>
                <a href="/blog" className="inline-flex items-center gap-1.5 text-sm font-medium text-prcuisa hover:underline">
                  <ArrowLeft className="h-4 w-4" aria-hidden /> {s.allArticles}
                </a>
              </div>
              <div className="blog-grid">
                {related.map((o) => (
                  <PostCard key={o.slug} post={o} />
                ))}
              </div>
            </div>
          </section>
        ) : null}
      </main>
      <Footer />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
