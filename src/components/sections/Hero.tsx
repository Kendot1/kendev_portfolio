import Image from "next/image";
import portrait from "../../../public/Kenneth.png";
import { portfolioOwner, contactLinks } from "@/data/portfolio";
import { pageShell } from "@/lib/styles";
import RotatingRole from "@/components/utilities/RotatingRole";

export default function Hero() {
  return (
    <section id="home" className="hero relative pt-20 pb-10 tablet:pt-12 mobile:pt-10 mobile:pb-[30px]" aria-labelledby="hero-title">
      <div className={`${pageShell} hero-layout relative grid grid-cols-[250px_minmax(0,1fr)] items-center gap-8 mobile:grid-cols-[minmax(0,1fr)] mobile:justify-items-center mobile:gap-5`}>
        <figure className="hero-portrait bg-transparent mobile:mx-auto mobile:w-[clamp(170px,48vw,210px)] mobile:max-w-full">
          <Image className="h-auto w-full" src={portrait} alt="Kenneth Bitun" width={413} height={531} sizes="(max-width: 354px) 170px, (max-width: 437px) 48vw, (max-width: 700px) 210px, 250px" priority />
        </figure>
        <div className="hero-copy relative z-1 max-w-[740px] mobile:w-full mobile:max-w-[480px] mobile:text-center">
          <h1 id="hero-title" className="text-[44px] leading-[1.1] font-medium tracking-[-0.055em] mobile:text-[38px]">{portfolioOwner.name}</h1>
          <RotatingRole />
          <div className="mt-6 max-w-[42ch] mobile:mx-auto mobile:mt-5 mobile:max-w-[36ch]">
            <p className="hero-description text-[16px] leading-[1.75] text-pretty text-muted">I connect thoughtful interfaces with the systems and data behind them, building products that make complex tasks easier to understand.</p>
          </div>
          <div className="hero-social mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 text-muted mobile:mt-4 mobile:justify-center mobile:gap-x-5 mobile:gap-y-1" aria-label="Social profiles">
            {contactLinks.filter(link => link.label !== "Email").map(link => <a className="inline-flex min-h-11 items-center gap-3 text-[14px] mobile:flex-none mobile:justify-center mobile:gap-2 mobile:whitespace-nowrap" key={link.label} href={link.href} target="_blank" rel="noopener noreferrer">{link.label} <span className="shrink-0" aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span></a>)}
          </div>
        </div>
      </div>
    </section>
  );
}

