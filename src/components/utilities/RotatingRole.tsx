"use client";

import { useEffect, useRef, useState } from "react";

const introduction = [
  "Computer Science Student",
  "AI Engineer",
  "Full Stack Engineer",
];

export default function RotatingRole() {
  const [text, setText] = useState(introduction[0]);
  const progress = useRef({ phrase: 0, length: 0, deleting: false });

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;

    function tick() {
      const state = progress.current;
      const phrase = introduction[state.phrase];
      state.length += state.deleting ? -1 : 1;
      setText(phrase.slice(0, state.length));
      let delay = state.deleting ? 30 : 75;
      if (state.length === phrase.length) {
        state.deleting = true;
        delay = 900;
      } else if (state.length === 0) {
        state.deleting = false;
        state.phrase = (state.phrase + 1) % introduction.length;
        delay = 300;
      }
      timer = setTimeout(tick, delay);
    }

    function sync() {
      clearTimeout(timer);
      if (!document.hidden) {
        if (progress.current.length === 0) setText("");
        timer = setTimeout(tick, 450);
      }
    }

    const frame = requestAnimationFrame(sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  return (
    <div className="discipline hero-role relative mt-1 flex min-h-[33px] w-full items-center justify-end gap-1 text-ink mobile:flex-col mobile:justify-center mobile:gap-0" data-typing-banner>
      <p className="hero-role-summary sr-only">{introduction.join(". ")}</p>
      <p className="relative min-w-0 flex-1 text-left text-[22px] leading-[1.5] mobile:w-full mobile:flex-none mobile:text-center mobile:text-[20px]" aria-hidden="true">
        <span className="invisible block" aria-hidden="true">{introduction[0]}<span className="ml-0.5 inline-block w-px" /></span>
        <span className="absolute inset-0 whitespace-normal"><span data-role-text>{text}</span><span className="ml-0.5 inline-block h-[1em] w-px translate-y-[2px] bg-current motion-reduce:hidden print:hidden" /></span>
      </p>
    </div>
  );
}

