"use client";

import { useEffect, useRef, useState } from "react";
import { FiChevronDown } from "react-icons/fi";

export default function CaseContents({ sections }: { sections: { id: string; title: string }[] }) {
  const [active, setActive] = useState(sections[0]?.id);
  const disclosure = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const observer = new IntersectionObserver(entries => { for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id); }, { rootMargin: "-15% 0px -65% 0px" });
    sections.forEach(section => { const target = document.getElementById(section.id); if (target) observer.observe(target); });
    return () => observer.disconnect();
  }, [sections]);
  const chapterLinks = <ol>{sections.map((section, index) => <li key={section.id}><a href={"#" + section.id} aria-current={active === section.id ? "location" : undefined} onClick={() => { if (disclosure.current) disclosure.current.open = false; }}><span>{String(index + 1).padStart(2, "0")}</span>{section.title}</a></li>)}</ol>;
  return <><nav className="case-toc" aria-label="Case study chapters"><p>Inside this project</p>{chapterLinks}</nav><details className="case-mobile-toc" ref={disclosure}><summary>Explore the case study <FiChevronDown aria-hidden="true" /></summary><nav aria-label="Case study chapters">{chapterLinks}</nav></details></>;
}
