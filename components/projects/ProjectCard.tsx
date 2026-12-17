import Image from "next/image";
import { ArrowUpRight, Github } from "lucide-react";
import type { Project } from "@/config/projects";
import { accentVar, cn, external, pad2 } from "@/lib/utils";
import { Status } from "@/components/ui/Status";
import { ProjectPlate } from "./ProjectPlate";

const aspect: Record<Project["size"], string> = {
  wide: "aspect-[16/10]",
  narrow: "aspect-[4/5]",
  half: "aspect-[16/10]",
  full: "aspect-[16/9]",
};

/**
 * Project card. The whole card opens the live app (stretched link); the GitHub
 * link sits above it so the two never nest.
 */
export function ProjectCard({ project, index }: { project: Project; index: number }) {
  const c = accentVar[project.accent];
  return (
    <article
      className="glass-card group relative flex flex-col"
      style={{ ["--accent" as string]: c }}
      aria-labelledby={`p-${project.slug}`}
    >
      <div className={cn("reveal-mask relative overflow-hidden rounded-2xl bg-ink", aspect[project.size])}>
        <div className="h-full w-full transition-transform duration-[1.2s] ease-out group-hover:scale-[1.035]">
          {project.image ? (
            <Image
              src={project.image}
              alt={`Screenshot of ${project.name}`}
              fill
              sizes={project.size === "full" ? "(min-width: 1440px) 1344px, 100vw" : "(min-width: 1024px) 58vw, 100vw"}
              className="object-cover object-top"
            />
          ) : (
            <ProjectPlate project={project} fit={project.size === "narrow" ? "meet" : "slice"} />
          )}
        </div>
        {/* hover wash in the project accent */}
        <div aria-hidden className="pointer-events-none absolute inset-0 opacity-0 mix-blend-soft-light transition-opacity duration-700 group-hover:opacity-60" style={{ background: c }} />
        <span aria-hidden className="absolute bottom-4 left-4 flex h-11 w-11 translate-y-3 items-center justify-center rounded-full bg-[#f5f4f0] text-ink opacity-0 transition-[opacity,transform] duration-500 ease-out group-hover:translate-y-0 group-hover:opacity-100">
          <ArrowUpRight className="h-5 w-5" />
        </span>
      </div>

      <div className="flex flex-col px-2 pb-3 pt-6 sm:px-4">
        <div className="flex items-center justify-between gap-4 border-b hairline pb-3">
          <span className="flex items-center gap-3 font-mono text-[0.72rem] uppercase tracking-[0.08em] text-charcoal/60">
            <span className="h-2 w-2 rounded-[2px]" style={{ background: c }} aria-hidden />
            {pad2(index + 1)} · {project.category}
          </span>
          <Status status={project.status} light />
        </div>

        <h3 id={`p-${project.slug}`} className="mt-5 text-3xl font-medium sm:text-[2.6rem] sm:leading-[1.02]">
          <a href={project.href} {...external} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none [&:focus-visible]:after:rounded-md [&:focus-visible]:after:outline [&:focus-visible]:after:outline-2 [&:focus-visible]:after:outline-offset-4 [&:focus-visible]:after:outline-prcuisa">
            {project.name}
            <span className="sr-only"> — open {project.domain} (new tab)</span>
          </a>
        </h3>
        <p className="mt-3 max-w-[48ch] text-charcoal/75">{project.summary}</p>

        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
          <span className="relative block h-5 overflow-hidden font-mono text-[0.78rem]" aria-hidden>
            <span className="block transition-transform duration-500 ease-out group-hover:-translate-y-full">{project.domain}</span>
            <span className="absolute inset-0 translate-y-full font-medium text-prcuisa transition-transform duration-500 ease-out group-hover:translate-y-0">
              Open project ↗
            </span>
          </span>
          <a
            href={`/projects/${project.slug}`}
            className="relative z-10 inline-flex items-center gap-1.5 font-medium text-charcoal underline-offset-4 hover:text-prcuisa hover:underline"
          >
            Details
            <span className="sr-only"> about {project.name}</span>
          </a>
          {project.repo ? (
            <a
              href={project.repo}
              {...external}
              className="relative z-10 inline-flex items-center gap-1.5 text-charcoal/70 underline-offset-4 hover:text-charcoal hover:underline"
            >
              <Github className="h-3.5 w-3.5" aria-hidden />
              Source
              <span className="sr-only"> for {project.name} on GitHub (new tab)</span>
            </a>
          ) : null}
        </div>
      </div>
    </article>
  );
}
