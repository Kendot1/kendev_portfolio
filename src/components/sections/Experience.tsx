import ExperienceTimeline from "@/components/utilities/ExperienceTimeline";
import styles from "@/styles/experience-timeline.module.css";
import { experience as experienceData } from "@/data/experience";
import { pageShell, sectionNumber } from "@/lib/styles";

export default function Experience() {
  return (
    <section id="experience" className="section py-8 print:py-6" aria-labelledby="experience-title">
      <div className={pageShell}>
        <h2 id="experience-title" className="section-title mb-5 flex items-center gap-4 text-[18px] font-medium tracking-[-0.01em] after:ml-3 after:h-px after:flex-1 after:bg-line after:content-['']"><span className={sectionNumber}>02</span>Experience</h2>
        <ExperienceTimeline>
        {experienceData.map(entry => (
          <article key={entry.id} className={`${styles.entry} experience-entry w-full text-[15px] leading-[1.55] mobile:text-[16px]`}>
            <header className="experience-header mb-1 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 mobile:grid mobile:grid-cols-[minmax(0,1fr)_minmax(0,42%)] mobile:gap-3">
              <h3 className="flex-[1_1_220px] text-[18px] leading-[1.35] font-medium mobile:min-w-0 mobile:flex-initial">{entry.title}</h3>
              <p className="experience-period ml-auto text-right text-[13px] whitespace-nowrap text-muted mobile:ml-0 mobile:whitespace-normal">{entry.period}</p>
            </header>
            <p className="mb-2.5 text-[12px] text-muted">{entry.type}{entry.location ? ` · ${entry.location}` : null}</p>
            <p>{entry.description}</p>
            {entry.highlights.length > 0 ? <ul className="mt-2.5 mb-3 list-disc pl-[18px] [&>li+li]:mt-1">{entry.highlights.map(highlight => <li key={highlight}>{highlight}</li>)}</ul> : null}
            {entry.tech.length > 0 ? <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0 text-[12px] text-muted" aria-label="Technologies used">{entry.tech.map(tech => <li className="rounded-sm border border-line bg-surface px-2 py-1 mobile:shrink-0" key={tech}>{tech}</li>)}</ul> : null}
          </article>
        ))}
        </ExperienceTimeline>
      </div>
    </section>
  );
}
