"use client";

import { useEffect, useRef, useState } from "react";
import { FiTerminal, FiX } from "react-icons/fi";
import { terminalCommands, terminalHelp } from "@/data/terminal";

type Line = { command: string; output: string };

const terminalButton = "min-h-11 rounded-none border border-[#53666f] bg-transparent px-3 py-1.5 text-inherit hover:bg-[#34464f] focus-visible:outline-[#ccc]";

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
    <button ref={trigger} className="terminal-trigger flex min-h-11 items-center gap-2.5 border-0 bg-transparent px-2 py-1.5 text-left text-[12px] text-ink hover:underline tablet:min-h-12 tablet:w-full tablet:justify-start tablet:gap-3 tablet:rounded-none tablet:p-2 tablet:text-[14px]" type="button" onClick={() => { dialog.current?.showModal(); input.current?.focus(); }}><FiTerminal aria-hidden="true" className="size-[15px] shrink-0 tablet:size-4" />Terminal</button>
    <dialog ref={dialog} className="terminal-dialog fixed inset-0 m-auto max-h-[80dvh] w-[min(760px,calc(100vw_-_32px))] overflow-hidden rounded-none border border-[#405056] bg-[#0c0c0c] p-0 font-mono text-[#ccc] shadow-[0_28px_90px_#0006] backdrop:bg-[#0006]" aria-labelledby="terminal-title" onClose={() => trigger.current?.focus({ preventScroll: true })} onKeyDown={event => {
      event.stopPropagation();
      if (event.key === "Tab") {
        const controls = Array.from(dialog.current?.querySelectorAll<HTMLElement>("button:not(:disabled), input, a[href]") ?? []);
        const first = controls[0]; const last = controls.at(-1);
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
        if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      }
    }}>
      <div className="terminal-top sticky top-0 z-1 flex items-center justify-between border-b border-[#405056] bg-[#f3f3f3] pl-3 text-[#151515]"><div className="flex items-center gap-2.5"><FiTerminal aria-hidden="true" className="size-4 shrink-0" /><h2 id="terminal-title" className="text-[13px] font-normal [font-family:Arial,sans-serif]">Command Prompt — Kenneth</h2></div><button type="button" className="grid min-h-11 min-w-11 place-items-center rounded-none border-0 bg-transparent px-3 py-1.5 text-[13px] text-inherit hover:bg-[#c42b1c] hover:text-white focus-visible:outline-[#ccc]" aria-label="Close terminal" onClick={() => dialog.current?.close()}><FiX aria-hidden="true" className="size-[15px] shrink-0 tablet:size-4" /></button></div>
      <div ref={body} className="terminal-body flex max-h-[calc(80dvh_-_45px)] min-h-[300px] flex-col overflow-y-auto p-4 text-[14px] leading-[1.5]">
        <div className="terminal-welcome text-[#ccc]"><p>Type /help for commands about me.</p></div>
        <div className="terminal-history" role="log" aria-label="Command history" aria-live="polite" aria-relevant="additions">{lines.map((line, index) => <div key={index} className="mt-4 wrap-anywhere"><p><span aria-hidden="true">C:\Kenneth&gt; </span>{line.command}</p><p className="terminal-output whitespace-pre-wrap wrap-anywhere">{line.output}</p></div>)}</div>
        <form onSubmit={event => { event.preventDefault(); run(value); }} className="terminal-input group/terminal-input order-1 mt-5 flex shrink-0 items-center gap-1">
          <label htmlFor="terminal-command" className="text-[14px] whitespace-nowrap text-[#ccc] group-focus-within/terminal-input:text-white"><span aria-hidden="true">C:\Kenneth&gt;</span><span className="sr-only">Terminal command</span></label>
          <input ref={input} id="terminal-command" className="min-h-11 w-0 min-w-0 flex-1 rounded-none border-0 bg-transparent p-0 text-[#ccc] caret-[#ccc] focus-visible:outline-none" value={value} onChange={event => { setValue(event.target.value); historyIndex.current = -1; }} onKeyDown={event => {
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
        {playing && <div className="number-game mt-6 rounded-none border border-[#53666f] p-4"><div className="game-heading flex items-center justify-between gap-3"><strong>Number hunt</strong><button type="button" className={`${terminalButton} text-[13px]`} onClick={() => { setPlaying(false); input.current?.focus(); }}>Close game</button></div><p className="mt-3" aria-live="polite">{message}</p><div className="number-grid mt-4 grid grid-cols-3 gap-2">{Array.from({ length: 9 }, (_, index) => index + 1).map(number => <button type="button" className={`${terminalButton} text-[18px]`} disabled={won} key={number} onClick={() => {
          if (number === target) { setWon(true); setMessage("You found it! Run /game to play again."); }
          else setMessage(number < target ? "Too low — try a higher number." : "Too high — try a lower number.");
        }}>{number}</button>)}</div></div>}
      </div>
    </dialog>
  </>;
}
