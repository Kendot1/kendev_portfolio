import Image from "next/image";
import type { ProjectPreview } from "@/data/portfolio";

export default function ProjectArtwork({ project, variant = "card" }: { project: ProjectPreview; variant?: "card" | "case" }) {
  if (project.image) return <figure className={"project-artwork project-artwork-image project-artwork-" + variant}><div className="image-stage"><div className="browser-frame"><div className="browser-chrome" aria-hidden="true"><span /><span /><span /><p>{project.title} / supplied preview</p></div><div className="project-image-viewport"><Image src={project.image} alt={project.imageAlt} fill sizes={variant === "case" ? "(max-width: 760px) 100vw, 1248px" : "(max-width: 760px) 100vw, (max-width: 1280px) 64vw, 800px"} className="project-image" /></div></div></div>{project.imageCaption && <figcaption>{project.imageCaption}</figcaption>}</figure>;
  return <div className={"project-artwork cover-art cover-" + project.id + " project-artwork-" + variant} role="img" aria-label={project.imageAlt}>
    <div className="cover-topline" aria-hidden="true"><span>Illustrative cover</span><span>{project.index} / KB</span></div>
    {project.id === "supremo-barber" ? <div className="cover-supremo-type" aria-hidden="true"><span className="supremo-emblem">S<span>B</span></span><strong>Supremo</strong><span>Barber</span></div> : project.id === "daddy-bons-kitchen" ? <div className="cover-kitchen-type" aria-hidden="true"><span className="kitchen-oval" /><strong>Daddy Bons</strong><span>Kitchen</span><span className="kitchen-mark">A cover study,<br />not a product screen.</span></div> : <div className="cover-lucent-type" aria-hidden="true"><div className="lucent-lens"><i /><i /><i /><i /><i /></div><strong>lucent.</strong><span>A cover study.</span></div>}
    <div className="cover-bottomline" aria-hidden="true"><span>Product preview not supplied</span><span>Replaceable artwork</span></div>
  </div>;
}
