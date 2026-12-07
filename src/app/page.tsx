import { FiArrowUpRight } from "react-icons/fi";
import CertificatePaper from "@/components/utilities/CertificatePaper";
import Experience from "@/components/sections/Experience";
import Contact from "@/components/sections/Contact";
import GithubHistory from "@/components/sections/GithubHistory";
import Hero from "@/components/sections/Hero";

import Projects from "@/components/sections/Projects";
import StackShowcase from "@/components/sections/StackShowcase";
import StudioBot from "@/components/utilities/StudioBot";
import { backgroundSections, education } from "@/data/portfolio";
import { pageShell, sectionHeading, sectionNumber, sectionSpacing } from "@/lib/styles";

export default function Home() {
  return (
    <>
      <Hero />
      <GithubHistory />
      <Projects />
      <Experience />
      <StackShowcase />
      <section id="education" className={sectionSpacing} aria-labelledby="education-title">
        <div className={pageShell}>
          <h2 id="education-title" className={sectionHeading}><span className={sectionNumber}>04</span>Education</h2>
          <div className="education-record flex gap-5">
            <div className="education-content min-w-0 flex-1">
              <div className="education-header flex flex-wrap items-baseline justify-between gap-x-5 gap-y-1 mobile:grid mobile:grid-cols-[minmax(0,1fr)_minmax(0,42%)] mobile:gap-3">
                <h3 className="text-[20px] font-medium mobile:text-[18px]">{education.institution}</h3>
                <p className="education-period ml-auto text-right text-[13px] whitespace-nowrap text-muted mobile:m-0 mobile:whitespace-normal">{education.period}</p>
              </div>
              <p className="mt-2 text-[16px] text-muted">{education.program}</p>
              {education.honors.length > 0 && (
                <div className="education-honors mt-6 border-l border-line pl-5 mobile:border-l-0 mobile:pl-0">
                  <h4 className="mb-3 text-[15px] font-semibold text-ink">Academic honors</h4>
                  <ul className="m-0 list-none py-0 pr-0 pl-3 mobile:pl-0">{education.honors.map(honor => (
                    <li className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 not-first:mt-2 mobile:grid mobile:grid-cols-[minmax(0,1fr)_minmax(0,42%)] mobile:gap-3" key={honor.title}>
                      <strong className="text-[15px] font-medium">{honor.title}</strong>
                      <span className="ml-auto text-[12px] whitespace-nowrap text-muted mobile:ml-0 mobile:text-right mobile:whitespace-normal">{honor.period}</span>
                    </li>
                  ))}</ul>
                </div>
              )}
              {education.achievements.length > 0 && (
                <div className="education-achievements mt-6 border-l border-line pl-5 mobile:border-l-0 mobile:pl-0">
                  <h4 className="mb-3 text-[15px] font-semibold text-ink">Competition achievements</h4>
                  <ul className="m-0 list-none py-0 pr-0 pl-3 mobile:pl-0">{education.achievements.map(achievement => (
                    <li className="border-b border-line py-2 first:pt-0" key={achievement.title}>
                      <details className="achievement-detail group/achievement m-0 border-0">
                        <summary className="achievement-header flex min-h-11 flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-0 text-[14px] after:w-4 after:text-center after:text-[18px] after:content-['+'] group-open/achievement:after:content-['−'] hover:[&_strong]:underline hover:[&_strong]:underline-offset-4 mobile:grid mobile:grid-cols-[minmax(0,1fr)_auto_16px] mobile:gap-2 mobile:py-1.5 mobile:after:col-start-3 mobile:after:row-start-1 mobile:after:self-start">
                          <strong className="flex-[1_1_280px] text-[15px] font-medium mobile:col-start-1 mobile:min-w-0">{achievement.title}</strong>
                          <span className="ml-auto text-[12px] whitespace-nowrap text-muted mobile:col-start-2 mobile:row-start-1 mobile:ml-0 mobile:justify-self-end mobile:text-right">{achievement.date.trim()}</span>
                        </summary>
                        <p className="mt-1 max-w-[65ch] text-[14px] text-muted">{achievement.description}</p>
                      </details>
                    </li>
                  ))}</ul>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
      <section id="certifications" className={sectionSpacing} aria-labelledby="certifications-title">
        <div className={pageShell}>
          <h2 className={sectionHeading} id="certifications-title"><span className={sectionNumber}>05</span>Certifications</h2>
          <div className="certification-grid grid grid-cols-2 gap-x-7 gap-y-12 mobile:grid-cols-[minmax(0,1fr)]">
            {backgroundSections.certifications.entries.map(entry => (
              <article className="certification-card group/certificate flex min-w-0 flex-col only:col-span-full" key={entry.title}>
                <CertificatePaper title={entry.title} preview={entry.preview} href={entry.href} />
                <div className="certificate-header pt-1">
                  <div className="certificate-meta flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[12px] text-muted"><span className="text-[13px] font-medium text-ink">{entry.organization}</span>{entry.period && <span>{entry.period}</span>}</div>
                </div>
                <div className="certification-copy min-w-0 pt-2.5">
                  <h3 className="max-w-[42ch] text-[18px] leading-[1.45] font-medium text-pretty">{entry.title}</h3>
                  <p className="mt-1.5 text-[14px] text-muted">{entry.description}</p>
                </div>
                {entry.href && <div className="certificate-footer mt-2"><a className="certificate-link inline-flex min-h-11 items-center gap-2.5 text-[13px] underline hover:decoration-2" href={entry.href} target="_blank" rel="noopener noreferrer">View certificate <span className="sr-only">(opens in a new tab)</span><FiArrowUpRight className="size-4" aria-hidden="true" /></a></div>}
              </article>
            ))}
          </div>
          {backgroundSections.certifications.entries.length === 0 && <p className="unavailable-note max-w-[60ch] text-[16px] text-muted">Certifications will be added soon.</p>}
        </div>
      </section>
      <Contact />
      <StudioBot />
    </>
  );
}

