import { experience as experienceData } from "@/data/experience";
import styles from "@/styles/Experience.module.css";

export default function Experience() {
  return (
    <section id="experience" className={`section ${styles.section}`} aria-labelledby="experience-title">
      <div className="page-shell">
        <h2 id="experience-title" className="section-title"><span>02</span>Experience</h2>
        {experienceData.map(entry => (
          <article key={entry.id} className={styles.entry}>
            <header className={styles.header}>
              <h3>{entry.title}</h3>
              <p className={styles.period}>{entry.period}</p>
            </header>
            <p className={styles.type}>{entry.type}</p>
            <p>{entry.description}</p>
            <ul className={styles.highlights}>{entry.highlights.map(highlight => <li key={highlight}>{highlight}</li>)}</ul>
            <ul className={styles.tech} aria-label="Technologies used">{entry.tech.map(tech => <li key={tech}>{tech}</li>)}</ul>
          </article>
        ))}
      </div>
    </section>
  );
}
