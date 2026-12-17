import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowUpRight, Check, Github } from "lucide-react";
import { featuredProjects, maturity } from "@/config/projects";
import { site } from "@/config/site";
import { accentVar, external, pad2 } from "@/lib/utils";
import { Nav } from "@/components/navigation/Nav";
import { Footer } from "@/components/footer/Footer";
import { Reveal } from "@/components/motion/Reveal";
import { MagneticLink } from "@/components/ui/MagneticLink";
import { Status } from "@/components/ui/Status";
import { ProjectPlate } from "@/components/projects/ProjectPlate";
import { ScreenTour } from "@/components/projects/ScreenTour";
import { getPosts } from "@/lib/blog";
import { topColor } from "@/lib/og";
import { statusFg } from "@/lib/phone-mockup";
import { shareImage } from "@/lib/illustration";

type Params = { params: { slug: string } };

const find = (slug: string) => featuredProjects.find((p) => p.slug === slug);

export function generateStaticParams() {
  return featuredProjects.map((p) => ({ slug: p.slug }));
}
export const dynamicParams = false;

export function generateMetadata({ params }: Params): Metadata {
  const p = find(params.slug);
  if (!p) return {};
  const url = `/projects/${p.slug}`;
  const images = p.image ? [{ url: p.image, width: 1600, height: 1000, alt: `${p.name} screenshot` }] : undefined;
  return {
    title: p.seoTitle,
    description: p.seoDescription,
    keywords: p.keywords,
    alternates: { canonical: url },
    openGraph: { type: "website", url, siteName: site.name, title: p.seoTitle, description: p.seoDescription, images },
    twitter: { card: "summary_large_image", title: p.seoTitle, description: p.seoDescription, images: p.image ? [p.image] : undefined },
  };
}

