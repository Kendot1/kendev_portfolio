import Image from "next/image";
import { featuredProjects } from "@/data/portfolio";

export default function Projects() {
  return (
    <section id="work" className="section work-section" aria-labelledby="work-title">
      <div className="page-shell">
        <h2 id="work-title" className="section-title"><span>01</span>Projects</h2>
        <div className="consistent-projects">
          {featuredProjects.map(project => (
            <article className="project-entry" id={project.id} key={project.id}>
              <div className={`project-preview preview-${project.id}`}>
                {project.image ? <Image src={project.image} alt={project.imageAlt} width={1914} height={836} sizes="(max-width: 700px) 90vw, 180px" /> : <div className="project-type-preview" aria-hidden="true"><span>{project.title}</span><small>Concept artwork</small></div>}
              </div>
              <div className="project-entry-copy">
                <h3>{project.title}</h3>
                <p>{project.summary}</p>
                {(project.liveUrl || project.githubUrl) && <div className="project-links">
                  {project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">Live preview <span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span></a>}
                  {project.githubUrl && <a href={project.githubUrl} target="_blank" rel="noopener noreferrer">Source code <span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span></a>}
                </div>}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

