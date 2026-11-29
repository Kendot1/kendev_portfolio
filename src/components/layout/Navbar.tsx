"use client";

import Link from "next/link";
import MusicPlayer from "@/components/utilities/MusicPlayer";
import PortfolioTerminal from "@/components/utilities/PortfolioTerminal";
import ThemeToggle from "@/components/utilities/ThemeToggle";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import VisitorControls from "@/components/utilities/VisitorControls";
import LivePresencePoke from "@/components/utilities/LivePresencePoke";
import { FiDownload, FiMail, FiArrowUpRight, FiFolder, FiBriefcase, FiLayers, FiBookOpen, FiAward, FiMenu, FiX } from "react-icons/fi";
import { portfolioContacts } from "@/data/portfolio";

const links = [
  { id: "work", label: "Projects", Icon: FiFolder },
  { id: "experience", label: "Experience", Icon: FiBriefcase },
  { id: "stack", label: "Stack", Icon: FiLayers },
  { id: "education", label: "Education", Icon: FiBookOpen },
  { id: "certifications", label: "Certifications", Icon: FiAward },
  { id: "connect", label: "Connect", Icon: FiMail },
];
const contacts = [
  { label: "Email", href: portfolioContacts.email ? `mailto:${portfolioContacts.email}` : null, Icon: FiMail },
];

