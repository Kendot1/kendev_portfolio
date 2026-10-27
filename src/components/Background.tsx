import { backgroundSections } from "@/data/portfolio";

export default function Background({ sectionId }: { sectionId: "education" | "experience" | "certifications" }) {
  const section = backgroundSections[sectionId];
  return (
    <section id={sectionId} className="section-shell background-section" aria-labelledby={sectionId + "-title"}>
      <div className="page-shell background-layout">
        <h2 id={sectionId + "-title"}>{section.title}</h2>
        <div>
          {section.entries.length ? <ul className="background-entries">{section.entries.map(entry => (
            <li key={entry.title + entry.organization}>
              <h3>{entry.title}</h3><p>{entry.organization}</p>
              {entry.period ? <p className="background-period">{entry.period}</p> : null}
              <p>{entry.description}</p>
              {entry.href ? <a className="text-link" href={entry.href} target="_blank" rel="noopener noreferrer">Verify credential<span className="sr-only"> (opens in a new tab)</span></a> : null}
            </li>
          ))}</ul> : <div className="content-placeholder"><p>{section.placeholder}</p><span>{section.note}</span></div>}
        </div>
      </div>
    </section>
  );
}
