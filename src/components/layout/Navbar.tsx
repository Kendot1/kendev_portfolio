"use client";

import "@/styles/terminal.css";
import Link from "next/link";
import MusicPlayer from "@/components/utilities/MusicPlayer";
import PortfolioTerminal from "@/components/utilities/PortfolioTerminal";
import { useEffect, useRef, useState } from "react";
import { FiDownload, FiMail, FiArrowUpRight, FiFolder, FiBriefcase, FiLayers, FiBookOpen, FiAward, FiMenu, FiX } from "react-icons/fi";
import { portfolioContacts } from "@/data/portfolio";

const links = [
  { id: "work", label: "Projects", Icon: FiFolder },
  { id: "experience", label: "Experience", Icon: FiBriefcase },
  { id: "stack", label: "Stack", Icon: FiLayers },
  { id: "education", label: "Education", Icon: FiBookOpen },
  { id: "certifications", label: "Certifications", Icon: FiAward },
];
const contacts = [
  { label: "Email", href: portfolioContacts.email ? `mailto:${portfolioContacts.email}` : null, Icon: FiMail },
];

export default function Navbar({ name }: { name: string }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const sections = links.map(link => document.getElementById(link.id)).filter((section): section is HTMLElement => Boolean(section));
      // Follow the reading area, even when the page cannot scroll any further.
      // Reaching the footer does not mean the final section is being read.
      const readingLine = Math.max(150, innerHeight * 0.3);
      setActive(sections.filter(section => section.getBoundingClientRect().top <= readingLine).at(-1)?.id ?? "");
    };
    const scroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", scroll);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("scroll", scroll); window.removeEventListener("resize", scroll); };
  }, []);
  return <header className="site-header" onKeyDown={event => {
    if (event.key === "Escape" && open) { setOpen(false); button.current?.focus(); }
  }}>
    <div className="rail-top">
      <Link className="wordmark" href="/#home" onClick={() => setOpen(false)}><span className="wordmark-mark" aria-hidden="true">kb<span>.</span></span><span>{name}</span></Link>
      <button ref={button} type="button" className="menu-toggle" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen(!open)}>{open ? <FiX aria-hidden="true" /> : <FiMenu aria-hidden="true" />}</button>
    </div>
    <nav className="primary-nav" aria-label="Primary navigation">{links.map(link => <a key={link.id} href={`/#${link.id}`} aria-current={active === link.id ? "location" : undefined}><link.Icon className="nav-icon" aria-hidden="true" />{link.label}<span className="active-mark" aria-hidden="true">↗</span></a>)}</nav>
    <div id="mobile-menu" className="navigation-panel" data-menu-open={open}>
    <nav id="mobile-navigation" className="mobile-nav" aria-label="Mobile navigation" hidden={!open}>{links.map(link => <a key={link.id} href={`/#${link.id}`} aria-current={active === link.id ? "location" : undefined} onClick={() => setOpen(false)}><link.Icon className="nav-icon" aria-hidden="true" />{link.label}</a>)}</nav>
    <div className="navigation-utilities" data-menu-open={open} aria-label="Portfolio utilities">
      <a href="/resume.pdf" download="Kenneth-Bitun-Resume.pdf" title="Temporary PDF — resume being updated"><FiDownload aria-hidden="true" /><span>Resume</span></a>
      <PortfolioTerminal />
      <MusicPlayer />
    </div>
    <div id="contact" className="contact-dock" aria-label="Contact destinations">
      <p className="dock-label">Find me online</p>
      <div className="dock-links">{contacts.map(({ label, href, Icon }) => href ? <a key={label} href={href} target={href.startsWith("mailto:") ? undefined : "_blank"} rel="noopener noreferrer"><Icon aria-hidden="true" /><span>{label}</span><FiArrowUpRight className="dock-arrow" aria-hidden="true" /></a> : <span className="contact-unavailable" key={label} title={`${label} address not yet supplied`}><Icon aria-hidden="true" /><span>{label}<small>Not supplied</small></span></span>)}</div>
    </div>
    </div>
  </header>;
}

