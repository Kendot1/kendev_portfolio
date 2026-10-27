import { FiPlus } from "react-icons/fi";
import { processSteps } from "@/data/portfolio";
import Reveal from "@/components/Reveal";

export default function Process() {
  return <section id="how-i-build" className="section-shell process-section" aria-labelledby="process-title"><div className="page-shell process-layout"><Reveal className="process-introduction"><p className="section-label">How I approach the work</p><h2 id="process-title">A good result<br />starts before<br />the first pixel.</h2><p>Understand the need. Make the decisions visible. Build carefully. Then make it better.</p><span className="process-sequence" aria-hidden="true">Discover → Define → Design → Develop → Refine</span></Reveal><ol className="process-list">{processSteps.map((step, index) => <li key={step.id}><details name="working-process" open={index === 0}><summary><span className="process-number">{step.number}</span><h3>{step.title}</h3><FiPlus aria-hidden="true" /></summary><div className="process-detail"><p className="process-question">{step.question}</p><p>{step.description}</p><ul aria-label={step.title + " focus"}>{step.outputs.map(output => <li key={output}>{output}</li>)}</ul></div></details></li>)}</ol></div></section>;
}
