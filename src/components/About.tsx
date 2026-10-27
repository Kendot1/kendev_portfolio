import Image from "next/image";
import Reveal from "@/components/Reveal";
import { portfolioOwner } from "@/data/portfolio";

export default function About() {
  return <section id="about" className="section-shell about-section" aria-labelledby="about-title"><div className="page-shell about-grid">
    <Reveal className="about-portrait"><figure><Image src="/hero-portrait.png" alt="Supplied illustrated profile portrait for Kenneth Bitun." width={1024} height={1024} sizes="(max-width: 700px) 90vw, (max-width: 1000px) 38vw, 400px" /><figcaption>Not a headshot. A little personality.<span>Supplied profile illustration</span></figcaption></figure><span className="portrait-signature" aria-hidden="true">Hello, I&apos;m Kenneth.</span></Reveal>
    <Reveal className="about-copy"><p className="section-label">A little about me</p><h2 id="about-title">People first.<br />The whole system in mind.</h2><p className="about-intro">{portfolioOwner.about}</p><p>{portfolioOwner.aboutContinued}</p><div className="about-interests"><span>Where my curiosity goes</span><ul><li>Human-centered interfaces</li><li>Full-stack software engineering</li><li>AI and machine learning</li></ul></div></Reveal>
  </div></section>;
}
