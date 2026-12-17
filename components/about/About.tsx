import { ArrowUpRight } from "lucide-react";
import { site } from "@/config/site";
import { prettyUrl, socialLinks } from "@/config/social";
import { sections } from "@/config/sections";
import { external } from "@/lib/utils";
import { SplitHeading } from "@/components/motion/SplitHeading";
import { Reveal } from "@/components/motion/Reveal";


const words = site.maker.name.split(" ");
const nameLines = words.length > 1 ? [words.slice(0, -1).join(" "), words[words.length - 1]] : words;

export function About() {
  return (
    <section id="about" aria-labelledby="about-h" className="section section-light border-t hairline">
      <div className="frame">
        <div className="mb-14 flex items-center gap-4 border-t hairline pt-4 lg:mb-20">
          <span className="annot">05</span>
          <span className="annot opacity-70">{sections.about.label}</span>
        </div>

        <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-6">
            <SplitHeading id="about-h" lines={nameLines} className="h2" />
            <Reveal>
              <p className="mt-6 font-mono text-sm uppercase tracking-[0.08em] text-prcuisa">{site.maker.role}</p>
            </Reveal>
          </div>

          <div className="lg:col-span-5 lg:col-start-8">
            <Reveal>
              <p className="text-xl leading-relaxed text-charcoal sm:text-2xl sm:leading-relaxed">{site.maker.bio}</p>
            </Reveal>
            <Reveal delay={120}>
              <ul className="mt-12 border-t hairline">
                {socialLinks.map((l) => (
                  <li key={l.label} className="border-b hairline">
                    <a href={l.href} {...external} className="group flex items-center justify-between gap-4 py-5">
                      <span className="font-display text-2xl font-medium transition-transform duration-500 ease-out group-hover:translate-x-2">{l.label}</span>
                      <span className="flex items-center gap-3 font-mono text-xs text-charcoal/60">
                        {prettyUrl(l.href).replace(/^linkedin\.com\//, "")}
                        <ArrowUpRight className="h-4 w-4 text-charcoal transition-transform duration-500 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
                      </span>
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
