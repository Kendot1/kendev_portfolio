import Image from "next/image";
import { featuredProjects } from "@/data/portfolio";
import { pageShell, sectionHeading, sectionNumber, sectionSpacing } from "@/lib/styles";

const previewBackgrounds: Record<string, string> = {
  "supremo-barber": "bg-preview-supremo",
  "daddy-bons-kitchen": "bg-preview-kitchen",
  lucent: "bg-preview-lucent",
};
const projectLink = "inline-flex min-h-11 items-center gap-2 text-[14px]";

export default function Projects() {
  return (
    <section id="work" className={`${sectionSpacing} work-section`} aria-labelledby="work-title">
      <div className={pageShell}>
        <h2 id="work-title" className={sectionHeading}><span className={sectionNumber}>01</span>Projects</h2>
        <div className="consistent-projects">
          {featuredProjects.map(project => (
            <article className="project-entry grid grid-cols-[180px_minmax(0,1fr)] items-start gap-6 border-t border-line py-[26px] first:border-t-0 mobile:grid-cols-[minmax(0,1fr)] mobile:gap-4" id={project.id} key={project.id}>
              <div className={`project-preview preview-${project.id} flex aspect-[1.6] items-center justify-center overflow-hidden rounded-md border border-line ${previewBackgrounds[project.id] ?? "bg-preview"} mobile:aspect-[1.8]`}>
                {project.image ? <Image className="h-full w-full object-contain [filter:brightness(var(--document-brightness))]" src={project.image} alt={project.imageAlt} width={1914} height={836} sizes="(max-width: 700px) 90vw, 180px" /> : <div className="project-type-preview flex flex-col items-center justify-center gap-3 p-3.5 text-center" aria-hidden="true"><span className="text-[20px] leading-[1.2] tracking-[-0.04em] mobile:text-[28px]">{project.title}</span><small className="text-[12px] text-preview-muted">Concept artwork</small></div>}
              </div>
              <div className="project-entry-copy">
                <h3 className="text-[20px] font-medium tracking-[-0.025em]">{project.title}</h3>
                <p className="mt-2 text-[16px] text-muted">{project.summary}</p>
                {(project.liveUrl || project.githubUrl) && <div className="project-links mt-1.5 flex flex-wrap gap-4">
                  {project.liveUrl && <a className={projectLink} href={project.liveUrl} target="_blank" rel="noopener noreferrer">Live preview <span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span></a>}
                  {project.githubUrl && <a className={projectLink} href={project.githubUrl} target="_blank" rel="noopener noreferrer">Source code <span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span></a>}
                </div>}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

