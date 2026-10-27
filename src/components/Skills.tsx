import { skillGroups } from "@/data/portfolio";
import Reveal from "@/components/Reveal";

export default function Skills() {
  return <section id="stack" className="section-shell expertise-section" aria-labelledby="expertise-title"><div className="page-shell"><Reveal className="compact-heading"><h2 id="expertise-title">Stack</h2><p>Tools and disciplines used here or listed in the supplied Foodcast notes. No proficiency ratings.</p></Reveal>
    <div className="expertise-list">{skillGroups.map(group => <div className="expertise-row" key={group.id}><div><h3>{group.title}</h3><p className="expertise-description">{group.description}</p></div><div className="expertise-tools"><span className="evidence-label">{group.evidenceLabel}</span><ul>{group.documentedSkills.map(skill => <li key={skill}>{skill}</li>)}</ul></div></div>)}</div>
  </div></section>;
}
