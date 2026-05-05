"use client";

import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import experienceData from "@/data/experience.json";

/* ────── Timeline Node ────── */
function TimelineNode({ index, total }: { index: number; total: number }) {
  const isFirst = index === 0;
  const isLast = index === total - 1;

  return (
    <div className="timeline-spine">
      {/* Top connector line */}
      {!isFirst && (
        <div
          className="absolute top-0 left-1/2 -translate-x-1/2 w-px"
          style={{
            height: "calc(50% - 20px)",
            background: "linear-gradient(to bottom, rgba(var(--accent-rgb), 0.3), rgba(var(--accent-rgb), 0.6))",
          }}
        />
      )}

      {/* Center node */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10">
        {/* Outer ring */}
        <div
          className="w-12 h-12 rounded-full flex items-center justify-center"
          style={{
            background: isFirst
              ? "linear-gradient(135deg, var(--color-accent), rgba(var(--accent-rgb), 0.6))"
              : "var(--surface)",
            border: `2px solid ${isFirst ? "var(--color-accent)" : "rgba(var(--accent-rgb), 0.3)"}`,
            boxShadow: isFirst ? "0 0 20px rgba(var(--accent-rgb), 0.3)" : "none",
          }}
        >
          {/* Inner dot / index */}
          <span
            className="text-[11px] font-mono font-bold"
            style={{
              color: isFirst ? "#fff" : "var(--color-accent)",
            }}
          >
            {String(index + 1).padStart(2, "0")}
          </span>
        </div>
      </div>

      {/* Bottom connector line */}
      {!isLast && (
        <div
          className="absolute bottom-0 left-1/2 -translate-x-1/2 w-px"
          style={{
            height: "calc(50% - 20px)",
            background: "linear-gradient(to bottom, rgba(var(--accent-rgb), 0.6), rgba(var(--accent-rgb), 0.3))",
          }}
        />
      )}
    </div>
  );
}

/* ────── Experience Card ────── */
function ExperienceCard({
  exp,
  index,
  inView,
  reduce,
}: {
  exp: (typeof experienceData)[0];
  index: number;
  inView: boolean;
  reduce: boolean | null;
}) {
  const isLeft = index % 2 === 0;

  return (
    <motion.div
      className="relative"
      initial={reduce ? {} : { opacity: 0, x: isLeft ? -40 : 40 }}
      animate={inView ? { opacity: 1, x: 0 } : {}}
      transition={{
        delay: 0.2 + index * 0.15,
        duration: 0.7,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      {/* Mobile layout — simple stacked cards with left rail */}
      <div className="md:hidden pl-14 relative">
        {/* Mobile node */}
        <div className="absolute left-0 top-8 z-10">
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center"
            style={{
              background: index === 0
                ? "linear-gradient(135deg, var(--color-accent), rgba(var(--accent-rgb), 0.6))"
                : "var(--surface)",
              border: `2px solid ${index === 0 ? "var(--color-accent)" : "rgba(var(--accent-rgb), 0.3)"}`,
              boxShadow: index === 0 ? "0 0 16px rgba(var(--accent-rgb), 0.3)" : "none",
            }}
          >
            <span
              className="text-[10px] font-mono font-bold"
              style={{ color: index === 0 ? "#fff" : "var(--color-accent)" }}
            >
              {String(index + 1).padStart(2, "0")}
            </span>
          </div>
        </div>
        <CardContent exp={exp} align="left" />
      </div>

      {/* Desktop layout — alternating timeline */}
      <div className="hidden md:grid grid-cols-[1fr_80px_1fr] items-center">
        {/* Left column */}
        <div>
          {isLeft ? (
            <CardContent exp={exp} align="right" />
          ) : (
            <div className="flex justify-end pr-6">
              <DateBadge period={exp.period} align="right" />
            </div>
          )}
        </div>

        {/* Center spine */}
        <div className="flex relative justify-center" style={{ minHeight: 280 }}>
          <TimelineNode index={index} total={experienceData.length} />
        </div>

        {/* Right column */}
        <div>
          {!isLeft ? (
            <CardContent exp={exp} align="left" />
          ) : (
            <div className="flex justify-start pl-6">
              <DateBadge period={exp.period} align="left" />
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

/* ────── Date Badge ────── */
function DateBadge({ period, align }: { period: string; align: "left" | "right" }) {
  return (
    <div
      className={`inline-flex items-center gap-2 ${align === "right" ? "flex-row-reverse" : ""}`}
    >
      <div
        className="w-8 h-px"
        style={{ background: "rgba(var(--accent-rgb), 0.3)" }}
      />
      <span
        className="text-[11px] font-mono font-medium tracking-[0.1em] uppercase whitespace-nowrap"
        style={{ color: "var(--text-muted)" }}
      >
        {period}
      </span>
    </div>
  );
}

/* ────── Card Content ────── */
function CardContent({
  exp,
  align,
}: {
  exp: (typeof experienceData)[0];
  align: "left" | "right";
}) {
  return (
    <article
      className={`group relative rounded-2xl p-7 lg:p-9 border overflow-hidden transition-all duration-400 hover:-translate-y-1 ${
        align === "right" ? "md:mr-6" : "md:ml-6"
      }`}
      style={{
        background: "var(--surface)",
        borderColor: "var(--border)",
      }}
    >
      {/* Accent top bar */}
      <div
        className="absolute top-0 left-0 right-0 h-[2px]"
        style={{
          background: "linear-gradient(90deg, var(--color-accent), rgba(var(--accent-rgb), 0.2))",
        }}
      />

      {/* Hover glow */}
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
        style={{
          background: "radial-gradient(300px circle at 50% 0%, rgba(var(--accent-rgb), 0.04), transparent 70%)",
        }}
      />

      {/* Type tag + Date (mobile) */}
      <div className="flex items-center gap-3 mb-5">
        <span
          className="inline-flex items-center px-3 py-1 rounded-md text-[10px] font-mono font-bold tracking-[0.08em] uppercase"
          style={{
            background: "rgba(var(--accent-rgb), 0.08)",
            color: "var(--color-accent)",
            border: "1px solid rgba(var(--accent-rgb), 0.12)",
          }}
        >
          {exp.type}
        </span>
        <span className="md:hidden text-[11px] font-mono" style={{ color: "var(--text-muted)" }}>
          {exp.period}
        </span>
      </div>

      {/* Title */}
      <h3
        className="text-lg lg:text-xl font-semibold tracking-tight mb-3 transition-colors duration-300 group-hover:text-accent"
        style={{ fontFamily: "var(--font-display)" }}
      >
        {exp.title}
      </h3>

      {/* Description */}
      <p
        className="text-[14px] leading-relaxed mb-5"
        style={{ color: "var(--text-secondary)" }}
      >
        {exp.description}
      </p>

      {/* Highlights */}
      <ul className="space-y-2.5 mb-6">
        {exp.highlights.map((h, hi) => (
          <li
            key={hi}
            className="flex items-start gap-3 text-[13px] leading-relaxed"
            style={{ color: "var(--text-secondary)" }}
          >
            <span
              className="mt-1.5 w-1 h-1 rounded-full shrink-0"
              style={{ background: "var(--color-accent)" }}
            />
            {h}
          </li>
        ))}
      </ul>

      {/* Tech tags */}
      <div className="flex flex-wrap gap-2">
        {exp.tech.map((t) => (
          <span
            key={t}
            className="inline-flex items-center px-3 py-1.5 text-[11px] font-mono rounded-md border transition-colors duration-200"
            style={{
              background: "var(--bg)",
              borderColor: "var(--border)",
              color: "var(--text-muted)",
            }}
          >
            {t}
          </span>
        ))}
      </div>
    </article>
  );
}

/* ────── Main Component ────── */
export default function Experience() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const reduce = useReducedMotion();

  return (
    <section id="experience">
      <div
        ref={ref}
        className="max-w-content mx-auto px-6 md:px-10 lg:px-12 py-24 md:py-36 lg:py-40"
      >
        {/* Header */}
        <motion.div
          className="mb-20 text-center"
          initial={reduce ? {} : { opacity: 0, y: 32 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="block mb-4 text-xs font-mono font-medium tracking-[0.1em] uppercase text-accent">
            Experience
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-display tracking-tight mb-5">
            What I&apos;ve{" "}
            <span
              style={{
                background: "linear-gradient(135deg, var(--text) 0%, var(--color-accent) 60%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              shipped
            </span>
          </h2>
          <p
            className="text-[17px] leading-relaxed max-w-xl mx-auto"
            style={{ color: "var(--text-secondary)" }}
          >
            Systems built. Problems solved. Impact delivered.
          </p>
        </motion.div>

        {/* Timeline */}
        <div className="relative">
          {/* Continuous center line — desktop only */}
          <div
            className="hidden md:block absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-px"
            style={{
              background: "linear-gradient(to bottom, transparent, rgba(var(--accent-rgb), 0.2) 10%, rgba(var(--accent-rgb), 0.2) 90%, transparent)",
            }}
          />

          {/* Mobile left line */}
          <div
            className="md:hidden absolute left-6 top-0 bottom-0 w-px"
            style={{
              background: "linear-gradient(to bottom, transparent, rgba(var(--accent-rgb), 0.2) 10%, rgba(var(--accent-rgb), 0.2) 90%, transparent)",
            }}
          />

          <div className="space-y-6 md:space-y-0">
            {experienceData.map((exp, i) => (
              <ExperienceCard
                key={exp.id}
                exp={exp}
                index={i}
                inView={inView}
                reduce={reduce}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
