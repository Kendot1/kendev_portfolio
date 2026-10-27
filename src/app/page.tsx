import Experience from "@/components/sections/Experience";
import GithubHistory from "@/components/sections/GithubHistory";
import Hero from "@/components/sections/Hero";
import Projects from "@/components/sections/Projects";
import StackShowcase from "@/components/sections/StackShowcase";
import { backgroundSections } from "@/data/portfolio";

export default function Home() {
  return (
    <>
      <Hero />
      <GithubHistory />
      <Projects />
      <Experience />
      <StackShowcase />
      <section id="education" className="section" aria-labelledby="education-title">
        <div className="page-shell">
          <h2 id="education-title" className="section-title"><span>04</span>Education</h2>
          <div className="education-record">
            <span className="education-marker" aria-hidden="true" />
            <div>
              <h3>Computer Science Student</h3>
              <p>Institution and program details to follow.</p>
            </div>
          </div>
        </div>
      </section>
      {backgroundSections.certifications.entries.length > 0 && (
        <section id="certifications" className="section" aria-labelledby="certifications-title">
          <div className="page-shell">
            <h2 className="section-title" id="certifications-title"><span>05</span>Certifications</h2>
            {backgroundSections.certifications.entries.map(entry => (
              <div key={entry.title}>
                <h3>{entry.title}</h3>
                <p>{entry.organization}</p>
                {entry.href && <a className="underlined-link" href={entry.href}>Verify credential</a>}
              </div>
            ))}
          </div>
        </section>
      )}
    </>
  );
}

