"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { FiVolume2, FiVolumeX } from "react-icons/fi";
import { ANSI_60_ROWS } from "@/lib/keyboard-layout";
import type { LeaderboardEntry } from "@/app/api/typing/leaderboard/route";

import styles from "@/styles/leaderboard.module.css";
import { MAX_WORD_LENGTH, RANKED_SECONDS, scoreTyping } from "@/lib/typing-score";
import { getRandomWords } from "@/lib/word-bank";

type Mode = "ranked" | "practice";
const duration = RANKED_SECONDS * 1000;

type Period = "weekly" | "alltime";
type Scores = { status: "ready"; entries: LeaderboardEntry[] } | { status: "loading" | "unavailable" };
const periods = [["weekly", "Weekly"], ["alltime", "All time"]] as const;
const keys = new Map(ANSI_60_ROWS.flat().map(key => [key.code, key]));

function revealCaret(passage: HTMLDivElement | null, caret: HTMLSpanElement | null) {
  if (!passage || !caret) return;
  const top = caret.getBoundingClientRect().top - passage.getBoundingClientRect().top + passage.scrollTop;
  const bottom = top + caret.getBoundingClientRect().height;
  if (bottom > passage.scrollTop + passage.clientHeight) passage.scrollTop = bottom - passage.clientHeight;
  else if (top < passage.scrollTop) passage.scrollTop = top;
}

function playClick(context: AudioContext, large: boolean) {
  const rate = context.sampleRate;
  const buffer = context.createBuffer(1, Math.round(rate * 0.038), rate);
  const samples = buffer.getChannelData(0);
  const pitch = large ? 185 : 300;
  let previous = 0;
  for (let i = 0; i < samples.length; i++) {
    const t = i / rate;
    const noise = Math.random() * 2 - 1;
    const snap = (noise - previous) * Math.exp(-t * 540) * 0.21;
    const thud = Math.sin(2 * Math.PI * pitch * t * (1 - 7 * t)) * Math.exp(-t * 175) * 0.28;
    samples[i] = (snap + thud) * Math.min(i / 7, 1);
    previous = noise;
  }
  const source = context.createBufferSource();
  source.buffer = buffer;
  source.connect(context.destination);
  source.onended = () => source.disconnect();
  source.start();
}

interface LeaderboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  triggerRef?: React.RefObject<HTMLButtonElement | null>;
}

export default function LeaderboardModal({ isOpen, onClose, triggerRef }: LeaderboardModalProps) {
  if (!isOpen || typeof document === "undefined") return null;
  return createPortal(<Leaderboard onClose={onClose} triggerRef={triggerRef} />, document.body);
}

