"use client";

import { useRef, useState } from "react";
import { motion, useInView, useReducedMotion, AnimatePresence } from "framer-motion";
import {
  SiReact, SiNextdotjs, SiTypescript, SiTailwindcss, SiJavascript,
  SiFramer, SiPython, SiSupabase, SiPostgresql, SiNodedotjs,
  SiPytorch, SiGit, SiDocker, SiFigma, SiThreedotjs,
} from "react-icons/si";
import { TbBrandOpenai } from "react-icons/tb";
import { IconType } from "react-icons";

interface Skill { name: string; Icon: IconType; color: string; }

const skillGroups: { name: string; label: string; accent: string; skills: Skill[] }[] = [
  {
    name: "Frontend",
    label: "01",
    accent: "#61DAFB",
    skills: [
      { name: "React", Icon: SiReact, color: "#61DAFB" },
      { name: "Next.js", Icon: SiNextdotjs, color: "#ffffff" },
      { name: "TypeScript", Icon: SiTypescript, color: "#3178C6" },
      { name: "JavaScript", Icon: SiJavascript, color: "#F7DF1E" },
      { name: "Tailwind CSS", Icon: SiTailwindcss, color: "#06B6D4" },
      { name: "Framer Motion", Icon: SiFramer, color: "#0055FF" },
      { name: "Three.js", Icon: SiThreedotjs, color: "#ffffff" },
    ],
  },
  {
    name: "Backend & Data",
    label: "02",
    accent: "#3FCF8E",
    skills: [
      { name: "Python", Icon: SiPython, color: "#3776AB" },
      { name: "Node.js", Icon: SiNodedotjs, color: "#339933" },
      { name: "Supabase", Icon: SiSupabase, color: "#3FCF8E" },
      { name: "PostgreSQL", Icon: SiPostgresql, color: "#4169E1" },
    ],
  },
  {
    name: "AI / ML",
    label: "03",
    accent: "#10A37F",
    skills: [
      { name: "OpenAI API", Icon: TbBrandOpenai, color: "#10A37F" },
      { name: "PyTorch", Icon: SiPytorch, color: "#EE4C2C" },
    ],
  },
  {
    name: "DevOps & Design",
    label: "04",
    accent: "#2496ED",
    skills: [
      { name: "Git", Icon: SiGit, color: "#F05032" },
      { name: "Docker", Icon: SiDocker, color: "#2496ED" },
      { name: "Figma", Icon: SiFigma, color: "#F24E1E" },
    ],
  },
];

