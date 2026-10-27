"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { FormEvent, KeyboardEvent } from "react";
import { contactLinks, featuredProjects, skillGroups } from "@/data/portfolio";
import styles from "./PortfolioTerminal.module.css";

const commands = ["help", "projects", "experience", "stack", "education", "certifications", "contact"] as const;
type Command = (typeof commands)[number];
type Reply = { lines: string[]; target?: string; linkLabel?: string };
type Entry = Reply & { id: number; command: string };

// Exact local lookups only: no shell, code execution, AI, or network requests.
function getReply(command: Command): Reply {
  switch (command) {
    case "help":
      return { lines: ["Choose projects, experience, stack, education, certifications, or contact. This index only navigates the page."], target: "work", linkLabel: "Explore projects" };
    case "projects":
      return { lines: [featuredProjects.map(project => project.title).join(", ") + ". Read the project briefs and available evidence."], target: "work", linkLabel: "Explore projects" };
    case "experience":
      return { lines: ["No verified employment or freelance history supplied. Project work is listed separately."], target: "experience", linkLabel: "View experience" };
    case "education":
      return { lines: ["Institution, program, and dates have not yet been supplied."], target: "education", linkLabel: "View education" };
    case "certifications":
      return { lines: ["No verified credentials supplied."], target: "certifications", linkLabel: "View certifications" };
    case "stack":
      return { lines: [skillGroups.find(group => group.id === "frontend")!.documentedSkills.slice(0, 3).join(", ") + " are used in this portfolio."], target: "stack", linkLabel: "Explore the stack" };
    case "contact":
      return { lines: ["Available verified destinations: " + contactLinks.map(link => link.label).join(", ") + ". Contact links stay visible while you browse."], target: "contact", linkLabel: "Find contact links" };
  }
}

export default function PortfolioTerminal() {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [entries, setEntries] = useState<Entry[]>([{ ...getReply("help"), id: -1, command: "help" }]);
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number | null>(null);
  const [status, setStatus] = useState("");
  const draft = useRef("");
  const nextId = useRef(0);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const outputRef = useRef<HTMLDivElement>(null);
  const hasToggled = useRef(false);

  useEffect(() => {
    if (open && hasToggled.current) inputRef.current?.focus({ preventScroll: true });
  }, [open]);

  useEffect(() => {
    if (open && outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }
  }, [entries, open]);

  function close() {
    setOpen(false);
    toggleRef.current?.focus({ preventScroll: true });
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    run(input);
  }

  function run(value: string) {
    const raw = value.trim();
    if (!raw) return;
    const command = raw.toLowerCase();
    setHistory(previous => [...previous, raw].slice(-50));
    setHistoryIndex(null);
    draft.current = "";
    setInput("");
    const reply = commands.includes(command as Command)
      ? getReply(command as Command)
      : { lines: [`“${raw}” is not in this index. Choose a suggested command below. Nothing is executed.`], target: "work", linkLabel: "Explore selected work instead" };
    setEntries([{ ...reply, command: raw, id: nextId.current++ }]);
    setStatus(`${raw}: ${reply.lines.join(" ")}`);
    inputRef.current?.focus({ preventScroll: true });
  }

  function recall(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing || (event.key !== "ArrowUp" && event.key !== "ArrowDown") || !history.length) return;
    event.preventDefault();
    if (event.key === "ArrowUp") {
      if (historyIndex === null) draft.current = input;
      const index = Math.max(0, (historyIndex ?? history.length) - 1);
      setHistoryIndex(index);
      setInput(history[index]);
    } else if (historyIndex !== null) {
      const index = historyIndex + 1;
      setHistoryIndex(index < history.length ? index : null);
      setInput(index < history.length ? history[index] : draft.current);
    }
  }

  return (
    <div className={styles.terminal} onKeyDown={event => {
      if (open && event.key === "Escape" && !event.nativeEvent.isComposing) {
        event.preventDefault();
        event.stopPropagation();
        close();
      }
    }}>
      <h2 className={styles.heading}>
        <button ref={toggleRef} type="button" className={styles.toggle} aria-expanded={open} aria-controls={`${id}-panel`} onClick={() => { hasToggled.current = true; if (open) close(); else setOpen(true); }}>
          <span>Portfolio Index</span>
          <span className={styles.toggleHint}>{open ? "Close" : "Open"}<span aria-hidden="true"> {open ? "−" : "+"}</span></span>
        </button>
      </h2>
      <div id={`${id}-panel`} className={styles.panel} hidden={!open}>
        <p id={`${id}-instructions`} className={styles.instructions}>A local shortcut to this page. Choose a route or run a command.</p>
        <div className={styles.workspace}>
          <nav className={styles.routes} aria-label="Portfolio Index routes">
            <p className={styles.label}>Routes</p>
            {[ ["projects", "Projects", "work"], ["experience", "Experience", "experience"], ["stack", "Stack", "stack"], ["education", "Education", "education"], ["certifications", "Credentials", "certifications"], ["contact", "Contact", "contact"] ].map(([command, label, target]) => (
              <a className={styles.route} href={`#${target}`} key={command}><code>{command}</code><span aria-hidden="true">→</span><span>{label}</span></a>
            ))}
          </nav>
        <div ref={outputRef} className={styles.output}>
          <p className={styles.label}>Output</p>
          {entries.map(entry => (
            <div className={styles.entry} key={entry.id}>
              <p className={styles.command}><span aria-hidden="true">&gt; </span><span className={styles.srOnly}>Command: </span>{entry.command}</p>
              {entry.lines.map((line, index) => <p key={index}>{line}</p>)}
              {entry.target ? <a className={styles.sectionLink} href={`#${entry.target}`}>{entry.linkLabel}</a> : null}
            </div>
          ))}
        </div>
        </div>
        <div className={styles.controls}>
        <form className={styles.form} onSubmit={submit}>
          <label htmlFor={`${id}-input`}>Portfolio command</label>
          <div className={styles.inputRow}>
          <span className={styles.prompt} aria-hidden="true">&gt;</span>
          <input ref={inputRef} id={`${id}-input`} name="portfolio-command" type="text" value={input} onChange={event => { setInput(event.target.value); setHistoryIndex(null); }} onKeyDown={recall} aria-describedby={`${id}-instructions`} autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false} maxLength={160} enterKeyHint="send" placeholder="Try help…" />
          <button type="submit" className={styles.run}>Run</button>
          </div>
        </form>
        <div className={styles.suggestions} role="group" aria-label="Suggested commands">
          {commands.map(command => <button type="button" key={command} onClick={() => run(command)} aria-pressed={entries[0]?.command === command}>{command}</button>)}
        </div>
        <p className={styles.keyboard}>↑ / ↓ command history · Escape closes the index. No shell or AI service.</p>
        </div>
        <p className={styles.srOnly} role="status" aria-live="polite" aria-atomic="true">{status}</p>
      </div>
    </div>
  );
}
