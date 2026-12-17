import { featuredProjects } from "@/config/projects";
import { cn } from "@/lib/utils";
import { SectionHead } from "@/components/ui/SectionHead";
import { sections } from "@/config/sections";
import { Reveal } from "@/components/motion/Reveal";
import { Parallax } from "@/components/motion/Parallax";
import { ProjectCard } from "./ProjectCard";

const span = { wide: "md:col-span-7", narrow: "md:col-span-5", half: "md:col-span-6", full: "md:col-span-12" } as const;
/** Vertical offsets that break the grid into an editorial rhythm. */
const offset = ["", "md:mt-24", "", "", "md:mt-16"];

export function SelectedProjects() {
  return (
    <section id="projects" aria-labelledby="projects-h" className="section section-light relative z-10 -mt-8 rounded-t-[2rem] sm:rounded-t-[2.75rem]">
      <div className="frame">
        <SectionHead
          id="projects-h"
          index="02"
          label={sections.projects.label}
          lines={sections.projects.lines}
          lede={sections.projects.lede}
        />

        <ul className="grid gap-x-8 gap-y-20 md:grid-cols-12 md:items-start md:gap-y-28">
          {featuredProjects.map((p, i) => (
            <li key={p.slug} className={cn(span[p.size], offset[i])}>
              <Parallax speed={i % 2 ? 50 : 0}>
                <Reveal variant="up" delay={(i % 2) * 120}>
                  <ProjectCard project={p} index={i} />
                </Reveal>
              </Parallax>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
