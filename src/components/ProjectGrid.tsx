"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, m, useReducedMotion } from "framer-motion";
import { FiArrowUpRight, FiExternalLink } from "react-icons/fi";
import type { ProjectPreview } from "@/data/portfolio";
import ProjectArtwork from "@/components/ProjectArtwork";

const filters = [{ id: "all", label: "All projects" }, { id: "ai-data", label: "AI and data" }, { id: "products", label: "Products and services" }];

export default function ProjectGrid({ projects }: { projects: ProjectPreview[] }) {
  const [filter, setFilter] = useState("all");
  const reduceMotion = useReducedMotion();
  const visible = filter === "all" ? projects : projects.filter(project => project.group === filter);
  return <><div className="work-toolbar"><div className="project-filters" role="group" aria-label="Filter selected projects">{filters.map(item => <button className="project-filter" type="button" key={item.id} aria-pressed={filter === item.id} onClick={() => setFilter(item.id)}>{item.label}<span>{item.id === "all" ? projects.length : projects.filter(project => project.group === item.id).length}</span></button>)}</div><p className="work-count" role="status">{visible.length} projects</p></div>
    <div className="project-grid" data-filtered={filter !== "all"}><AnimatePresence initial={false} mode="popLayout">{visible.map(project => <m.article className={"project-card" + (project.id === "foodcast" ? " project-featured" : "")} key={project.id} layout={!reduceMotion} initial={reduceMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={reduceMotion ? undefined : { opacity: 0 }} transition={{ duration: reduceMotion ? 0 : 0.22 }}>
      {project.image ? <Link className="project-cover-link" href={"/work/" + project.id}><span className="sr-only">View {project.title} case study: </span><ProjectArtwork project={project} /><span className="cover-open" aria-hidden="true"><FiArrowUpRight /></span></Link> : <ProjectArtwork project={project} />}
      <div className="project-info"><p className="project-category">{project.category}</p><h3>{project.image ? <Link href={"/work/" + project.id}>{project.title}<FiArrowUpRight aria-hidden="true" /></Link> : project.title}</h3><p className="project-summary">{project.summary}</p>
        {project.techStack.length > 0 ? <ul className="project-tags" aria-label={"Technologies listed for " + project.title}>{project.techStack.map(tech => <li key={tech}>{tech}</li>)}</ul> : <p className="project-stack-note">Technology stack awaiting confirmation</p>}
        <p className="project-stack-note">{project.projectRole ? "Role: " + project.projectRole : "Project role awaiting confirmation"}</p>
        <div className="project-actions">{project.image ? <Link className="text-link" href={"/work/" + project.id}>View case study <FiArrowUpRight aria-hidden="true" /></Link> : <span className="project-stack-note">Case study awaiting project evidence</span>}{project.liveUrl && <a className="text-link" href={project.liveUrl} target="_blank" rel="noopener noreferrer">Live demo <FiExternalLink aria-hidden="true" /><span className="sr-only"> (opens in a new tab)</span></a>}{project.githubUrl && <a className="text-link" href={project.githubUrl} target="_blank" rel="noopener noreferrer">GitHub <FiExternalLink aria-hidden="true" /><span className="sr-only"> (opens in a new tab)</span></a>}</div>
      </div>
    </m.article>)}</AnimatePresence></div></>;
}
