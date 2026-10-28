"use client";

import { useEffect, useRef, useState } from "react";
import { FiTerminal, FiX } from "react-icons/fi";
import { terminalCommands, terminalHelp } from "@/data/terminal";

type Line = { command: string; output: string };

export default function PortfolioTerminal() {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const [value, setValue] = useState("");
  const [lines, setLines] = useState<Line[]>([]);
  const [history, setHistory] = useState<string[]>([]);
  const historyIndex = useRef(-1);
  const draft = useRef("");
  const [playing, setPlaying] = useState(false);
  const [won, setWon] = useState(false);
  const [target, setTarget] = useState(1);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (body.current) body.current.scrollTop = body.current.scrollHeight;
  }, [lines, playing]);

  function run(raw: string) {
    const entered = raw.trim();
    if (!entered) return;
    const command = entered.toLowerCase().replace(/^\//, "");
    setValue("");
    setHistory(previous => [...previous, entered]);
    historyIndex.current = -1;
    draft.current = "";
    if (command === "clear" || command === "cls") { setLines([]); return; }
    if (command === "exit") { dialog.current?.close(); return; }
    if (command === "game") {
      setTarget(Math.floor(Math.random() * 9) + 1);
      setPlaying(true);
      setWon(false);
      setMessage("Pick a number from 1 to 9.");
    }
    const output = command === "help" ? terminalHelp : command === "game" ? "Number hunt started below." : terminalCommands.find(entry => entry.name === command)?.answer ?? `'${entered}' is not recognized as a portfolio command.\nType /help for available commands.`;
    setLines(previous => [...previous, { command: entered, output }]);
    input.current?.focus();
  }

  return <>
    <button ref={trigger} className="terminal-trigger" type="button" onClick={() => { dialog.current?.showModal(); input.current?.focus(); }}><FiTerminal aria-hidden="true" />Terminal</button>
    <dialog ref={dialog} className="terminal-dialog" aria-labelledby="terminal-title" onClose={() => trigger.current?.focus({ preventScroll: true })} onKeyDown={event => {
      event.stopPropagation();
      if (event.key === "Tab") {
        const controls = Array.from(dialog.current?.querySelectorAll<HTMLElement>("button:not(:disabled), input, a[href]") ?? []);
        const first = controls[0]; const last = controls.at(-1);
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
        if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      }
    }}>
      <div className="terminal-top"><div><FiTerminal aria-hidden="true" /><h2 id="terminal-title">Command Prompt — Kenneth</h2></div><button type="button" aria-label="Close terminal" onClick={() => dialog.current?.close()}><FiX aria-hidden="true" /></button></div>
      <div ref={body} className="terminal-body">
        <div className="terminal-welcome"><p>Type /help for commands about me.</p></div>
        <div className="terminal-history" role="log" aria-label="Command history" aria-live="polite" aria-relevant="additions">{lines.map((line, index) => <div key={index}><p><span aria-hidden="true">C:\Kenneth&gt; </span>{line.command}</p><p className="terminal-output">{line.output}</p></div>)}</div>
        <form onSubmit={event => { event.preventDefault(); run(value); }} className="terminal-input">
          <label htmlFor="terminal-command"><span aria-hidden="true">C:\Kenneth&gt;</span><span className="sr-only">Terminal command</span></label>
          <input ref={input} id="terminal-command" value={value} onChange={event => { setValue(event.target.value); historyIndex.current = -1; }} onKeyDown={event => {
            if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
            event.preventDefault();
            if (!history.length) return;
            if (event.key === "ArrowUp") {
              if (historyIndex.current === -1) draft.current = value;
              historyIndex.current = Math.min(historyIndex.current + 1, history.length - 1);
            } else historyIndex.current = Math.max(historyIndex.current - 1, -1);
            setValue(historyIndex.current === -1 ? draft.current : history[history.length - 1 - historyIndex.current]);
          }} autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false} enterKeyHint="send" />
        </form>
        {playing && <div className="number-game"><div className="game-heading"><strong>Number hunt</strong><button type="button" onClick={() => { setPlaying(false); input.current?.focus(); }}>Close game</button></div><p aria-live="polite">{message}</p><div className="number-grid">{Array.from({ length: 9 }, (_, index) => index + 1).map(number => <button type="button" disabled={won} key={number} onClick={() => {
          if (number === target) { setWon(true); setMessage("You found it! Run /game to play again."); }
          else setMessage(number < target ? "Too low — try a higher number." : "Too high — try a lower number.");
        }}>{number}</button>)}</div></div>}
      </div>
    </dialog>
  </>;
}
