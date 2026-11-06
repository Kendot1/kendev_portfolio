"use client";

import { useEffect, useRef, type ReactNode } from "react";
import styles from "@/styles/experience-timeline.module.css";

export default function ExperienceTimeline({ children }: { children: ReactNode }) {
  const timelineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timeline = timelineRef.current;
    if (!timeline) return;

    if (!("IntersectionObserver" in window)) {
      timeline.dataset.visible = "true";
      return;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        timeline.dataset.visible = "true";
        observer.disconnect();
      }
    }, { threshold: 0.15 });

    observer.observe(timeline);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={timelineRef} className={styles.timeline}>
      <span className={styles.rail} aria-hidden="true"><span className={styles.sweep} /></span>
      {children}
    </div>
  );
}