export default function Navbar({ name }: { name: string }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");
  const button = useRef<HTMLButtonElement>(null);
  const navigationTarget = useRef("");

  function selectSection(event: MouseEvent<HTMLAnchorElement>, id: string) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    // Preserve explicit selection when a bottom anchor cannot reach the reading line.
    navigationTarget.current = id;
    setActive(id);
    setOpen(false);
  }

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      if (navigationTarget.current) { setActive(navigationTarget.current); return; }
      const sections = links.map(link => document.getElementById(link.id)).filter((section): section is HTMLElement => Boolean(section));
      // Keep the reading line near the top so compact sections aren't skipped
      // on tall displays. Reaching the footer must not force the final item.
      const readingLine = Math.min(240, Math.max(150, innerHeight * 0.3));
      setActive(sections.filter(section => section.getBoundingClientRect().top <= readingLine).at(-1)?.id ?? "");
    };
    const scroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    const followScroll = () => { navigationTarget.current = ""; scroll(); };
    const pointerScroll = (event: PointerEvent) => {
      if (!(event.target instanceof Element) || !event.target.closest(".site-header")) followScroll();
    };
    const keyboardScroll = (event: KeyboardEvent) => {
      if (event.defaultPrevented || (event.target instanceof Element && event.target.closest("input, textarea, select, button, summary, dialog, [contenteditable=true]"))) return;
      if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(event.key)) followScroll();
    };
    const hashChanged = () => {
      const id = window.location.hash.slice(1);
      navigationTarget.current = links.some(link => link.id === id) ? id : "";
      scroll();
    };
    hashChanged();
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", followScroll);
    window.addEventListener("hashchange", hashChanged);
    window.addEventListener("wheel", followScroll, { passive: true });
    window.addEventListener("touchmove", followScroll, { passive: true });
    window.addEventListener("pointerdown", pointerScroll, { passive: true });
    window.addEventListener("keydown", keyboardScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", followScroll);
      window.removeEventListener("hashchange", hashChanged);
      window.removeEventListener("wheel", followScroll);
      window.removeEventListener("touchmove", followScroll);
      window.removeEventListener("pointerdown", pointerScroll);
      window.removeEventListener("keydown", keyboardScroll);
    };
  }, []);
  return <header className="site-header fixed inset-y-0 left-0 z-30 flex w-[var(--rail)] flex-col overflow-y-auto border-r border-line bg-paper px-5 pt-7 pb-5 tablet:sticky tablet:inset-x-0 tablet:top-0 tablet:bottom-auto tablet:h-auto tablet:w-full tablet:overflow-visible tablet:border-r-0 tablet:border-b tablet:px-6 tablet:py-0 mobile:px-5 print:hidden" onKeyDown={event => {
    if (event.key === "Escape" && open) { setOpen(false); button.current?.focus(); }
  }}>
    <div className="rail-top flex items-start justify-between gap-1 tablet:min-h-[72px] tablet:items-center tablet:gap-2">
      <Link className="wordmark flex min-h-11 items-center text-[20px] leading-tight font-semibold tracking-[-0.025em]" href="/#home" onClick={() => setOpen(false)}><span>{name}</span></Link>
      <div className="header-actions flex shrink-0 items-center gap-1 text-ink">
        <button ref={button} type="button" className="menu-toggle hidden size-11 shrink-0 place-items-center rounded-md border border-line bg-transparent p-2.5 aria-expanded:bg-surface tablet:grid [&_svg]:size-[22px]" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen(!open)}>{open ? <FiX aria-hidden="true" /> : <FiMenu aria-hidden="true" />}</button>
      </div>
    </div>
    <nav className="primary-nav mt-6 flex flex-col gap-[3px] border-y border-line py-7 tablet:hidden" aria-label="Primary navigation">{links.map(link => <a className="group/nav flex min-h-11 items-center gap-3 rounded-sm px-2 py-1 text-[13px] text-muted aria-[current=location]:bg-active-surface aria-[current=location]:text-ink aria-[current=location]:underline aria-[current=location]:decoration-1" key={link.id} href={`/#${link.id}`} aria-current={active === link.id ? "location" : undefined} onClick={event => selectSection(event, link.id)}><link.Icon className="nav-icon size-4" aria-hidden="true" />{link.label}<span className="active-mark invisible ml-auto group-aria-[current=location]/nav:visible" aria-hidden="true">↗</span></a>)}</nav>
    <div id="mobile-menu" className="navigation-panel flex min-h-0 flex-1 flex-col tablet:absolute tablet:inset-x-0 tablet:top-full tablet:hidden tablet:max-h-[calc(100dvh_-_72px)] tablet:overflow-y-auto tablet:overscroll-contain tablet:border-b tablet:border-line tablet:bg-paper tablet:px-6 tablet:pt-4 tablet:pb-6 tablet:shadow-[0_14px_24px_rgb(23_33_38_/_8%)] tablet:data-[menu-open=true]:block max-[380px]:px-5" data-menu-open={open}>
      <nav id="mobile-navigation" className="mobile-nav hidden tablet:flex tablet:flex-col tablet:gap-[3px] tablet:pb-4" aria-label="Mobile navigation" hidden={!open}>{links.map(link => <a className="flex min-h-12 w-full items-center gap-3 p-2 text-[14px] text-muted aria-[current=location]:text-ink aria-[current=location]:underline" key={link.id} href={`/#${link.id}`} aria-current={active === link.id ? "location" : undefined} onClick={event => selectSection(event, link.id)}><link.Icon className="nav-icon size-4" aria-hidden="true" />{link.label}</a>)}</nav>
      <div className="navigation-utilities flex flex-col gap-[3px] pt-4 tablet:border-t tablet:border-line" data-menu-open={open} aria-label="Portfolio utilities">
        <a className="flex min-h-11 items-center gap-2.5 px-2 py-1.5 text-[12px] tablet:min-h-12 tablet:w-full tablet:justify-start tablet:gap-3 tablet:p-2 tablet:text-left tablet:text-[14px] [&_svg]:size-[15px] tablet:[&_svg]:size-4" href="/resume.pdf" download="Kenneth-Bitun-Resume.pdf" title="Temporary PDF — resume being updated"><FiDownload aria-hidden="true" /><span>Resume</span></a>
        <PortfolioTerminal />
        <VisitorControls />
      </div>
      <div id="contact" className="contact-dock mt-auto pt-8 tablet:static tablet:mt-4 tablet:border-t tablet:border-line tablet:pt-4" aria-label="Contact destinations">
        <div className="mb-3 w-full">
          <LivePresencePoke />
        </div>
        <div className="preference-controls mb-4 flex w-max flex-row flex-nowrap items-center justify-start gap-0 rounded-xl border border-line/50 bg-transparent p-1" role="group" aria-label="Appearance and sound"><ThemeToggle /><MusicPlayer /></div>
        <p className="dock-label mb-3 text-[12px] text-muted tablet:hidden">Find me online</p>
        <div className="dock-links flex flex-col gap-[3px]">{contacts.map(({ label, href, Icon }) => href ? <a className="flex min-h-11 items-center gap-2.5 px-2 py-1.5 text-[12px] tablet:min-h-12 tablet:w-full tablet:gap-3 tablet:p-2 tablet:text-[14px] [&_svg]:size-[15px]" key={label} href={href} target={href.startsWith("mailto:") ? undefined : "_blank"} rel="noopener noreferrer"><Icon aria-hidden="true" /><span>{label}</span><FiArrowUpRight className="dock-arrow ml-auto" aria-hidden="true" /></a> : <span className="contact-unavailable flex min-h-11 items-center gap-2.5 px-2 py-1.5 text-[12px] text-muted [&_svg]:size-[15px]" key={label} title={`${label} address not yet supplied`}><Icon aria-hidden="true" /><span>{label}<small className="block text-[12px] leading-[1.3]">Not supplied</small></span></span>)}</div>
      </div>
    </div>
  </header>;
}

