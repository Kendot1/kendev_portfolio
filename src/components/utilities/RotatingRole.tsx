"use client";

import Image from "next/image";
import { useState } from "react";
import { FiPause, FiPlay } from "react-icons/fi";

const introduction = [
  "Building full-stack applications",
  "Engineering practical AI solutions",
  "Studying Computer Science",
];

export default function RotatingRole() {
  const [paused, setPaused] = useState(false);

  return (
    <div className="discipline hero-role relative mx-auto mt-3 w-full max-w-[520px] pb-7" data-typing-banner>
      <p className="hero-role-summary sr-only">{introduction.join(". ")}</p>
      <div className="grid aspect-[520/35] w-full items-center">
        <Image className={`${paused ? "hidden" : "block"} col-start-1 row-start-1 h-auto w-full [filter:brightness(0.68)] motion-reduce:hidden dark:filter-none print:hidden`} src="/typing-introduction.svg" alt="" aria-hidden="true" width={520} height={35} unoptimized loading="eager" />
        <p className={`${paused ? "block" : "hidden"} col-start-1 row-start-1 text-center font-mono text-[clamp(12px,1.8vw,18px)] leading-[1.5] text-[#2d70a7] motion-reduce:block dark:text-[#42a5f5] print:block`} data-typing-static aria-hidden="true">{introduction[0]}</p>
      </div>
      <button className="absolute right-0 bottom-[-8px] grid size-11 place-items-center rounded-full text-muted hover:bg-active-surface hover:text-ink motion-reduce:hidden print:hidden" data-role-toggle type="button" aria-label={paused ? "Resume introduction animation" : "Pause introduction animation"} title={paused ? "Resume introduction animation" : "Pause introduction animation"} onClick={() => setPaused(previous => !previous)}>
        {paused ? <FiPlay className="size-3" aria-hidden="true" /> : <FiPause className="size-3" aria-hidden="true" />}
      </button>
    </div>
  );
}