export default async function ProjectPage({ params }: Params) {
  const p = find(params.slug);
  if (!p) notFound();
  const index = featuredProjects.indexOf(p);
  const others = featuredProjects.filter((o) => o.slug !== p.slug);
  const c = accentVar[p.accent];
  const screens = await Promise.all(
    p.screens.map(async (x) => {
      if (x.device !== "mobile") return x;
      const rgb = await topColor(x.image);
      return { ...x, bar: { bg: `rgb(${rgb.join(",")})`, fg: statusFg(rgb) } };
    })
  );
  const related = (await getPosts()).filter((post) => post.tags.some((t) => t.toLowerCase() === p.name.toLowerCase()));

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        name: p.name,
        url: p.href,
        description: p.seoDescription,
        applicationCategory: p.category,
        operatingSystem: p.platforms,
        ...(p.image ? { image: `${site.url}${p.image}` } : {}),
        ...(p.image || p.screens.length
          ? { screenshot: [...new Set([p.image, ...p.screens.map((x) => x.image)].filter(Boolean))].map((src) => `${site.url}${src}`) }
          : {}),
        creator: { "@type": "Organization", name: site.name, url: site.url },
        ...(p.repo ? { codeRepository: p.repo } : {}),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: site.name, item: site.url },
          { "@type": "ListItem", position: 2, name: "Projects", item: `${site.url}/#projects` },
          { "@type": "ListItem", position: 3, name: p.name, item: `${site.url}/projects/${p.slug}` },
        ],
      },
    ],
  };

  return (
    <>
      <Nav />
      <main id="main">
        <section className="glass-sky section-dark relative isolate overflow-hidden bg-ink pb-16 pt-[calc(var(--nav-h)+3.5rem)] sm:pb-24 sm:pt-[calc(var(--nav-h)+5rem)]">
          <div className="bg-grid absolute inset-0 -z-10 opacity-60" aria-hidden />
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
                  <a href="/#projects" className="hover:text-electric">
                    Projects
                  </a>
                </li>
                <li aria-hidden>/</li>
                <li aria-current="page" className="text-paper/80">
                  {p.name}
                </li>
              </ol>
            </nav>

            <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-7">
                <p className="mb-5 flex flex-wrap items-center gap-3 font-mono text-[0.72rem] uppercase tracking-[0.08em] text-paper/60">
                  <span className="h-2 w-2 rounded-[2px]" style={{ background: c }} aria-hidden />
                  {pad2(index + 1)} · {p.category}
                  <Status status={p.status} />
                </p>
                <h1 className="h2 text-paper">{p.name}</h1>
                <p className="lede mt-6">{p.summary}</p>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:flex sm:flex-wrap lg:col-span-5 lg:justify-end">
                <MagneticLink href={p.href} external className="btn-sheen w-full justify-center sm:w-auto">
                  Open {p.name}
                </MagneticLink>
                {p.repo ? (
                  <MagneticLink href={p.repo} external variant="ghost" className="w-full justify-center sm:w-auto">
                    Source on GitHub
                  </MagneticLink>
                ) : (
                  <MagneticLink href="/#projects" variant="ghost" className="w-full justify-center sm:w-auto">
                    All projects
                  </MagneticLink>
                )}
              </div>
            </div>

            <Reveal variant="up" className="mt-14 sm:mt-20">
              <div className="glass-panel reveal-mask relative aspect-[16/10] overflow-hidden rounded-3xl border hairline bg-ink-surface">
                <div className="h-full w-full">
                  {p.image ? (
                    <Image
                      src={p.image}
                      alt={`${p.name} — screenshot of ${p.domain}`}
                      fill
                      priority
                      sizes="(min-width: 1440px) 1344px, 100vw"
                      className="object-cover object-top"
                    />
                  ) : (
                    <ProjectPlate project={p} fit="meet" />
                  )}
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {p.screens.length > 0 && (
          <section aria-labelledby="tour-h" className="section section-light border-b hairline">
            <div className="frame">
              <div className="mb-12 max-w-2xl sm:mb-16">
                <p className="annot mb-4">Inside the app · {p.screens.length} screens</p>
                <h2 id="tour-h" className="h2 !text-[clamp(1.9rem,4vw,3rem)]">
                  A tour of {p.name}
                </h2>
                <p className="lede mt-5">Real screenshots from {p.domain}, one screen at a time.</p>
              </div>
              <ScreenTour screens={screens} name={p.name} domain={p.domain} color={c} />
            </div>
          </section>
        )}

        <section className="section section-light">
          <div className="frame grid gap-14 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-7">
              <h2 className="h2 !text-[clamp(1.9rem,4vw,3rem)]">What {p.name} does</h2>
              <ul className="mt-10 border-t hairline">
                {p.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-4 border-b hairline py-5 text-lg text-charcoal/85">
                    <Check className="mt-1 h-5 w-5 shrink-0" style={{ color: c }} aria-hidden />
                    {h}
                  </li>
                ))}
              </ul>
            </div>
            <Reveal className="lg:col-span-4 lg:col-start-9">
              <dl className="glass-card rounded-lg border hairline bg-card p-6 sm:p-8">
                {[
                  ["Address", <a key="a" href={p.href} {...external} className="inline-flex items-center gap-1 text-prcuisa underline-offset-4 hover:underline">{p.href.replace("https://", "")}<ArrowUpRight className="h-3.5 w-3.5" aria-hidden /></a>],
                  ["Category", p.category],
                  ["Status", `${maturity[p.status].label} — ${maturity[p.status].hint}`],
                  ["Runs on", p.platforms],
                  ...(p.repo ? [["Source", <a key="r" href={p.repo} {...external} className="inline-flex items-center gap-1.5 text-prcuisa underline-offset-4 hover:underline"><Github className="h-3.5 w-3.5" aria-hidden />GitHub</a>]] : []),
                  ["Built by", <a key="b" href="/#about" className="text-prcuisa underline-offset-4 hover:underline">{site.name} · {site.maker.name}</a>],
                ].map(([k, v]) => (
                  <div key={String(k)} className="border-b hairline py-4 first:pt-0 last:border-b-0 last:pb-0">
                    <dt className="annot mb-2">{k}</dt>
                    <dd className="text-charcoal">{v}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>
        </section>

        {related.length > 0 && (
          <section aria-labelledby="read-h" className="section section-light border-t hairline !py-20 sm:!py-24">
            <div className="frame">
              <h2 id="read-h" className="h2 !text-[clamp(1.6rem,3vw,2.4rem)]">
                Read about {p.name}
              </h2>
              <ul className="mt-8 grid gap-4 sm:grid-cols-2">
                {related.map((post) => (
                  <li key={post.slug}>
                    <a href={`/blog/${post.slug}`} className="group flex h-full items-start gap-4 rounded-lg border hairline bg-card p-5 transition-colors hover:border-[color:var(--color-prcuisa)]">
                      {post.cover && (
                        <span className="relative hidden aspect-[16/10] w-32 shrink-0 overflow-hidden rounded-md sm:block">
                          <Image src={shareImage(post.cover)!} alt="" fill sizes="128px" className="object-cover object-top" />
                        </span>
                      )}
                      <span className="flex flex-col gap-1.5">
                        <span className="font-display text-lg font-medium leading-snug">{post.title}</span>
                        <span className="line-clamp-2 text-sm text-charcoal/70">{post.excerpt}</span>
                        <span className="font-mono text-[0.68rem] uppercase tracking-[0.08em] text-charcoal/55">
                          {post.minutes} min read{post.hasId ? " · EN / ID" : ""}
                        </span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        <section aria-labelledby="more-h" className="section section-light border-t hairline bg-paper-surface">
          <div className="frame">
            <h2 id="more-h" className="h2 !text-[clamp(1.9rem,4vw,3rem)]">More from the lab</h2>
            <ul className="mt-10 grid gap-px overflow-hidden rounded-lg border hairline bg-[var(--line-light)] sm:grid-cols-2 lg:grid-cols-4">
              {others.map((o) => (
                <li key={o.slug} className="bg-paper-surface">
                  <a href={`/projects/${o.slug}`} className="group flex h-full flex-col gap-3 p-6 transition-colors hover:bg-card">
                    <span className="flex items-center gap-2 font-mono text-[0.68rem] uppercase tracking-[0.08em] text-charcoal/60">
                      <span className="h-2 w-2 rounded-[2px]" style={{ background: accentVar[o.accent] }} aria-hidden />
                      {o.category}
                    </span>
                    <span className="font-display text-2xl font-medium transition-transform duration-500 ease-out group-hover:translate-x-1">{o.name}</span>
                    <span className="line-clamp-2 text-sm text-charcoal/70">{o.summary}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
      <Footer />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