function Leaderboard({ onClose, triggerRef }: Omit<LeaderboardModalProps, "isOpen">) {
  const [view, setView] = useState<"test" | "leaderboard">("test");
  const [mode, setMode] = useState<Mode>("ranked");
  const [attempt, setAttempt] = useState(0);
  const [words, setWords] = useState<string[]>([]);
  const [challenge, setChallenge] = useState<string | null>(null);
  const [offline, setOffline] = useState(false);
  const [text, setText] = useState("");
  const [started, setStarted] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [finished, setFinished] = useState(false);
  const [nickname, setNickname] = useState("");
  const [posting, setPosting] = useState(false);
  const [posted, setPosted] = useState(false);
  const [postError, setPostError] = useState("");
  const [shift, setShift] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const passage = useRef<HTMLDivElement>(null);
  const cursor = useRef<HTMLSpanElement>(null);
  const resultHeading = useRef<HTMLHeadingElement>(null);
  const publish = useRef<AbortController | null>(null);
  const requestFocus = useRef(true);
  const [keepPrivate, setKeepPrivate] = useState(false);
  const [period, setPeriod] = useState<Period>("weekly");
  const [scores, setScores] = useState<Scores>({ status: "loading" });
  const [sound, setSound] = useState(false);
  const [physical, setPhysical] = useState<Set<string>>(new Set());
  const [touch, setTouch] = useState<Map<number, string>>(new Map());
  const dialogRef = useRef<HTMLDialogElement>(null);
  const audio = useRef<AudioContext | null>(null);
  const titleId = useId();
  const tabsId = useId();
  const panelId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const trigger = triggerRef?.current;
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.showModal();
    document.dispatchEvent(new Event("typing-landscape-change"));
    return () => {
      dialog.close();
      document.dispatchEvent(new Event("typing-landscape-change"));
      document.body.style.overflow = overflow;
      if (trigger?.getClientRects().length) trigger.focus({ preventScroll: true });
      else if (previous instanceof HTMLElement) previous.focus({ preventScroll: true });
      if (audio.current) void audio.current.close().catch(() => {});
      audio.current = null;
    };
  }, [triggerRef]);

  useEffect(() => {
    const controller = new AbortController();
    if (mode === "ranked") void (async () => {
      try {
        const response = await fetch("/api/typing/challenge", { cache: "no-store", signal: AbortSignal.any([controller.signal, AbortSignal.timeout(8000)]) });
        if (!response.ok) throw new Error();
        const data = await response.json();
        if (typeof data.challengeId !== "string" || !Array.isArray(data.words) || !data.words.length || data.targetDurationSec !== RANKED_SECONDS) throw new Error();
        if (!controller.signal.aborted) { setChallenge(data.challengeId); setWords(data.words); }
      } catch {
        if (!controller.signal.aborted) { setOffline(true); setMode("practice"); setWords(getRandomWords(55)); }
      }
    })();
    return () => controller.abort();
  }, [attempt, mode]);

  useEffect(() => () => publish.current?.abort(), []);

  useEffect(() => {
    if (started === null || finished) return;
    const timer = setInterval(() => {
      const time = performance.now() - started;
      if (mode === "ranked" && time >= duration) { setElapsed(duration); setFinished(true); }
      else setElapsed(time);
    }, 100);
    return () => clearInterval(timer);
  }, [started, finished, mode]);

  useLayoutEffect(() => {
    if (words.length && view === "test" && !finished && requestFocus.current) {
      requestFocus.current = false;
      if (matchMedia("(pointer: fine)").matches) input.current?.focus({ preventScroll: true });
    }
  }, [words, view, finished]);

  const hasPassage = view === "test" && !finished && words.length > 0;
  useLayoutEffect(() => {
    const parent = passage.current;
    if (!hasPassage || !parent) return;
    const observer = new ResizeObserver(() => revealCaret(parent, cursor.current));
    observer.observe(parent);
    return () => observer.disconnect();
  }, [hasPassage]);

  useLayoutEffect(() => { revealCaret(passage.current, cursor.current); }, [text, words, hasPassage]);

  useEffect(() => { if (finished && view === "test") resultHeading.current?.focus({ preventScroll: true }); }, [finished, view]);

  useEffect(() => {
    if (view !== "leaderboard") return;
    const controller = new AbortController();
    void (async () => {
      try {
        const response = await fetch(`/api/typing/leaderboard?period=${period}`, { cache: "no-store", signal: controller.signal });
        if (!response.ok) throw new Error("Scores unavailable");
        const data = await response.json();
        if (!controller.signal.aborted) {
          setScores(!data.unavailable && Array.isArray(data.entries)
            ? { status: "ready", entries: data.entries }
            : { status: "unavailable" });
        }
      } catch {
        if (!controller.signal.aborted) setScores({ status: "unavailable" });
      }
    })();
    return () => controller.abort();
  }, [period, view]);

  useEffect(() => {
    const release = ({ code }: KeyboardEvent) => setPhysical(previous => {
      if (!previous.has(code)) return previous;
      const next = new Set(previous);
      next.delete(code);
      return next;
    });
    const reset = () => { setPhysical(new Set()); setTouch(new Map()); };
    window.addEventListener("keyup", release);
    window.addEventListener("blur", reset);
    return () => {
      window.removeEventListener("keyup", release);
      window.removeEventListener("blur", reset);
    };
  }, []);

  function restart(next: Mode = mode) {
    publish.current?.abort();
    requestFocus.current = true;
    setMode(next); setAttempt(value => value + 1); setChallenge(null);
    setWords(next === "practice" ? getRandomWords(55) : []);
    if (next === "ranked") setOffline(false);
    setText(""); setStarted(null); setElapsed(0); setFinished(false);
    setPosting(false); setPosted(false); setKeepPrivate(false); setPostError(""); setShift(false);
  }

  function updateText(value: string, now: number) {
    if (!words.length || finished) return;
    if (started !== null && mode === "ranked" && now - started >= duration) {
      setElapsed(duration); setFinished(true); return;
    }
    const next = value.replace(/[^\x20-\x7e]/g, "").trimStart().replace(/ +/g, " ");
    const parts = next.split(" ");
    if (parts.length > words.length || parts.some(word => word.length > MAX_WORD_LENGTH)) return;
    if (next && started === null) setStarted(now);
    if (mode === "practice" && parts.length >= words.length - 5) setWords([...words, ...getRandomWords(30)]);
    setText(next);
  }

  function typeKey(code: string, now: number) {
    if (code === "ShiftLeft" || code === "ShiftRight") { setShift(!shift); return; }
    const key = keys.get(code);
    const char = code === "Space" ? " " : key?.label.length === 1
      ? shift ? key.subLabel || key.label : key.label.toLowerCase() : "";
    if (code === "Backspace") updateText(text.slice(0, -1), now);
    else if (char) { updateText(text + char, now); setShift(false); }
    // Keep the native keyboard closed when using the on-screen caps on touch.
    if (matchMedia("(pointer: fine)").matches) input.current?.focus({ preventScroll: true });
  }

  const typed = text.split(" ");
  const metrics = scoreTyping(words, typed, finished ? duration : Math.max(1000, elapsed));

  async function postScore(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!challenge || posting || posted || !finished) return;
    const controller = new AbortController();
    publish.current = controller;
    setPosting(true); setPostError("");
    try {
      const response = await fetch("/api/typing/submit", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ challengeId: challenge, typedWords: typed, durationMs: duration, nickname, optInLeaderboard: true }),
        signal: AbortSignal.any([controller.signal, AbortSignal.timeout(8000)]),
      });
      const data = await response.json();
      if (!response.ok || !data.published) throw new Error(data.error || "Could not post this score.");
      setPosted(true);
    } catch (error) {
      if (!controller.signal.aborted) setPostError(error instanceof Error ? error.message : "Could not post this score.");
    } finally { if (!controller.signal.aborted) setPosting(false); }
  }

  function selectPeriod(next: Period) {
    if (next === period) return;
    setScores({ status: "loading" });
    setPeriod(next);
  }

  function toggleSound() {
    if (!sound && window.AudioContext) {
      try {
        audio.current ??= new AudioContext();
        void audio.current.resume().catch(() => {});
      } catch { /* The keyboard remains playable without Web Audio. */ }
    }
    setSound(!sound);
    if (matchMedia("(pointer: fine)").matches) input.current?.focus({ preventScroll: true });
  }

  function clickKey(code: string) {
    const context = audio.current;
    if (!sound || !context) return;
    const large = Boolean(keys.get(code)?.isLarge);
    if (context.state === "running") playClick(context, large);
    else if (context.state === "suspended") void context.resume().then(() => {
      if (audio.current === context && context.state === "running") playClick(context, large);
    }).catch(() => {});
  }

  function pressPhysical(event: ReactKeyboardEvent<HTMLDialogElement>) {
    const { code } = event;
    if (view !== "test" || event.defaultPrevented || event.repeat || event.nativeEvent.isComposing || !keys.has(code)) return;
    if (event.target !== input.current && !(event.target instanceof HTMLElement && event.target.dataset.code)) return;
    if ((event.altKey || event.metaKey || event.ctrlKey) && !/^(Alt|Meta|Control)(Left|Right)$/.test(code)) return;
    if ((code === "Space" || code === "Enter") && event.target instanceof HTMLButtonElement) return;
    setPhysical(previous => new Set(previous).add(code));
    clickKey(code);
  }

  function releasePointer(id: number) {
    setTouch(previous => {
      if (!previous.has(id)) return previous;
      const next = new Map(previous);
      next.delete(id);
      return next;
    });
  }

  const entries = scores.status === "ready" ? scores.entries : [];
  const pointerKeys = new Set(touch.values());
  const message = scores.status === "loading" ? "Loading scores…" : scores.status === "unavailable"
    ? "Leaderboard service temporarily unavailable." : "No scores recorded yet for this period.";

  return (
    <dialog ref={dialogRef} data-typing-dialog className={styles.dialog} aria-labelledby={titleId} onKeyDown={pressPhysical}
      onCancel={event => { event.preventDefault(); onClose(); }}>

      <div className={styles.content}>
        <header className={styles.top}>
          <span>Kenneth Bitun</span>
          <button type="button" onClick={onClose} className={styles.control}>Close <span className={styles.muted}>· Esc</span></button>
        </header>
        <div className={styles.column}>
          <h1 className={styles.title} id={titleId}>Typing Test</h1>
          <nav className={styles.views} aria-label="Typing views">
            <button type="button" aria-pressed={view === "test"} onClick={() => { if (view !== "test") { requestFocus.current = true; setView("test"); } }}>Test</button>
            <button type="button" aria-pressed={view === "leaderboard"} onClick={() => { if (view !== "leaderboard") { setScores({ status: "loading" }); setView("leaderboard"); } }}>Leaderboard</button>
          </nav>
          {view === "leaderboard" ? <>

          <div className={styles.tabs} role="tablist" aria-label="Score period">
            {periods.map(([value, label]) => (
              <button key={value} type="button" className="pixel-control pixel-tab" role="tab" id={`${tabsId}-${value}`} aria-controls={panelId}
                aria-selected={period === value} tabIndex={period === value ? 0 : -1} onClick={() => selectPeriod(value)}
                onKeyDown={event => {
                  if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
                  event.preventDefault();
                  const next = event.key === "Home" ? "weekly" : event.key === "End" ? "alltime" : value === "weekly" ? "alltime" : "weekly";
                  selectPeriod(next);
                  document.getElementById(`${tabsId}-${next}`)?.focus();
                }}>{label}</button>
            ))}
          </div>
          <section className={styles.rankings} id={panelId} role="tabpanel" aria-labelledby={`${tabsId}-${period}`}>
            <table className={styles.table} aria-label="Typing scores">
              <thead><tr><th scope="col">Rank</th><th scope="col">Player</th><th scope="col">WPM</th><th scope="col">Accuracy</th></tr></thead>
              <tbody>
                {entries.length ? entries.map((entry, i) => (
                  <tr key={entry.id || i}><td>{String(i + 1).padStart(2, "0")}</td><td>{entry.nickname}</td><td>{entry.wpm}</td><td>{entry.accuracy}%</td></tr>
                )) : <tr className={styles.empty}><td colSpan={4}><span role="status">{message}</span></td></tr>}
              </tbody>
            </table>
          </section>
          </> : <>
          <div className={styles.toolbar}>
            <div className={styles.modes} role="group" aria-label="Test mode">
              <button type="button" aria-pressed={mode === "ranked"} onClick={() => { if (mode !== "ranked") restart("ranked"); }}>30s ranked</button>
              <button type="button" aria-pressed={mode === "practice"} onClick={() => { if (mode !== "practice") restart("practice"); }}>Untimed practice</button>
            </div>
            <button type="button" className={styles.control} onClick={() => restart()}>↻ Restart</button>
          </div>
          {offline && <p className={styles.service} role="status">Ranked service unavailable. You can practice, but scores can’t be posted.</p>}
          <div className={styles.metrics} aria-label="Live typing statistics">
            <span><b>{metrics.wpm}</b> WPM</span>
            <span><b>{metrics.accuracy}%</b> accuracy</span>
            <span><b>{mode === "ranked" ? Math.max(0, Math.ceil((duration - elapsed) / 1000)) : Math.floor(elapsed / 1000)}s</b> {mode === "ranked" ? "left" : "elapsed"}</span>
          </div>
          {finished ? <section className={styles.result} aria-labelledby="typing-result">
            <h2 id="typing-result" ref={resultHeading} tabIndex={-1}>Ranked test complete</h2>
            <p>{metrics.wpm} WPM · {metrics.accuracy}% accuracy · {RANKED_SECONDS} seconds</p>
            {posted ? <p role="status">Score posted to Weekly and All time.</p> : keepPrivate ? <p role="status">Score kept private.</p> : metrics.wpm > 0 ? <form onSubmit={postScore}>
              <label>Nickname <input maxLength={16} value={nickname} placeholder="Anonymous" onChange={event => setNickname(event.target.value)} /></label>
              <button className={`${styles.primary} pixel-control pixel-primary`} type="submit" disabled={posting}>{posting ? "Posting…" : "Post score"}</button>
              <button type="button" className={styles.control} disabled={posting} onClick={() => { setKeepPrivate(true); resultHeading.current?.focus(); }}>Keep private</button>
              {postError && <p role="alert">{postError}</p>}
            </form> : <p>Type some of the passage correctly to post a score.</p>}
          </section> : words.length ? <div className={styles.passageArea}>
            <div className={styles.passage} ref={passage} aria-hidden="true" data-typing-passage>
              {words.map((word, i) => {
                const entered = typed[i] ?? "";
                return <span key={i} className={styles.word} data-current-word={i === typed.length - 1 || undefined}>
                  {Array.from({ length: Math.max(word.length, entered.length) + 1 }, (_, j) => {
                    const active = i === typed.length - 1 && j === entered.length;
                    const status = entered[j] ? (entered[j] === word[j] ? "correct" : "incorrect") : i < typed.length - 1 && word[j] ? "missed" : undefined;
                    return <span key={j} data-letter={status} className={styles.letter} ref={active ? cursor : undefined} data-caret={active || undefined}>{word[j] || entered[j] || ""}</span>;
                  })}
                </span>;
              })}
            </div>
            <input ref={input} name="passage" className={styles.capture} data-typing-input aria-label="Type the passage" aria-describedby="typing-current typing-hint"
              value={text} onChange={event => updateText(event.target.value, performance.now())} onPaste={event => event.preventDefault()} onDrop={event => event.preventDefault()}
              onSelect={event => { const field = event.currentTarget; if (field.selectionEnd !== field.value.length || field.selectionStart !== field.value.length) field.setSelectionRange(field.value.length, field.value.length); }}
              onKeyDown={event => { if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) event.preventDefault(); }}
              autoComplete="off" autoCapitalize="none" spellCheck={false} />
            <span id="typing-current" className="sr-only">Current word: {words[typed.length - 1]}. Next: {words.slice(typed.length, typed.length + 4).join(" ")}</span>
          </div> : <p className={styles.service} role="status">Getting a ranked passage…</p>}
          <div className={styles.sound}>
            <p id="typing-hint">{finished ? "Restart for another run." : "Type the passage or tap the keys below. The timer starts on your first character."}</p>
            <button type="button" className={styles.control} aria-label="Key sounds" aria-pressed={sound} onClick={toggleSound}>
              {sound ? <FiVolume2 aria-hidden="true" /> : <FiVolumeX aria-hidden="true" />}
              Key sounds <span className={styles.muted}>{sound ? "on" : "off"}</span>
            </button>
          </div>
          {!finished && <div className={styles.boardScroll} data-keyboard role="group" aria-label="61-key on-screen keyboard">
            <div className={styles.board}>
              {ANSI_60_ROWS.map((row, i) => (
                <div key={i} className={styles.row} style={{ gridTemplateColumns: row.map(key => `minmax(0, ${key.u}fr)`).join(" ") }}>
                  {row.map(key => (
                    <button type="button" key={key.code} tabIndex={-1} aria-label={key.label || "Space"}
                      className={styles.cap} data-code={key.code} data-modifier={key.isModifier || undefined}
                      data-down={physical.has(key.code) || pointerKeys.has(key.code) || (shift && key.code.startsWith("Shift")) || undefined}
                      onPointerDown={event => {
                        if (event.button !== 0) return;
                        if (event.pointerType === "mouse") event.preventDefault();
                        setTouch(previous => new Map(previous).set(event.pointerId, key.code));
                      }}
                      onPointerUp={event => releasePointer(event.pointerId)}
                      onPointerCancel={event => releasePointer(event.pointerId)}
                      onPointerLeave={event => releasePointer(event.pointerId)}
                      onClick={() => {
                        clickKey(key.code);
                        typeKey(key.code, performance.now());
                      }}>
                      <span className={styles.face} aria-hidden="true">
                        {key.subLabel && <small>{key.subLabel}</small>}
                        {key.code === "Space" ? "Space" : key.label.length > 1 ? key.label[0] + key.label.slice(1).toLowerCase() : key.label}
                      </span>
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </div>}
          </>}
        </div>
      </div>
    </dialog>
  );
}
