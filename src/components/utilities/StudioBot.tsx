"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent, type PointerEvent, type ReactNode } from "react";
import { FiActivity, FiChevronDown, FiChevronUp, FiEdit, FiSend } from "react-icons/fi";
import { cell, lookCell, spriteRows } from "@/lib/studio-bot-sprite";
import { placeStudioBot, type Point } from "@/lib/studio-bot-position";
import styles from "@/styles/studio-bot.module.css";

type Mode = "idle" | "waiting" | "thinking" | "review" | "error";
type Run = "runRight" | "runLeft";
type Animation = Mode | Run;
type Reply = { heading: string; answer: string; source?: string; label?: string };
type Drag = { id: number; start: Point; origin: Point; moved: boolean };
const positionKey = "studio-bot-position-v1";
const topics = new Map([
  ["https://foodcastt.vercel.app/", ["About FOODCAST", "View project"]],
  ["/#projects", ["Portfolio projects", "View projects"]],
  ["/#education", ["Education", "View education"]],
  ["/#connect", ["Contact Kenneth", "View contact"]],
  ["/#home", ["About Kenneth", "View introduction"]],
]);

const frameMs = { idle: 180, waiting: 170, thinking: 140, review: 130, error: 120, runLeft: 90, runRight: 90 };

function Sprite({ mode, paused, gaze, onFinish }: { mode: Animation; paused: boolean; gaze: number | null; onFinish: () => void }) {
  const [index, setIndex] = useState(0);
  const [still, setStill] = useState(false);
  const frames = spriteRows[mode];
  const loop = mode !== "review" && mode !== "error";
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let timer: ReturnType<typeof setTimeout>;
    function schedule() {
      clearTimeout(timer);
      const setting = document.documentElement.dataset.motion;
      const reduced = setting === "reduce" || (setting !== "full" && motion.matches);
      if (document.hidden || paused || (reduced && loop)) return;
      timer = setTimeout(() => {
        if (!loop && (reduced || index + 1 === frames.length)) onFinish();
        else setIndex((index + 1) % frames.length);
      }, frameMs[mode]);
    }
    const update = () => {
      const setting = document.documentElement.dataset.motion;
      setStill(setting === "reduce" || (setting !== "full" && motion.matches));
      schedule();
    };
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-motion"] });
    motion.addEventListener("change", update);
    document.addEventListener("visibilitychange", schedule);
    const initial = requestAnimationFrame(update);
    return () => {
      cancelAnimationFrame(initial); clearTimeout(timer); observer.disconnect();
      motion.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", schedule);
    };
  }, [frames, index, loop, mode, onFinish, paused]);
  const frame = !still && !paused && mode === "idle" && gaze !== null
    ? lookCell(gaze)
    : frames[still || paused ? 0 : index];
  return <span className={styles.sprite} aria-hidden="true" style={{ width: cell.width, height: cell.height, backgroundImage: "url(/studio-bot/pixel-terminal.png)", backgroundPosition: `${-frame.x}px ${-frame.y}px` }} />;
}

function Tool({ label, children, onClick, expanded, unavailable, controls }: { label: string; children: ReactNode; onClick: () => void; expanded?: boolean; unavailable?: boolean; controls?: string }) {
  return <button type="button" className={styles.tool} aria-label={label} aria-expanded={expanded} aria-controls={controls} aria-disabled={unavailable || undefined} onClick={unavailable ? undefined : onClick}>
    {children}<span className={styles.tooltip} aria-hidden="true">{label}</span>
  </button>;
}