function hexToRgb(hex: string): string {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}`
    : "255, 255, 255";
}

/* ─── Individual skill icon card ─── */
function SkillIcon({ skill, delay }: { skill: Skill; delay: number }) {
  const [hovered, setHovered] = useState(false);
  const reduce = useReducedMotion();

  return (
    <motion.div
      className="group relative flex flex-col items-center gap-3 p-5 rounded-xl border cursor-default transition-all duration-300"
      style={{
        background: hovered
          ? `rgba(${hexToRgb(skill.color)}, 0.06)`
          : "var(--bg)",
        borderColor: hovered
          ? `rgba(${hexToRgb(skill.color)}, 0.2)`
          : "var(--border)",
      }}
      initial={reduce ? {} : { opacity: 0, y: 16, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Glow */}
      <div
        className="absolute inset-0 rounded-xl pointer-events-none transition-opacity duration-400"
        style={{
          opacity: hovered ? 1 : 0,
          background: `radial-gradient(80px circle at 50% 30%, rgba(${hexToRgb(skill.color)}, 0.1), transparent 70%)`,
        }}
      />

      {/* Icon */}
      <div
        className="relative w-11 h-11 rounded-lg flex items-center justify-center transition-all duration-300"
        style={{
          background: hovered
            ? `rgba(${hexToRgb(skill.color)}, 0.12)`
            : "var(--surface)",
          border: `1px solid ${hovered ? `rgba(${hexToRgb(skill.color)}, 0.2)` : "var(--border)"}`,
          boxShadow: hovered ? `0 4px 16px rgba(${hexToRgb(skill.color)}, 0.15)` : "none",
          transform: hovered ? "translateY(-2px)" : "none",
        }}
      >
        <skill.Icon
          size={22}
          className="transition-colors duration-300"
          style={{ color: hovered ? skill.color : "var(--text-muted)" }}
        />
      </div>

      {/* Name */}
      <span
        className="relative text-[11px] font-mono font-medium whitespace-nowrap transition-colors duration-300"
        style={{ color: hovered ? "var(--text)" : "var(--text-muted)" }}
      >
        {skill.name}
      </span>
    </motion.div>
  );
}

export default function Skills() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const reduce = useReducedMotion();
  const [activeGroup, setActiveGroup] = useState<number | null>(null);

  const filteredGroups = activeGroup === null
    ? skillGroups
    : skillGroups.filter((_, i) => i === activeGroup);

  return (
    <section id="skills" style={{ background: "var(--bg-alt)" }}>
      <div
        ref={ref}
        className="max-w-content mx-auto px-6 md:px-10 lg:px-12 py-24 md:py-36 lg:py-40"
      >
        {/* Header */}
        <motion.div
          className="mb-16"
          initial={reduce ? {} : { opacity: 0, y: 32 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="block mb-4 text-xs font-mono font-medium tracking-[0.1em] uppercase text-accent">
            Tech Stack
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-display tracking-tight mb-5">
            Tools I{" "}
            <span
              style={{
                background:
                  "linear-gradient(135deg, var(--text) 0%, var(--color-accent) 60%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              work with
            </span>
          </h2>
          <p
            className="text-[17px] leading-relaxed max-w-xl"
            style={{ color: "var(--text-secondary)" }}
          >
            Production-tested technologies across the full stack — from UI
            frameworks to ML pipelines.
          </p>
        </motion.div>

        {/* Category filter tabs */}
        <motion.div
          className="flex flex-wrap gap-2 mb-14"
          initial={reduce ? {} : { opacity: 0, y: 16 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.1, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          <button
            onClick={() => setActiveGroup(null)}
            className="px-5 py-2.5 rounded-xl text-[12px] font-mono font-medium tracking-wide transition-all duration-300 border"
            style={{
              background: activeGroup === null ? "var(--color-accent)" : "transparent",
              borderColor: activeGroup === null ? "var(--color-accent)" : "var(--border)",
              color: activeGroup === null ? "#fff" : "var(--text-secondary)",
            }}
          >
            All
          </button>
          {skillGroups.map((group, i) => (
            <button
              key={group.name}
              onClick={() => setActiveGroup(activeGroup === i ? null : i)}
              className="px-5 py-2.5 rounded-xl text-[12px] font-mono font-medium tracking-wide transition-all duration-300 border"
              style={{
                background: activeGroup === i
                  ? `rgba(${hexToRgb(group.accent)}, 0.12)`
                  : "transparent",
                borderColor: activeGroup === i
                  ? `rgba(${hexToRgb(group.accent)}, 0.3)`
                  : "var(--border)",
                color: activeGroup === i ? group.accent : "var(--text-secondary)",
              }}
            >
              {group.name}
            </button>
          ))}
        </motion.div>

        {/* Skill groups */}
        <div className="space-y-10">
          <AnimatePresence mode="wait">
            {filteredGroups.map((group, gi) => (
              <motion.div
                key={group.name}
                className="relative"
                initial={reduce ? {} : { opacity: 0, y: 20 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                exit={{ opacity: 0, y: -12 }}
                transition={{
                  delay: 0.12 + gi * 0.06,
                  duration: 0.5,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                {/* Category heading bar */}
                <div className="flex items-center gap-4 mb-6">
                  <span
                    className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-[10px] font-mono font-bold"
                    style={{
                      background: `rgba(${hexToRgb(group.accent)}, 0.08)`,
                      color: group.accent,
                      border: `1px solid rgba(${hexToRgb(group.accent)}, 0.15)`,
                    }}
                  >
                    {group.label}
                  </span>
                  <h3
                    className="text-sm font-semibold tracking-tight"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {group.name}
                  </h3>
                  <div
                    className="flex-1 h-px"
                    style={{
                      background: `linear-gradient(90deg, rgba(${hexToRgb(group.accent)}, 0.15), transparent)`,
                    }}
                  />
                  <span
                    className="text-[10px] font-mono"
                    style={{ color: "var(--text-muted)" }}
                  >
                    {group.skills.length} tools
                  </span>
                </div>

                {/* Skills icon grid */}
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7 gap-3">
                  {group.skills.map((skill, si) => (
                    <SkillIcon
                      key={skill.name}
                      skill={skill}
                      delay={inView ? 0.18 + gi * 0.06 + si * 0.03 : 0}
                    />
                  ))}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
