import { ArrowUpRight } from "lucide-react";
import { site } from "@/config/site";
import { navigation } from "@/config/navigation";
import { featuredProjects } from "@/config/projects";
import { socialLinks } from "@/config/social";
import { external } from "@/lib/utils";
import { FooterLockup, FooterWordmark } from "./FooterBrand";
import { Year } from "./Year";

function Col({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="annot mb-5 !font-mono !tracking-[0.08em]">{title}</h2>
      <ul className="space-y-2.5 text-paper/70">{children}</ul>
    </div>
  );
}

const linkCls = "inline-flex items-center gap-1 transition-colors duration-300 hover:text-electric";

export function Footer() {
  return (
    <footer className="section-dark noise relative overflow-hidden bg-ink pt-24 sm:pt-32">
      <div className="bg-grid absolute inset-0 opacity-50" aria-hidden />
      <div className="frame relative">
        <div className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <FooterLockup />
            <p className="mt-6 font-display text-3xl font-medium tracking-[-0.03em] sm:text-4xl">{site.footerTagline}</p>
            <p className="mt-3 text-paper/55">{site.identity}</p>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:col-span-7">
            <Col title="Navigate">
              {navigation.map((n) => (
                <li key={n.href}>
                  <a href={n.href} {...(n.external ? external : {})} className={linkCls}>
                    {n.label}
                    {n.external ? <ArrowUpRight className="h-3.5 w-3.5" aria-hidden /> : null}
                  </a>
                </li>
              ))}
            </Col>
            <Col title="Projects">
              {featuredProjects.map((p) => (
                <li key={p.slug}>
                  <a href={`/projects/${p.slug}`} className={linkCls}>
                    {p.name}
                  </a>
                </li>
              ))}
            </Col>
            <Col title="Elsewhere">
              {socialLinks.map((l) => (
                <li key={l.label}>
                  <a href={l.href} {...external} className={linkCls}>
                    {l.label} <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                  </a>
                </li>
              ))}
              <li>
                <a href="/#support" className={linkCls}>
                  Support
                </a>
              </li>
            </Col>
          </div>
        </div>

        {/* Oversized wordmark in the custom lettering: outlines draw in, letters lift on hover */}
        <div className="mt-20 pb-6 sm:mt-28">
          <FooterWordmark />
        </div>

        <div className="relative flex flex-col gap-3 border-t border-paper/10 py-6 font-mono text-xs text-paper/40 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © <Year /> {site.name}. {site.identity}.
          </p>
          <div className="flex gap-5">
            <a href="/privacy" className="hover:text-electric">
              Privacy
            </a>
            <a href="/#top" className="hover:text-electric">
              Back to top ↑
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
