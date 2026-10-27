"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import experienceData from "@/data/experience.json";

export default function Experience() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "-90px" });

  return (
    <section id="experience" ref={ref} className="experience-section">
      <div className="page-shell section-shell">
        <div className="experience-grid">
          <motion.div className="experience-sticky" initial={{ opacity: 0, y: 24 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.7 }}>
            <span className="eyebrow">04 — What I&apos;ve built</span>
            <h2 className="section-title">Systems behind the screens.</h2>
            <p className="section-lede">A running record of projects, pipelines, and product decisions — framed around what shipped and what it had to solve.</p>
          </motion.div>

          <div className="experience-rail">
            {experienceData.map((entry, index) => (
              <motion.article key={entry.id} className="experience-item" initial={{ opacity: 0, y: 18 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ delay: 0.12 + index * 0.08, duration: 0.55 }}>
                <div className="experience-period">{entry.period}</div>
                <div>
                  <h3 className="experience-title">{entry.title}</h3>
                  <p className="experience-type">{entry.type}</p>
                  <p className="experience-description">{entry.description}</p>
                  <ul className="experience-highlights">
                    {entry.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}
                  </ul>
                  <div className="experience-tech">{entry.tech.map((tech) => <span key={tech}>{tech}</span>)}</div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
