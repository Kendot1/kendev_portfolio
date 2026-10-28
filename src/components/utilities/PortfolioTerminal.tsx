"use client";

import { useRef, useState } from "react";
import { FiTerminal, FiX } from "react-icons/fi";

type Line = { command: string; output: string };
const answers: Record<string, string> = {
  help: "Commands: about, projects, stack, education, contact, game, clear, cls",
  about: "Kenneth is a Computer Science student building AI and full-stack projects.",
  projects: "Explore Projects: close this window and select Projects in the navigation.",
  stack: "Explore Stack: close this window and select Stack in the navigation.",
  education: "Explore Education: close this window and select Education in the navigation.",
  contact: "Say hello: kennethbitun344@gmail.com",
};

export default function PortfolioTerminal() {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState("");
  const [lines, setLines] = useState<Line[]>([]);
  const [playing, setPlaying] = useState(false);
  const [target, setTarget] = useState(1);
  const [message, setMessage] = useState("");

  function run(raw: string) {
    const command = raw.trim().toLowerCase();
    if (!command) return;
    setValue("");
    if (command === "clear" || command === "cls") { setLines([]); return; }
    if (command === "game") {
      setTarget(Math.floor(Math.random() * 9) + 1);
      setPlaying(true);
      setMessage("Pick a number from 1 to 9.");
      setLines(previous => [...previous, { command, output: "Number hunt started below. Good luck!" }]);
      return;
    }
    setLines(previous => [...previous, { command, output: answers[command] ?? "Unknown command. Type help to see what you can try." }]);
  }

  return <>
    <button className="terminal-trigger" type="button" onClick={() => { dialog.current?.showModal(); input.current?.focus(); }}><FiTerminal aria-hidden="true" />Terminal</button>
    <dialog ref={dialog} className="terminal-dialog" aria-labelledby="terminal-title" onKeyDown={event => {
      event.stopPropagation();
      if (event.key === "Tab") {
        const controls = Array.from(dialog.current?.querySelectorAll<HTMLElement>("button, input, a[href]") ?? []);
        const first = controls[0]; const last = controls.at(-1);
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
        if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      }
    }}>
      <div className="terminal-top"><div><FiTerminal aria-hidden="true" /><h2 id="terminal-title">Command Prompt — Kenneth</h2></div><button type="button" aria-label="Close terminal" onClick={() => dialog.current?.close()}><FiX aria-hidden="true" /></button></div>
      <div className="terminal-body">
        <p className="terminal-welcome">Kenneth’s portfolio [Interactive console] — not a system shell. Type <strong>help</strong> to explore or <strong>game</strong> for a quick break.</p>
        <div className="terminal-history" aria-live="polite">{lines.map((line, index) => <div key={index}><p><span aria-hidden="true">C:\Kenneth&gt; </span>{line.command}</p><p>{line.output}</p></div>)}</div>
        <form onSubmit={event => { event.preventDefault(); run(value); }} className="terminal-input"><label htmlFor="terminal-command">C:\Kenneth&gt; <span className="sr-only">Terminal command</span></label><input ref={input} id="terminal-command" value={value} onChange={event => setValue(event.target.value)} autoComplete="off" spellCheck={false} placeholder="Type a command…" /><button type="submit">Run</button></form>
        {playing && <div className="number-game"><div className="game-heading"><strong>Number hunt</strong><button type="button" onClick={() => setPlaying(false)}>Close game</button></div><p aria-live="polite">{message}</p><div className="number-grid">{Array.from({ length: 9 }, (_, index) => index + 1).map(number => <button type="button" key={number} onClick={() => setMessage(number === target ? "You found it! Type game to play again." : number < target ? "Too low — try a higher number." : "Too high — try a lower number.")}>{number}</button>)}</div></div>}
      </div>
    </dialog>
  </>;
}
