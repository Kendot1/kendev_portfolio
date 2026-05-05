"use client";

import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { FiCode, FiCpu, FiTrendingUp, FiArrowUpRight } from "react-icons/fi";

const highlights = [
  {
    icon: FiCode,
    title: "Frontend Engineering",
    desc: "React, Next.js, TypeScript — production-grade interfaces with pixel-perfect attention to detail and buttery-smooth interactions.",
    accent: "#61DAFB",
    gradient: "linear-gradient(135deg, rgba(97, 218, 251, 0.08), rgba(97, 218, 251, 0.02))",
  },
  {
    icon: FiCpu,
    title: "AI & Automation",
    desc: "ML ensembles, LLM pipelines, and workflow automation that eliminate hours of manual work and scale without human oversight.",
    accent: "#10A37F",
    gradient: "linear-gradient(135deg, rgba(16, 163, 127, 0.08), rgba(16, 163, 127, 0.02))",
  },
  {
    icon: FiTrendingUp,
    title: "Full-Stack Systems",
    desc: "End-to-end applications from database design to deployment — shipped, running in production, and solving real business problems.",
    accent: "#F5A623",
    gradient: "linear-gradient(135deg, rgba(245, 166, 35, 0.08), rgba(245, 166, 35, 0.02))",
  },
];

function hexToRgb(hex: string): string {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}`
    : "255, 255, 255";
}

export default function About() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const reduce = useReducedMotion();

  return (
    <section id="about" style={{ background: "var(--bg-alt)" }}>
      <div
        ref={ref}
        className="max-w-content mx-auto px-6 md:px-10 lg:px-12 py-24 md:py-36 lg:py-40"
      >
        {/* ── Layout: Text left + Cards right ── */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.2fr] gap-16 lg:gap-20 items-start">
          {/* Left: Header + Bio */}
          <motion.div
            className="lg:sticky lg:top-32"
            initial={reduce ? {} : { opacity: 0, y: 32 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="block mb-4 text-xs font-mono font-medium tracking-[0.1em] uppercase text-accent">
              About
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-display tracking-tight mb-6">
              Building systems that{" "}
              <span
                style={{
                  background:
                    "linear-gradient(135deg, var(--text) 0%, var(--color-accent) 60%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                solve real problems
              </span>
            </h2>
            <p
              className="text-[17px] leading-[1.8] mb-8"
              style={{ color: "var(--text-secondary)" }}
            >
              I&apos;m a software engineer focused on turning complex business
              challenges into automated, scalable solutions — always with
              production quality in mind.
            </p>
            <p
              className="text-[15px] leading-[1.8] mb-10"
              style={{ color: "var(--text-muted)" }}
            >
              From training ML models that predict commodity prices to building
              AI email triage systems processing 200+ messages daily — I care
              about shipping software that makes a measurable difference.
            </p>

            {/* Decorative divider */}
            <div className="flex items-center gap-4">
              <div
                className="flex-1 h-px"
                style={{ background: "var(--border)" }}
              />
              <span
                className="text-[10px] font-mono uppercase tracking-[0.15em]"
                style={{ color: "var(--text-muted)" }}
              >
                What I do
              </span>
              <div
                className="flex-1 h-px"
                style={{ background: "var(--border)" }}
              />
            </div>
          </motion.div>

          {/* Right: Specialty cards */}
          <div className="space-y-5">
            {highlights.map((item, i) => (
              <motion.div
                key={item.title}
                className="group relative rounded-2xl p-8 lg:p-9 border overflow-hidden transition-all duration-400 hover:-translate-y-0.5"
                style={{
                  background: item.gradient,
                  borderColor: "var(--border)",
                }}
                initial={reduce ? {} : { opacity: 0, x: 40 }}
                animate={inView ? { opacity: 1, x: 0 } : {}}
                transition={{
                  delay: 0.2 + i * 0.12,
                  duration: 0.6,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                {/* Hover accent glow */}
                <div
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                  style={{
                    background: `radial-gradient(400px circle at 100% 0%, rgba(${hexToRgb(item.accent)}, 0.06), transparent 60%)`,
                  }}
                />

                {/* Left accent bar */}
                <div
                  className="absolute left-0 top-6 bottom-6 w-[3px] rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-400"
                  style={{ background: item.accent }}
                />

                <div className="relative flex items-start gap-6">
                  {/* Icon */}
                  <div
                    className="w-14 h-14 rounded-xl flex items-center justify-center shrink-0 transition-all duration-300 group-hover:scale-105"
                    style={{
                      background: `rgba(${hexToRgb(item.accent)}, 0.08)`,
                      border: `1px solid rgba(${hexToRgb(item.accent)}, 0.12)`,
                    }}
                  >
                    <item.icon
                      size={24}
                      className="transition-colors duration-300"
                      style={{ color: item.accent }}
                    />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-3">
                      <h3
                        className="text-lg font-semibold tracking-tight"
                        style={{ fontFamily: "var(--font-display)" }}
                      >
                        {item.title}
                      </h3>
                      <FiArrowUpRight
                        size={16}
                        className="opacity-0 group-hover:opacity-100 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        style={{ color: item.accent }}
                      />
                    </div>
                    <p
                      className="text-[14px] leading-[1.7]"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      {item.desc}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
