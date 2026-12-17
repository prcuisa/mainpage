import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { featuredProjects } from "@/config/projects";
import { accentVar } from "@/lib/utils";
import { Nav } from "@/components/navigation/Nav";
import { Footer } from "@/components/footer/Footer";
import { Logo } from "@/components/brand/Logo";
import { NodeField } from "@/components/hero/NodeField";
import { MagneticLink } from "@/components/ui/MagneticLink";
import { BrokenCircuit } from "@/components/notfound/BrokenCircuit";

// Next.js adds `noindex` to not-found responses on its own.
export const metadata: Metadata = { title: "Page not found" };

const routes = [
  { label: "Projects", href: "/#projects" },
  { label: "Disciplines", href: "/#disciplines" },
  { label: "Experiments", href: "/#experiments" },
  { label: "About", href: "/#about" },
  { label: "Support", href: "/#support" },
];

export default function NotFound() {
  return (
    <>
      <Nav />
      <main id="main">
        <section className="section-dark noise relative isolate flex min-h-[100svh] flex-col justify-center overflow-hidden bg-ink pb-16 pt-[calc(var(--nav-h)+3rem)]">
          <div aria-hidden className="absolute inset-0 -z-20">
            <NodeField className="h-full w-full [mask-image:radial-gradient(ellipse_80%_70%_at_50%_45%,#000_25%,transparent_100%)]" />
          </div>

          <div className="frame">
            <p className="annot mb-8 flex items-center gap-3">
              <span className="inline-block h-px w-8 bg-electric" aria-hidden />
              Error 404 · Route not found
            </p>

            <div className="grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-8">
              <div className="lg:col-span-6">
                {/* 4 [mark] 4: the mark keeps drawing itself and turns on hover. Margins are optically balanced against the 4s' uneven side bearings. */}
                <p aria-hidden className="draw-host flex select-none items-center font-display text-[clamp(6rem,24vw,15rem)] font-semibold leading-none tracking-[-0.06em] text-paper">
                  <span>4</span>
                  <span className="ml-[0.073em] mr-[0.007em] inline-block h-[0.78em] w-[0.7em] -translate-y-[0.01em] transition-transform duration-700 ease-out hover:rotate-[60deg]">
                    <Logo className="h-full w-full" draw={10} />
                  </span>
                  <span>4</span>
                </p>
                <h1 className="h2 mt-6 text-paper">This route isn’t wired up.</h1>
                <p className="lede mt-5">
                  The page you were looking for has moved, been renamed, or never existed. The lab is still running — pick a working connection below.
                </p>
                <div className="mt-8 grid grid-cols-1 gap-3 sm:flex sm:flex-wrap">
                  <MagneticLink href="/" className="btn-sheen w-full justify-center sm:w-auto">
                    Back to home
                  </MagneticLink>
                  <MagneticLink href="/#projects" variant="ghost" className="w-full justify-center sm:w-auto">
                    Explore projects
                  </MagneticLink>
                </div>
                <p className="mt-6 hidden font-mono text-xs text-paper/40 sm:block">
                  Press <kbd className="rounded border border-paper/20 px-1.5 py-0.5 text-paper/70">H</kbd> to go home
                </p>
              </div>

              <div className="lg:col-span-6">
                <div className="rounded-lg border hairline bg-ink-surface/60 p-5 sm:p-7">
                  <BrokenCircuit />
                  <div className="mt-6 border-t hairline pt-6">
                    <p className="annot mb-4">Reconnect to</p>
                    <ul className="flex flex-wrap gap-2">
                      {routes.map((r) => (
                        <li key={r.href}>
                          <a href={r.href} className="chip border-paper/15 text-paper/80 hover:border-electric hover:text-electric">
                            {r.label}
                          </a>
                        </li>
                      ))}
                    </ul>
                    <ul className="mt-5 divide-y divide-[var(--line-dark)] border-y hairline">
                      {featuredProjects.map((p) => (
                        <li key={p.slug}>
                          <a href={`/projects/${p.slug}`} className="group flex items-center justify-between gap-4 py-3">
                            <span className="flex items-center gap-3">
                              <span className="h-2 w-2 rounded-[2px]" style={{ background: accentVar[p.accent] }} aria-hidden />
                              <span className="font-display text-lg text-paper transition-transform duration-500 ease-out group-hover:translate-x-1">{p.name}</span>
                              <span className="hidden font-mono text-[0.7rem] uppercase tracking-[0.08em] text-paper/40 sm:inline">{p.category}</span>
                            </span>
                            <ArrowRight className="h-4 w-4 text-paper/40 transition-[color,transform] duration-300 group-hover:translate-x-1 group-hover:text-electric" aria-hidden />
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
