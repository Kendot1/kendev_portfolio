import { featuredProjects } from "@/data/portfolio";
import { pageShell, sectionHeading, sectionNumber, sectionSpacing } from "@/lib/styles";
import ProjectDeck from "./ProjectDeck";

export default function Projects() {
  return (
    <section id="work" className={`${sectionSpacing} work-section`} aria-labelledby="work-title">
      <div className={pageShell}>
        <h2 id="work-title" className={sectionHeading}><span className={sectionNumber}>01</span>Projects</h2>
        <ProjectDeck projects={featuredProjects.map(project => ({ id: project.id, title: project.title, summary: project.summary, image: project.id === "foodcast" ? "/projects/foodcast-forecast.webp" : project.id === "supremo-barber" ? "/projects/supremo-barber-home.webp" : project.id === "daddy-bons-kitchen" ? "/projects/inventory.png" : "/projects/freelance.png", imageWidth: project.id === "foodcast" ? 813 : project.id === "supremo-barber" ? 1280 : 1024, imageHeight: project.id === "foodcast" ? 580 : project.id === "supremo-barber" ? 800 : 1024, liveUrl: project.liveUrl, githubUrl: project.githubUrl }))} />
      </div>
    </section>
  );
}
