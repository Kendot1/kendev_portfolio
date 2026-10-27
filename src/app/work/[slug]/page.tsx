import { redirect } from "next/navigation";
import { featuredProjects } from "@/data/portfolio";
type PageProps = { params: Promise<{ slug: string }> };
export function generateStaticParams() { return featuredProjects.map(project => ({ slug: project.id })); }
export default async function LegacyProject({ params }: PageProps) {
  const { slug } = await params;
  redirect(featuredProjects.some(project => project.id === slug) ? `/#${slug}` : "/#work");
}

