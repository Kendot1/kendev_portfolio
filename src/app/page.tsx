import { FiArrowUpRight } from "react-icons/fi";
import CertificatePaper from "@/components/utilities/CertificatePaper";
import Experience from "@/components/sections/Experience";
import GithubHistory from "@/components/sections/GithubHistory";
import Hero from "@/components/sections/Hero";
import Projects from "@/components/sections/Projects";
import StackShowcase from "@/components/sections/StackShowcase";
import { backgroundSections, education } from "@/data/portfolio";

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
            <div className="education-content">
              <div className="education-header">
                <h3>{education.institution}</h3>
                <p className="education-period">{education.period}</p>
              </div>
              <p>{education.program}</p>
              {education.honors.length > 0 && (
                <div className="education-honors">
                  <h4>Academic honors</h4>
                  <ul>{education.honors.map(honor => (
                    <li key={honor.title}><strong>{honor.title}</strong><span>{honor.period}</span></li>
                  ))}</ul>
                </div>
              )}
              {education.achievements.length > 0 && (
                <div className="education-achievements">
                  <h4>Competition achievements</h4>
                  <ul>{education.achievements.map(achievement => (
                    <li key={achievement.title}>
                      <details className="achievement-detail">
                        <summary className="achievement-header">
                          <strong>{achievement.title}</strong>
                          <span>{achievement.date.trim()}</span>
                        </summary>
                        <p>{achievement.description}</p>
                      </details>
                    </li>
                  ))}</ul>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
      <section id="certifications" className="section" aria-labelledby="certifications-title">
        <div className="page-shell">
          <h2 className="section-title" id="certifications-title"><span>05</span>Certifications</h2>
          <div className="certification-grid">
            {backgroundSections.certifications.entries.map(entry => (
              <article className="certification-card" key={entry.title}>
                <CertificatePaper title={entry.title} preview={entry.preview} href={entry.href} />
                <div className="certificate-header">
                  <div className="certificate-meta"><span>{entry.organization}</span>{entry.period && <span>{entry.period}</span>}</div>
                </div>
                <div className="certification-copy">
                  <h3>{entry.title}</h3>
                  <p>{entry.description}</p>
                </div>
                {entry.href && <div className="certificate-footer"><a className="certificate-link" href={entry.href} target="_blank" rel="noopener noreferrer">View certificate <span className="sr-only">(opens in a new tab)</span><FiArrowUpRight aria-hidden="true" /></a></div>}
              </article>
            ))}
          </div>
          {backgroundSections.certifications.entries.length === 0 && <p className="unavailable-note">Certifications will be added soon.</p>}
        </div>
      </section>
    </>
  );
}

