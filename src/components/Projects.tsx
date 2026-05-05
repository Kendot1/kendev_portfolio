"use client";

import { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence, useInView, useReducedMotion } from "framer-motion";
import { FiExternalLink, FiGithub, FiX, FiArrowRight, FiArrowUpRight } from "react-icons/fi";
import Image from "next/image";
import projectsData from "@/data/projects.json";

interface Project {
  id: string; title: string; shortTitle: string; category: string; tags: string[];
  problem: string; solution: string; impact: string; techStack: string[];
  liveUrl: string | null; githubUrl: string | null; color: string; featured: boolean;
}

const projectImages: Record<string, string> = {
  foodcast: "/projects/foodcast.png",
  "ai-email-pipeline": "/projects/email-ai.png",
  "inventory-dashboard": "/projects/inventory.png",
  "doc-extractor": "/projects/doc-intel.png",
  "freelance-tracker": "/projects/freelance.png",
};

const categories = ["All", "AI", "Full-Stack", "Automation"];

function hexToRgb(hex: string): string {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}`
    : "255, 255, 255";
}

/* ─── Featured (hero) project card ─── */
function FeaturedCard({
  project, onClick, isInView,
}: { project: Project; onClick: () => void; isInView: boolean }) {
  const reduce = useReducedMotion();
  const imgSrc = projectImages[project.id];

  return (
    <motion.div
      initial={reduce ? {} : { opacity: 0, y: 40 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ delay: 0.15, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      <div
        onClick={onClick}
        className="group cursor-pointer relative rounded-2xl border overflow-hidden transition-all duration-500 hover:shadow-2xl"
        style={{
          background: "var(--surface)",
          borderColor: "var(--border)",
        }}
        role="button"
        tabIndex={0}
      >
        <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr]">
          {/* Image side */}
          <div
            className="relative h-64 sm:h-72 lg:h-auto lg:min-h-[420px] overflow-hidden"
            style={{ borderRight: "1px solid var(--border)" }}
          >
            {imgSrc ? (
              <Image
                src={imgSrc}
                alt={project.title}
                fill
                className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                sizes="(max-width: 1024px) 100vw, 55vw"
              />
            ) : (
              <div
                className="absolute inset-0 flex items-center justify-center"
                style={{ background: "var(--bg-alt)" }}
              >
                <span
                  className="text-6xl font-bold font-display"
                  style={{ color: `rgba(${hexToRgb(project.color)}, 0.1)` }}
                >
                  {project.shortTitle}
                </span>
              </div>
            )}

            {/* Color gradient overlay */}
            <div
              className="absolute inset-0 opacity-30 group-hover:opacity-20 transition-opacity duration-500"
              style={{
                background: `linear-gradient(135deg, rgba(${hexToRgb(project.color)}, 0.4), transparent 60%)`,
              }}
            />

            {/* Featured badge */}
            <div
              className="absolute top-5 left-5 px-3 py-1.5 rounded-lg text-[10px] font-mono font-bold tracking-[0.08em] uppercase"
              style={{
                background: "rgba(0,0,0,0.5)",
                backdropFilter: "blur(12px)",
                color: "#fff",
                border: "1px solid rgba(255,255,255,0.1)",
              }}
            >
              ★ Featured
            </div>
          </div>

          {/* Content side */}
          <div className="p-8 lg:p-10 flex flex-col justify-center">
            {/* Category */}
            <span
              className="inline-flex self-start items-center px-3 py-1 rounded-md text-[10px] font-mono font-bold tracking-[0.08em] uppercase mb-6"
              style={{
                background: `rgba(${hexToRgb(project.color)}, 0.08)`,
                color: project.color,
                border: `1px solid rgba(${hexToRgb(project.color)}, 0.12)`,
              }}
            >
              {project.category}
            </span>

            {/* Title */}
            <h3
              className="text-2xl lg:text-3xl font-bold tracking-tight mb-4 transition-colors duration-300 group-hover:text-accent"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {project.title}
            </h3>

            {/* Problem */}
            <p
              className="text-[15px] leading-[1.7] mb-8"
              style={{ color: "var(--text-secondary)" }}
            >
              {project.problem}
            </p>

            {/* Tech tags */}
            <div className="flex flex-wrap gap-2 mb-8">
              {project.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center px-3 py-1.5 text-[11px] font-mono rounded-lg border"
                  style={{
                    background: "var(--bg-alt)",
                    borderColor: "var(--border)",
                    color: "var(--text-muted)",
                  }}
                >
                  {tag}
                </span>
              ))}
            </div>

            {/* CTA */}
            <div className="flex items-center gap-2 text-sm font-medium text-accent group-hover:gap-3 transition-all duration-300">
              View Case Study
              <FiArrowRight size={15} className="transition-transform duration-300 group-hover:translate-x-1" />
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

/* ─── Standard project card ─── */
function ProjectCard({
  project, onClick, index, isInView,
}: { project: Project; onClick: () => void; index: number; isInView: boolean }) {
  const reduce = useReducedMotion();
  const cardRef = useRef<HTMLDivElement>(null);
  const imgSrc = projectImages[project.id];

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 4;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * -4;
    el.style.transform = `perspective(800px) rotateY(${x}deg) rotateX(${y}deg)`;
  }, []);

  const handleMouseLeave = useCallback(() => {
    if (cardRef.current) cardRef.current.style.transform = "none";
  }, []);

  return (
    <motion.div
      initial={reduce ? {} : { opacity: 0, y: 32 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{
        delay: 0.2 + index * 0.08,
        duration: 0.6,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onClick={onClick}
        className="group cursor-pointer h-full overflow-hidden rounded-2xl border transition-all duration-300 hover:shadow-xl"
        style={{
          background: "var(--surface)",
          borderColor: "var(--border)",
          transformStyle: "preserve-3d",
          transition: "transform 0.15s ease, border-color 0.3s, box-shadow 0.3s",
        }}
        role="button"
        tabIndex={0}
      >
        {/* Image */}
        <div
          className="relative w-full h-48 sm:h-52 overflow-hidden"
          style={{ borderBottom: "1px solid var(--border)" }}
        >
          {imgSrc ? (
            <Image
              src={imgSrc}
              alt={project.title}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              sizes="(max-width: 768px) 100vw, 50vw"
            />
          ) : (
            <div
              className="absolute inset-0 flex items-center justify-center"
              style={{ background: "var(--bg-alt)" }}
            >
              <span
                className="text-4xl font-bold font-display"
                style={{ color: `rgba(${hexToRgb(project.color)}, 0.1)` }}
              >
                {project.shortTitle}
              </span>
            </div>
          )}

          {/* Color accent gradient */}
          <div
            className="absolute inset-0 opacity-0 group-hover:opacity-30 transition-opacity duration-500"
            style={{
              background: `linear-gradient(to top, rgba(${hexToRgb(project.color)}, 0.3), transparent 60%)`,
            }}
          />

          {/* Category badge */}
          <div className="absolute top-4 left-4 flex items-center gap-2">
            <span
              className="px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold tracking-wider uppercase"
              style={{
                background: "rgba(0,0,0,0.55)",
                backdropFilter: "blur(10px)",
                color: "#fff",
                border: "1px solid rgba(255,255,255,0.08)",
              }}
            >
              {project.category}
            </span>
          </div>

          {/* Accent line at top */}
          <div
            className="absolute top-0 left-0 right-0 h-[2px]"
            style={{
              background: `linear-gradient(90deg, ${project.color}, transparent)`,
              opacity: 0.6,
            }}
          />
        </div>

        {/* Content */}
        <div className="p-7 lg:p-8">
          <h3
            className="text-lg font-semibold tracking-tight mb-3 transition-colors duration-300 group-hover:text-accent"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {project.title}
          </h3>
          <p
            className="text-[14px] leading-[1.7] mb-6 line-clamp-2"
            style={{ color: "var(--text-secondary)" }}
          >
            {project.problem}
          </p>

          {/* Tags */}
          <div className="flex flex-wrap gap-1.5 mb-6">
            {project.tags.slice(0, 4).map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center px-2.5 py-1 text-[10px] font-mono rounded-md border"
                style={{
                  background: "var(--bg-alt)",
                  borderColor: "var(--border)",
                  color: "var(--text-muted)",
                }}
              >
                {tag}
              </span>
            ))}
          </div>

          {/* CTA row */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-[13px] font-medium text-accent opacity-0 group-hover:opacity-100 transition-all duration-300">
              Explore
              <FiArrowUpRight size={14} />
            </div>

            {/* Dot accent */}
            <div
              className="w-2 h-2 rounded-full transition-all duration-300 group-hover:scale-150"
              style={{
                background: project.color,
                boxShadow: `0 0 8px rgba(${hexToRgb(project.color)}, 0.4)`,
                opacity: 0.5,
              }}
            />
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function Projects() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const reduce = useReducedMotion();

  const allProjects = projectsData as Project[];
  const filtered = activeCategory === "All"
    ? allProjects
    : allProjects.filter((p) => p.category === activeCategory);

  const featured = filtered.find((p) => p.featured);
  const rest = filtered.filter((p) => p !== featured);

  return (
    <section id="projects">
      <div
        ref={ref}
        className="max-w-content mx-auto px-6 md:px-10 lg:px-12 py-24 md:py-36 lg:py-40"
      >
        {/* Header */}
        <motion.div
          className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-16"
          initial={reduce ? {} : { opacity: 0, y: 32 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <div>
            <span className="block mb-4 text-xs font-mono font-medium tracking-[0.1em] uppercase text-accent">
              Projects
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-display tracking-tight mb-5">
              What I&apos;ve{" "}
              <span
                style={{
                  background:
                    "linear-gradient(135deg, var(--text) 0%, var(--color-accent) 60%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                built
              </span>
            </h2>
            <p
              className="text-[17px] leading-relaxed max-w-xl"
              style={{ color: "var(--text-secondary)" }}
            >
              Every project solves a real problem. Click to explore the full
              story.
            </p>
          </div>

          {/* Filters — aligned right on desktop */}
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className="px-5 py-2.5 rounded-xl text-[12px] font-mono font-medium border transition-all duration-300"
                style={{
                  background:
                    activeCategory === cat
                      ? "rgba(var(--accent-rgb), 0.1)"
                      : "transparent",
                  borderColor:
                    activeCategory === cat
                      ? "rgba(var(--accent-rgb), 0.3)"
                      : "var(--border)",
                  color:
                    activeCategory === cat
                      ? "var(--color-accent)"
                      : "var(--text-secondary)",
                }}
              >
                {cat}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Featured project */}
        <AnimatePresence mode="wait">
          {featured && (
            <div className="mb-10">
              <FeaturedCard
                key={featured.id}
                project={featured}
                isInView={inView}
                onClick={() => setSelectedProject(featured)}
              />
            </div>
          )}
        </AnimatePresence>

        {/* Grid of remaining projects */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          <AnimatePresence>
            {rest.map((project, i) => (
              <ProjectCard
                key={project.id}
                project={project}
                index={i}
                isInView={inView}
                onClick={() => setSelectedProject(project)}
              />
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* ─── Case Study Modal ─── */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6"
            style={{
              background: "rgba(0,0,0,0.75)",
              backdropFilter: "blur(12px)",
            }}
            onClick={() => setSelectedProject(null)}
          >
            <motion.article
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.97, opacity: 0, y: 10 }}
              transition={{ type: "spring", damping: 28, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              className="rounded-2xl max-w-2xl w-full max-h-[88vh] overflow-y-auto relative border"
              style={{
                background: "var(--bg)",
                borderColor: "var(--border)",
                boxShadow: "0 25px 80px rgba(0,0,0,0.5)",
              }}
            >
              {/* Modal image */}
              {projectImages[selectedProject.id] && (
                <div className="relative w-full h-48 sm:h-64">
                  <Image
                    src={projectImages[selectedProject.id]}
                    alt={selectedProject.title}
                    fill
                    className="object-cover rounded-t-2xl"
                  />
                  {/* Gradient overlay */}
                  <div
                    className="absolute inset-0 rounded-t-2xl"
                    style={{
                      background: `linear-gradient(to top, var(--bg), transparent 60%)`,
                    }}
                  />
                </div>
              )}

              <div className="p-8 md:p-10">
                {/* Close */}
                <button
                  onClick={() => setSelectedProject(null)}
                  className="absolute top-4 right-4 w-10 h-10 rounded-xl flex items-center justify-center z-20 transition-colors duration-200"
                  style={{
                    background: "rgba(0,0,0,0.5)",
                    backdropFilter: "blur(12px)",
                    color: "#fff",
                    border: "1px solid rgba(255,255,255,0.1)",
                  }}
                >
                  <FiX size={18} />
                </button>

                {/* Category */}
                <span
                  className="inline-flex items-center px-3 py-1 rounded-md text-[10px] font-mono font-bold tracking-[0.08em] uppercase mb-5"
                  style={{
                    background: `rgba(${hexToRgb(selectedProject.color)}, 0.08)`,
                    color: selectedProject.color,
                    border: `1px solid rgba(${hexToRgb(selectedProject.color)}, 0.12)`,
                  }}
                >
                  {selectedProject.category}
                </span>

                <h3
                  className="text-2xl sm:text-3xl font-bold tracking-tight mb-10"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {selectedProject.title}
                </h3>

                {/* Problem / Solution / Impact */}
                {[
                  { label: "Problem", content: selectedProject.problem },
                  { label: "Solution", content: selectedProject.solution },
                  { label: "Impact", content: selectedProject.impact },
                ].map(({ label, content }) => (
                  <div key={label} className="mb-8">
                    <h4
                      className="text-[11px] font-mono font-bold tracking-[0.1em] uppercase mb-3"
                      style={{ color: selectedProject.color }}
                    >
                      {label}
                    </h4>
                    <p
                      className="text-[15px] leading-[1.7]"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      {content}
                    </p>
                  </div>
                ))}

                {/* Tech stack */}
                <div className="mb-10">
                  <h4
                    className="text-[11px] font-mono font-bold tracking-[0.1em] uppercase mb-4"
                    style={{ color: selectedProject.color }}
                  >
                    Tech Stack
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedProject.techStack.map((t) => (
                      <span
                        key={t}
                        className="inline-flex px-3.5 py-1.5 text-[11px] font-mono rounded-lg border"
                        style={{
                          borderColor: `rgba(${hexToRgb(selectedProject.color)}, 0.15)`,
                          background: `rgba(${hexToRgb(selectedProject.color)}, 0.04)`,
                          color: selectedProject.color,
                        }}
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Links */}
                <div className="flex gap-3">
                  {selectedProject.liveUrl && (
                    <a
                      href={selectedProject.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium rounded-xl text-white transition-all duration-300 hover:shadow-lg"
                      style={{
                        background: selectedProject.color,
                        boxShadow: `0 4px 16px rgba(${hexToRgb(selectedProject.color)}, 0.25)`,
                      }}
                    >
                      <FiExternalLink size={15} /> Live Demo
                    </a>
                  )}
                  {selectedProject.githubUrl && (
                    <a
                      href={selectedProject.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium rounded-xl border transition-all duration-300 hover:-translate-y-0.5"
                      style={{
                        borderColor: "var(--border-hover)",
                        color: "var(--text)",
                      }}
                    >
                      <FiGithub size={15} /> Source Code
                    </a>
                  )}
                </div>
              </div>
            </motion.article>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
