"use client";

import { useState } from "react";
import { AnimatePresence, m, useReducedMotion } from "framer-motion";
import { FiArrowDown, FiArrowUpRight, FiCode, FiLayers } from "react-icons/fi";

export default function LiveStudy() {
  const [view, setView] = useState<"interface" | "code">("interface");
  const reduceMotion = useReducedMotion();
  return (
    <div className="live-study">
      <div className="study-heading"><span className="study-label">One idea. Both sides.</span>
        <div className="study-switch" role="group" aria-label="View the live component from either side">
          <button type="button" aria-pressed={view === "interface"} aria-controls="study-surface" onClick={() => setView("interface")}><FiLayers aria-hidden="true" /> Interface</button>
          <button type="button" aria-pressed={view === "code"} aria-controls="study-surface" onClick={() => setView("code")}><FiCode aria-hidden="true" /> Code</button>
        </div>
      </div>
      <div id="study-surface" className="study-surface">
        <AnimatePresence mode="wait" initial={false}>
          <m.div key={view} className="study-view" initial={reduceMotion ? false : { opacity: 0, y: 7 }} animate={{ opacity: 1, y: 0 }} exit={reduceMotion ? undefined : { opacity: 0, y: -7 }} transition={{ duration: reduceMotion ? 0 : 0.18 }}>
            {view === "interface" ? <div className="study-interface"><FiArrowUpRight className="study-corner" aria-hidden="true" /><p>A clear next step.</p><a className="button button-primary" href="#work">View projects <FiArrowDown aria-hidden="true" /></a><span className="study-annotation">A real link. Go ahead, try it.</span></div> : <div className="study-code"><span className="code-filename">The same link, underneath</span><pre><code><span className="code-tag">{'<a'}</span>{'\n  '}<span className="code-attribute">className</span>{'="button button-primary"\n  '}<span className="code-attribute">href</span>{'="#work"\n>\n  View projects\n  <FiArrowDown aria-hidden="true" />\n</a>'}</code></pre></div>}
          </m.div>
        </AnimatePresence>
      </div>
      <div className="study-footer"><span>Designed to feel right.</span><span>Built to work.</span></div>
      <p className="sr-only" aria-live="polite">{view === "interface" ? "Showing a working portfolio link." : "Showing the JSX implementation of that link."}</p>
    </div>
  );
}
