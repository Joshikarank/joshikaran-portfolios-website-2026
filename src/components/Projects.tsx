import SectionHeading from "@/components/SectionHeading";
import ProjectCard from "@/components/ProjectCard";
import Reveal from "@/components/fx/Reveal";
import { projects } from "@/lib/projects";
import { cn } from "@/lib/utils";

export default function Projects() {
  return (
    <section id="projects" className="relative mx-auto max-w-6xl px-5 py-24 sm:px-8 sm:py-32">
      <SectionHeading
        index="04"
        label="Artifacts"
        title={
          <>
            Things I&apos;ve <span className="text-primary">built</span>.
          </>
        }
        description="Selected work across ML, LLM infrastructure and product engineering."
      />
      <div className="grid gap-5 md:grid-cols-2">
        {projects.map((p, i) => {
          // Feature the first card, plus the last one when it would otherwise sit alone on its row.
          const featured = i === 0 || (i === projects.length - 1 && (projects.length - 1) % 2 === 1);
          return (
            <Reveal key={p.title} delay={(i % 2) * 0.08} className={cn(featured && "md:col-span-2")}>
              <ProjectCard project={p} index={i} featured={featured} />
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
