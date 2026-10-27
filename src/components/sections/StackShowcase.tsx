import Image from "next/image";
import type { CSSProperties } from "react";
import { SiJavascript, SiTypescript, SiPython, SiReact, SiNextdotjs, SiVite, SiTailwindcss, SiNodedotjs, SiExpress, SiSupabase, SiPostgresql, SiMysql, SiMongodb, SiPytorch, SiPandas, SiNumpy, SiGit, SiGithub, SiPycharm, SiDiscord, SiJira } from "react-icons/si";
import { VscVscode } from "react-icons/vsc";

const logos = [
  { name: "JavaScript", color: "#F7DF1E", Icon: SiJavascript }, { name: "TypeScript", color: "#3178C6", Icon: SiTypescript },
  { name: "Python", color: "#3776AB", Icon: SiPython }, { name: "React", color: "#61DAFB", Icon: SiReact },
  { name: "Next.js", color: "#000000", Icon: SiNextdotjs }, { name: "Vite", color: "#646CFF", Icon: SiVite },
  { name: "Tailwind CSS", color: "#06B6D4", Icon: SiTailwindcss }, { name: "Node.js", color: "#5FA04E", Icon: SiNodedotjs },
  { name: "Express.js", color: "#000000", Icon: SiExpress }, { name: "Supabase", color: "#3FCF8E", Icon: SiSupabase },
  { name: "PostgreSQL", color: "#4169E1", Icon: SiPostgresql }, { name: "MySQL", color: "#4479A1", Icon: SiMysql },
  { name: "MongoDB", color: "#47A248", Icon: SiMongodb }, { name: "PyTorch", color: "#EE4C2C", Icon: SiPytorch },
  { name: "LightGBM", color: "#76B644", image: "/stack/lightgbm.svg" }, { name: "pandas", color: "#150458", Icon: SiPandas },
  { name: "NumPy", color: "#4DABCF", Icon: SiNumpy }, { name: "Git", color: "#F05032", Icon: SiGit },
  { name: "GitHub", color: "#181717", Icon: SiGithub }, { name: "VS Code", color: "#007ACC", Icon: VscVscode },
  { name: "Antigravity", color: "#3186FF", image: "/stack/antigravity.svg" }, { name: "PyCharm", color: "#21D789", Icon: SiPycharm },
  { name: "Discord", color: "#5865F2", Icon: SiDiscord }, { name: "Jira", color: "#0052CC", Icon: SiJira },
];

export default function StackShowcase() {
  return <section id="stack" className="section" aria-labelledby="stack-title"><div className="page-shell"><h2 className="section-title" id="stack-title"><span>03</span>Stack</h2><ul className="logo-grid" aria-label="Technologies and tools">{logos.map(({ name, Icon, image, color }) => <li key={name} style={{ "--brand-color": color } as CSSProperties} title={name} tabIndex={0} aria-label={name}>{Icon ? <Icon aria-hidden="true" /> : <span className="stack-image"><Image className="stack-mono" src={image!} alt="" width={40} height={40} /><Image className="stack-color" src={image!.replace(".svg", "-color.svg")} alt="" width={40} height={40} /></span>}<span className="logo-tooltip" aria-hidden="true">{name}</span></li>)}</ul></div></section>;
}
