import Image from "next/image";
import { pageShell, sectionHeading, sectionNumber, sectionSpacing } from "@/lib/styles";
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
  return <section id="stack" className={sectionSpacing} aria-labelledby="stack-title"><div className={pageShell}>
    <h2 className={sectionHeading} id="stack-title"><span className={sectionNumber}>03</span>Stack</h2>
    <ul className="logo-grid m-0 grid list-none grid-cols-8 gap-4 py-6 narrow:grid-cols-6 mobile:grid-cols-4 mobile:gap-3" aria-label="Technologies and tools">
      {logos.map(({ name, Icon, image, color }) => <li className="group/logo relative grid min-h-[76px] place-items-center rounded-md border border-transparent text-ink hover:border-line hover:bg-surface focus-visible:border-line focus-visible:bg-surface mobile:min-h-[66px]" key={name} style={{ "--brand-color": color } as CSSProperties} title={name} tabIndex={0} aria-label={name}>
        {Icon ? <Icon className="size-[34px] object-contain group-hover/logo:text-[var(--brand-color)] group-focus-visible/logo:text-[var(--brand-color)] dark:group-hover/logo:text-ink dark:group-focus-visible/logo:text-ink" aria-hidden="true" /> : <span className="stack-image grid size-[34px]">
          <Image className="stack-mono col-start-1 row-start-1 size-[34px] object-contain group-hover/logo:opacity-0 group-focus-visible/logo:opacity-0 dark:invert print:filter-none!" src={image!} alt="" width={40} height={40} />
          <Image className="stack-color col-start-1 row-start-1 size-[34px] object-contain opacity-0 group-hover/logo:opacity-100 group-focus-visible/logo:opacity-100" src={image!.replace(".svg", "-color.svg")} alt="" width={40} height={40} />
        </span>}
        <span className="logo-tooltip invisible absolute bottom-0 left-1/2 z-2 -translate-x-1/2 translate-y-[65%] rounded-[3px] bg-ink px-2 py-[3px] text-[12px] whitespace-nowrap text-paper group-hover/logo:visible group-focus-visible/logo:visible" aria-hidden="true">{name}</span>
      </li>)}
    </ul>
  </div></section>;
}
