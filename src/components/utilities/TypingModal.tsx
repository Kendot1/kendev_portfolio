"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { FiVolume2, FiVolumeX } from "react-icons/fi";
import { ANSI_60_ROWS } from "@/lib/keyboard-layout";
import type { LeaderboardEntry } from "@/app/api/typing/leaderboard/route";
import PixelLandscape from "@/components/layout/PixelLandscape";
import styles from "@/styles/leaderboard.module.css";

type Period = "weekly" | "alltime";
type Scores = { status: "ready"; entries: LeaderboardEntry[] } | { status: "loading" | "unavailable" };
const periods = [["weekly", "Weekly"], ["alltime", "All time"]] as const;
const keys = new Map(ANSI_60_ROWS.flat().map(key => [key.code, key]));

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
    return () => {
      dialog.close();
      document.body.style.overflow = overflow;
      if (trigger?.getClientRects().length) trigger.focus({ preventScroll: true });
      else if (previous instanceof HTMLElement) previous.focus({ preventScroll: true });
      if (audio.current) void audio.current.close().catch(() => {});
      audio.current = null;
    };
  }, [triggerRef]);

  useEffect(() => {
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
  }, [period]);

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
  }

  function clickKey(code: string) {
    const context = audio.current;
    if (!sound || !context) return;
    const large = Boolean(keys.get(code)?.isLarge);
    if (context.state === "running") playClick(context, large);
  }

  function pressPhysical(event: ReactKeyboardEvent<HTMLDialogElement>) {
    const { key, code } = event;
    if (event.defaultPrevented || event.repeat || event.nativeEvent.isComposing || key === "Escape" || key === "Tab" || !keys.has(code)) return;
    if ((event.altKey || event.metaKey || event.ctrlKey) && !/^(Alt|Meta|Control)(Left|Right)$/.test(code)) return;
    if ((code === "Space" || code === "Enter") && event.target instanceof HTMLButtonElement) {
      if (!event.target.dataset.code) return;
      event.preventDefault();
    }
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
    <dialog ref={dialogRef} className={styles.dialog} aria-labelledby={titleId} onKeyDown={pressPhysical}
      onCancel={event => { event.preventDefault(); onClose(); }}>
      <PixelLandscape variant="leaderboard" />
      <div className={styles.content}>
        <header className={styles.top}>
          <span>Kenneth Bitun</span>
          <button type="button" onClick={onClose} className={styles.control}>Close <span className={styles.muted}>· Esc</span></button>
        </header>
        <div className={styles.column}>
          <h1 className={styles.title} id={titleId}>Leaderboard</h1>
          <div className={styles.tabs} role="tablist" aria-label="Score period">
            {periods.map(([value, label]) => (
              <button key={value} type="button" role="tab" id={`${tabsId}-${value}`} aria-controls={panelId}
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
          <div className={styles.sound}>
            <button type="button" className={styles.control} aria-label="Key sounds" aria-pressed={sound} onClick={toggleSound}>
              {sound ? <FiVolume2 aria-hidden="true" /> : <FiVolumeX aria-hidden="true" />}
              Key sounds <span className={styles.muted}>{sound ? "on" : "off"}</span>
            </button>
          </div>
          <div className={styles.boardScroll} data-keyboard role="region" tabIndex={0} aria-label="60% ANSI keyboard demo. Scroll sideways if needed.">
            <div className={styles.board}>
              {ANSI_60_ROWS.map((row, i) => (
                <div key={i} className={styles.row} style={{ gridTemplateColumns: row.map(key => `minmax(0, ${key.u}fr)`).join(" ") }}>
                  {row.map(key => (
                    <button type="button" key={key.code} tabIndex={-1} aria-label={key.label || "Space"}
                      className={styles.cap} data-code={key.code} data-modifier={key.isModifier || undefined}
                      data-down={physical.has(key.code) || pointerKeys.has(key.code) || undefined}
                      onPointerDown={event => {
                        if (event.button !== 0) return;
                        event.currentTarget.setPointerCapture(event.pointerId);
                        setTouch(previous => new Map(previous).set(event.pointerId, key.code));
                        clickKey(key.code);
                      }}
                      onPointerUp={event => releasePointer(event.pointerId)}
                      onPointerCancel={event => releasePointer(event.pointerId)}
                      onLostPointerCapture={event => releasePointer(event.pointerId)}
                      onClick={event => { if (event.detail === 0) clickKey(key.code); }}>
                      <span className={styles.face} aria-hidden="true">
                        {key.subLabel && <small>{key.subLabel}</small>}
                        {key.code === "Space" ? "Space" : key.label.length > 1 ? key.label[0] + key.label.slice(1).toLowerCase() : key.label}
                      </span>
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </dialog>
  );
}
