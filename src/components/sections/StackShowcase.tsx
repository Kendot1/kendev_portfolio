import Image from "next/image";
import { SiJavascript, SiTypescript, SiPython, SiReact, SiNextdotjs, SiVite, SiTailwindcss, SiNodedotjs, SiExpress, SiSupabase, SiPostgresql, SiMysql, SiMongodb, SiPytorch, SiPandas, SiNumpy, SiGit, SiGithub, SiPycharm, SiDiscord, SiJira } from "react-icons/si";
import { VscVscode } from "react-icons/vsc";

const logos = [
  { name: "JavaScript", Icon: SiJavascript }, { name: "TypeScript", Icon: SiTypescript },
  { name: "Python", Icon: SiPython }, { name: "React", Icon: SiReact },
  { name: "Next.js", Icon: SiNextdotjs }, { name: "Vite", Icon: SiVite },
  { name: "Tailwind CSS", Icon: SiTailwindcss }, { name: "Node.js", Icon: SiNodedotjs },
  { name: "Express.js", Icon: SiExpress }, { name: "Supabase", Icon: SiSupabase },
  { name: "PostgreSQL", Icon: SiPostgresql }, { name: "MySQL", Icon: SiMysql },
  { name: "MongoDB", Icon: SiMongodb }, { name: "PyTorch", Icon: SiPytorch },
  { name: "LightGBM", image: "/stack/lightgbm.svg" }, { name: "pandas", Icon: SiPandas },
  { name: "NumPy", Icon: SiNumpy }, { name: "Git", Icon: SiGit },
  { name: "GitHub", Icon: SiGithub }, { name: "VS Code", Icon: VscVscode },
  { name: "Antigravity", image: "/stack/antigravity.svg" }, { name: "PyCharm", Icon: SiPycharm },
  { name: "Discord", Icon: SiDiscord }, { name: "Jira", Icon: SiJira },
];

export default function StackShowcase() {
  return <section id="stack" className="section" aria-labelledby="stack-title"><div className="page-shell"><h2 className="section-title" id="stack-title"><span>03</span>Stack</h2><ul className="logo-grid" aria-label="Technologies and tools">{logos.map(({ name, Icon, image }) => <li key={name} title={name} tabIndex={0} aria-label={name}>{Icon ? <Icon aria-hidden="true" /> : <Image src={image!} alt="" width={40} height={40} />}<span className="logo-tooltip" aria-hidden="true">{name}</span></li>)}</ul></div></section>;
}