export default function StudioBot() {
  const [mode, setMode] = useState<Mode>("idle");
  const [question, setQuestion] = useState("");
  const [reply, setReply] = useState<Reply | null>(null);
  const [inputOpen, setInputOpen] = useState(false);
  const [gaze, setGaze] = useState<number | null>(null);
  const [run, setRun] = useState<Run | null>(null);
  const [collapsed, setCollapsed] = useState(false);
  const [notice, setNotice] = useState("");
  const widget = useRef<HTMLElement>(null);
  const handle = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const request = useRef<AbortController | null>(null);
  const speech = useRef<SpeechSynthesisUtterance | null>(null);
  const drag = useRef<Drag | null>(null);
  const suppressClick = useRef(false);
  const anchor = useRef<Point | null>(null);
  const finish = useCallback(() => setMode("idle"), []);
  const stopReading = useCallback(() => {
    if (!speech.current) return;
    speech.current = null;
    window.speechSynthesis.cancel();
  }, []);

  const setPosition = useCallback((point?: Point) => {
    const node = widget.current;
    if (!node) return;
    const vv = window.visualViewport;
    const width = vv?.width ?? document.documentElement.clientWidth, height = vv?.height ?? innerHeight;
    const left = vv?.offsetLeft ?? 0, top = vv?.offsetTop ?? 0;
    const viewport = { left, top, right: left + width, bottom: top + height };
    node.style.setProperty("--visible-width", `${width}px`);
    node.style.setProperty("--visible-height", `${height}px`);
    const music = document.querySelector("[data-music-trigger]")?.getBoundingClientRect();
    const size = node.getBoundingClientRect();
    const target = point ?? anchor.current ?? { x: viewport.right - size.width - 16, y: (music?.top ?? viewport.bottom) - size.height - 16 };
    const next = placeStudioBot(target, size.width, size.height, viewport, music);
    node.style.right = "auto";
    node.style.bottom = "auto";
    node.style.left = `${next.x}px`;
    node.style.top = `${next.y}px`;
    return next;
  }, []);

  useEffect(() => {
    const node = widget.current;
    if (!node) return;
    try {
      const saved = JSON.parse(localStorage.getItem(positionKey) ?? "null");
      if (saved && Number.isFinite(saved.x) && Number.isFinite(saved.y)) anchor.current = saved;
    } catch { /* Invalid or inaccessible storage does not prevent dragging. */ }
    const layout = () => { setPosition(); };
    const observer = new ResizeObserver(layout);
    observer.observe(node);
    const look = (event: globalThis.PointerEvent) => {
      const sprite = handle.current;
      if (!sprite || event.pointerType !== "mouse") return;
      const rect = sprite.getBoundingClientRect();
      const x = event.clientX - rect.left - rect.width / 2, y = event.clientY - rect.top - rect.height / 2;
      const distance = Math.hypot(x, y);
      setGaze(!drag.current?.moved && distance >= 12 && distance < 150
        ? (Math.round(Math.atan2(x, -y) * 8 / Math.PI) + 16) % 16
        : null);
    };
    const reset = () => setGaze(null);
    layout();
    window.addEventListener("resize", layout);
    window.visualViewport?.addEventListener("resize", layout);
    window.visualViewport?.addEventListener("scroll", layout);
    window.addEventListener("pointermove", look, { passive: true });
    document.documentElement.addEventListener("pointerleave", reset);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", layout);
      window.visualViewport?.removeEventListener("resize", layout);
      window.visualViewport?.removeEventListener("scroll", layout);
      window.removeEventListener("pointermove", look);
      document.documentElement.removeEventListener("pointerleave", reset);
      request.current?.abort();
      stopReading();
    };
  }, [setPosition, stopReading]);

  function pointerDown(event: PointerEvent<HTMLButtonElement>) {
    if (!event.isPrimary || event.button !== 0 || !widget.current) return;
    event.stopPropagation();
    const rect = widget.current.getBoundingClientRect();
    suppressClick.current = false;
    drag.current = { id: event.pointerId, start: { x: event.clientX, y: event.clientY }, origin: { x: rect.left, y: rect.top }, moved: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function pointerMove(event: PointerEvent<HTMLButtonElement>) {
    const active = drag.current;
    if (!active || active.id !== event.pointerId) return;
    event.stopPropagation();
    const dx = event.clientX - active.start.x, dy = event.clientY - active.start.y;
    if (!active.moved && Math.hypot(dx, dy) < 5) return;
    active.moved = true;
    event.currentTarget.dataset.dragging = "true";
    setGaze(null);
    const next = setPosition({ x: active.origin.x + dx, y: active.origin.y + dy });
    if (!next) return;
    const previousX = anchor.current?.x ?? active.origin.x;
    if (next.x !== previousX) setRun(next.x > previousX ? "runRight" : "runLeft");
    anchor.current = next;
  }
  function endDrag(event: PointerEvent<HTMLButtonElement>) {
    if (drag.current?.id !== event.pointerId) return;
    event.stopPropagation();
    suppressClick.current = drag.current.moved;
    drag.current = null;
    setRun(null);
    delete event.currentTarget.dataset.dragging;
    if (suppressClick.current && anchor.current) {
      try { localStorage.setItem(positionKey, JSON.stringify(anchor.current)); } catch { /* Drag still works without storage. */ }
    }
  }
  function ask() {
    setCollapsed(false);
    setInputOpen(true);
    requestAnimationFrame(() => input.current?.focus({ preventScroll: true }));
  }
  function toggleCollapse() {
    if (collapsed) { setCollapsed(false); return; }
    setCollapsed(true);
    setInputOpen(false);
    stopReading();
  }
  function readReply() {
    if (!reply) return;
    if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) {
      setNotice("Read aloud isn’t supported in this browser.");
      return;
    }
    stopReading();
    const next = new SpeechSynthesisUtterance(reply.answer);
    speech.current = next;
    next.onend = () => { if (speech.current === next) speech.current = null; };
    next.onerror = event => {
      if (speech.current !== next) return;
      speech.current = null;
      if (event.error !== "canceled" && event.error !== "interrupted") setNotice("Couldn’t read this reply aloud.");
    };
    setNotice("");
    window.speechSynthesis.speak(next);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = question.trim();
    if (!value || request.current) return;
    const controller = new AbortController();
    request.current = controller;
    stopReading();
    setNotice(""); setReply(null); setMode("thinking");
    const timeout = window.setTimeout(() => controller.abort("timeout"), 12000);
    try {
      const response = await fetch("/api/portfolio-assistant", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question: value }), signal: controller.signal });
      const data = await response.json();
      if (controller.signal.aborted) throw controller.signal.reason;
      if (!response.ok || typeof data?.answer !== "string" || !data.answer.trim()) throw new Error("No assistant reply");
      const topic = topics.get(data.source);
      const heading = /\bfoodcast\b/i.test(value) ? "About FOODCAST" : topic?.[0] ?? "Studio Bot reply";
      setReply({ heading, answer: data.answer, source: topic ? data.source : undefined, label: topic?.[1] });
      setQuestion(""); setMode("review");
    } catch {
      if (!controller.signal.aborted || controller.signal.reason === "timeout") {
        setReply({ heading: "Couldn’t load a reply", answer: "Please try again." });
        setMode("error");
      }
    } finally {
      clearTimeout(timeout);
      if (request.current === controller) request.current = null;
    }
  }

  const thinking = mode === "thinking";
  const spriteMode = run ?? (mode === "idle" && inputOpen && !reply && gaze === null ? "waiting" : mode);
  return (
    <aside ref={widget} className={styles.widget} aria-label="Studio Bot" onKeyDown={event => {
      if (event.key !== "Escape" || (!inputOpen && !reply)) return;
      event.stopPropagation();
      if (inputOpen) setInputOpen(false);
      else { stopReading(); setReply(null); }
      handle.current?.focus({ preventScroll: true });
    }}>
      <button ref={handle} type="button" className={styles.spriteButton} aria-label="Ask Studio Bot (drag to move)" aria-expanded={inputOpen} aria-controls="studio-bot-form" onClick={event => {
        if (event.detail !== 0 && suppressClick.current) { suppressClick.current = false; return; }
        ask();
      }} onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={endDrag} onPointerCancel={endDrag} onLostPointerCapture={endDrag}>
        <Sprite key={spriteMode} mode={spriteMode} paused={collapsed && (mode === "idle" || thinking)} gaze={gaze} onFinish={finish} />
        {thinking && <span className={styles.thinkingDot} aria-hidden="true" />}
      </button>
      <div className={styles.toolbar} role="group" aria-label="Studio Bot controls">
        <Tool label="Ask a question" expanded={inputOpen} controls="studio-bot-form" onClick={ask}><FiEdit aria-hidden="true" /></Tool>
        <Tool label="Read reply aloud" unavailable={!reply || collapsed} onClick={readReply}><FiActivity aria-hidden="true" /></Tool>
        <span className={styles.separator} aria-hidden="true" />
        <Tool label={collapsed ? "Expand Studio Bot" : "Collapse Studio Bot"} expanded={!collapsed} onClick={toggleCollapse}>{collapsed ? <FiChevronUp aria-hidden="true" /> : <FiChevronDown aria-hidden="true" />}</Tool>
      </div>
      <form id="studio-bot-form" className={styles.form} hidden={!inputOpen} onSubmit={submit}>
        <label className="sr-only" htmlFor="studio-bot-question">Your question</label>
        <input ref={input} id="studio-bot-question" value={question} onChange={event => setQuestion(event.target.value)} maxLength={500} placeholder="Ask about my work…" />
        <button type="submit" aria-label="Send question" disabled={thinking || !question.trim()}><FiSend aria-hidden="true" /></button>
      </form>
      <div className={styles.response} role="status">
        {thinking && <span className="sr-only">Thinking…</span>}
        {!collapsed && reply && <div className={styles.replyCard}>
          <h2>{reply.heading}</h2><p>{reply.answer}</p>
          {reply.source && <a href={reply.source}>{reply.label}</a>}
          {notice && <p>{notice}</p>}
        </div>}
      </div>
    </aside>
  );
}
