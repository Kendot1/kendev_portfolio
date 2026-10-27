"use client";

import { useRef, type ReactNode } from "react";
import { m, useInView, useReducedMotion } from "framer-motion";

export default function Reveal({ children, className }: { children: ReactNode; className?: string }) {
  const reference = useRef<HTMLDivElement>(null);
  const inView = useInView(reference, { once: true, amount: 0.08 });
  const reduceMotion = useReducedMotion();
  return <m.div ref={reference} className={className} initial={false} animate={inView && !reduceMotion ? { opacity: [0.65, 1], y: [12, 0] } : { opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : 0.5, ease: [0.22, 1, 0.36, 1] }}>{children}</m.div>;
}
