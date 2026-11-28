import Image from "next/image";
import { featuredProjects } from "@/data/portfolio";
import { pageShell, sectionHeading, sectionNumber, sectionSpacing } from "@/lib/styles";
import ProjectDeck from "./ProjectDeck";
import styles from "./ProjectDeck.module.css";

const projectLink = "inline-flex min-h-11 items-center gap-2 text-[14px] underline decoration-line hover:decoration-current";

function ConceptVisual({ project }: { project: string }) {
  return (
    <div className={styles.concept}>
      <span className={styles.conceptLabel}>Interface concept</span>
      {project === "supremo-barber" ? (
        <div className={styles.mockup} role="img" aria-label="A booking calendar with Friday selected and an appointment time displayed">
          <div aria-hidden="true">
            <div className={styles.mockHeader}><strong>Book a haircut</strong><span>Choose a day</span></div>
            <div className={styles.week}>{["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day, index) => (
              <div key={day}><small>{day}</small><span data-marked={index === 4}>{12 + index}</span></div>
            ))}</div>
            <div className={styles.mockFooter}><span>Selected time</span><strong>2:30 PM</strong></div>
          </div>
        </div>
      ) : project === "daddy-bons-kitchen" ? (
        <div className={styles.mockup} role="img" aria-label="Dinner reservation time slots with 7:00 PM selected">
          <div aria-hidden="true">
            <div className={styles.mockHeader}><strong>Reserve a table</strong><span>Dinner · 2 guests</span></div>
            <div className={styles.slots}>{["6:00", "6:30", "7:00", "7:30", "8:00", "8:30"].map(time => (
              <span data-marked={time === "7:00"} key={time}>{time} PM</span>
            ))}</div>
          </div>
        </div>
      ) : (
        <div className={styles.mockup} role="img" aria-label="A trade journal entry showing direction, setup, and a review note">
          <div aria-hidden="true">
            <div className={styles.mockHeader}><strong>Trade journal</strong><span>Example entry</span></div>
            <div className={styles.trade}><div><span>Direction</span><strong>Long</strong></div><div><span>Setup</span><strong>Breakout</strong></div></div>
            <div className={styles.mockFooter}><span>Review note</span><strong>Wait for the retest.</strong></div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Projects() {
  return (
    <section id="work" className={`${sectionSpacing} work-section`} aria-labelledby="work-title">
      <div className={pageShell}>
        <h2 id="work-title" className={sectionHeading}><span className={sectionNumber}>01</span>Projects</h2>
      </div>
      <ProjectDeck projects={featuredProjects.map(project => ({ id: project.id, title: project.title, index: project.index }))}>
        {featuredProjects.map(project => (
          <div className={styles.face} key={project.id}>
            <div className={styles.visual}>
              {project.id === "foodcast" ? (
                <Image className="h-full w-full object-contain [filter:brightness(var(--document-brightness))]" src="/projects/foodcast-forecast.webp" width={813} height={580} sizes="(width < 550px) 85vw, 360px" alt="Foodcast’s Market Price Forecast chart, with daily, weekly, and monthly views and separate lines for actual and predicted prices." />
              ) : <ConceptVisual project={project.id} />}
            </div>
            <div className={styles.copy}>
              <p className={styles.category}>{project.category}</p>
              <h3 id={`${project.id}-title`} className={styles.title}>{project.title}</h3>
              <p className="text-muted">{project.summary}</p>
              {(project.liveUrl || project.githubUrl) && (
                <div className="flex flex-wrap gap-x-4">
                  {project.liveUrl && <a className={projectLink} href={project.liveUrl} target="_blank" rel="noopener noreferrer">Live preview <span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span></a>}
                  {project.githubUrl && <a className={projectLink} href={project.githubUrl} target="_blank" rel="noopener noreferrer">Source code <span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span></a>}
                </div>
              )}
            </div>
          </div>
        ))}
      </ProjectDeck>
    </section>
  );
}
