import Image from "next/image";
import portrait from "../../../public/Kenneth.png";
import { portfolioOwner, contactLinks } from "@/data/portfolio";

export default function Hero() {
  return <section id="home" className="hero" aria-labelledby="hero-title"><div className="page-shell hero-layout"><figure className="hero-portrait"><Image src={portrait} alt="Kenneth Bitun" width={413} height={531} sizes="(max-width: 354px) 170px, (max-width: 437px) 48vw, (max-width: 700px) 210px, 250px" priority /></figure><div className="hero-copy"><p className="discipline">{portfolioOwner.roles.join(" / ")}</p><h1 id="hero-title">Kenneth Bitun<span aria-hidden="true">.</span></h1><p className="hero-lead">Full-stack development with<br />an AI engineering mindset.</p><p className="hero-description">I connect thoughtful interfaces with the systems and data behind them, building products that make complex tasks easier to understand.</p><div className="hero-social" aria-label="Social profiles">{contactLinks.filter(link => link.label !== "Email").map(link => <a key={link.label} href={link.href} target="_blank" rel="noopener noreferrer">{link.label} <span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span></a>)}</div></div></div></section>;
}

