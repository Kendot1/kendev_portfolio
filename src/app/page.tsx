"use client";

import { Suspense, lazy } from "react";
import Hero from "@/components/Hero";

const About = lazy(() => import("@/components/About"));
const Projects = lazy(() => import("@/components/Projects"));
const Skills = lazy(() => import("@/components/Skills"));
const Experience = lazy(() => import("@/components/Experience"));
const Contact = lazy(() => import("@/components/Contact"));

function SectionSkeleton() {
  return (
    <div className="max-w-content mx-auto px-6 md:px-10 lg:px-12 py-24 md:py-36 lg:py-40">
      <div className="h-6 w-24 rounded mb-4 animate-pulse" style={{ background: "var(--surface)" }} />
      <div className="h-12 w-2/3 rounded mb-5 animate-pulse" style={{ background: "var(--surface)" }} />
      <div className="h-4 w-1/2 rounded mb-16 animate-pulse" style={{ background: "var(--surface)" }} />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="h-72 rounded-xl animate-pulse" style={{ background: "var(--surface)" }} />
        <div className="h-72 rounded-xl animate-pulse" style={{ background: "var(--surface)" }} />
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <>
      <Hero />
      <Suspense fallback={<SectionSkeleton />}><About /></Suspense>
      <Suspense fallback={<SectionSkeleton />}><Projects /></Suspense>
      <Suspense fallback={<SectionSkeleton />}><Skills /></Suspense>
      <Suspense fallback={<SectionSkeleton />}><Experience /></Suspense>
      <Suspense fallback={<SectionSkeleton />}><Contact /></Suspense>
    </>
  );
}
