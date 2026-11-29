"use client";

import { useEffect, useRef, useState, useCallback, useId } from "react";
import { FiX, FiRotateCcw, FiAward, FiUser, FiCheck } from "react-icons/fi";
import { getRandomWords } from "@/lib/word-bank";
import type { LeaderboardEntry } from "@/app/api/typing/leaderboard/route";
import {
  FUNCTION_ROW,
  FUNCTION_NAV,
  ALPHA_ROWS,
  NAV_ROWS,
  NUMPAD_ROWS,
  type KeyDef,
} from "@/lib/keyboard-layout";

interface TypingModalProps {
  isOpen: boolean;
  onClose: () => void;
  triggerRef?: React.RefObject<HTMLButtonElement | null>;
}

type Mode = "ranked" | "practice";
type TabView = "test" | "leaderboard";

export default function TypingModal({ isOpen, onClose, triggerRef }: TypingModalProps) {
  const [mode, setMode] = useState<Mode>("ranked");
  // Full-size US QWERTY keyboard view on mobile
  const [mobileSection, setMobileSection] = useState<"alpha" | "fn" | "nav" | "numpad">("alpha");
  const [tabView, setTabView] = useState<TabView>("test");
  const [leaderboardPeriod, setLeaderboardPeriod] = useState<"weekly" | "alltime">("weekly");
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [leaderboardLoading, setLeaderboardLoading] = useState(false);
  const [leaderboardUnavailable, setLeaderboardUnavailable] = useState(false);

  // Typing state
  const [words, setWords] = useState<string[]>([]);
  const [challengeId, setChallengeId] = useState<string | null>(null);
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [currentInput, setCurrentInput] = useState("");
  const [typedHistory, setTypedHistory] = useState<string[]>([]);
  const [status, setStatus] = useState<"ready" | "running" | "finished">("ready");
  const [startTime, setStartTime] = useState<number | null>(null);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [pressedKeys, setPressedKeys] = useState<Set<string>>(new Set());

  // Leaderboard opt-in submission state
  const [nickname, setNickname] = useState("");
  const [optIn, setOptIn] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedResult, setSubmittedResult] = useState<{
    wpm: number;
    accuracy: number;
  } | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Accessibility announcements
  const [announcement, setAnnouncement] = useState("");

  const modalRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const wordsContainerRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const previousActiveElement = useRef<HTMLElement | null>(null);

  const titleId = useId();
  const descriptionId = useId();

  // Load Leaderboard
  const fetchLeaderboard = useCallback(async (period: "weekly" | "alltime") => {
    setLeaderboardLoading(true);
    setLeaderboardUnavailable(false);
    try {
      const res = await fetch(`/api/typing/leaderboard?period=${period}`, { cache: "no-store" });
      if (!res.ok) {
        setLeaderboardUnavailable(true);
        setLeaderboard([]);
        return;
      }
      const data = await res.json();
      if (data.unavailable) {
        setLeaderboardUnavailable(true);
      }
      setLeaderboard(data.entries || []);
    } catch {
      setLeaderboardUnavailable(true);
      setLeaderboard([]);
    } finally {
      setLeaderboardLoading(false);
    }
  }, []);

  // Initialize test
  const initTest = useCallback(
    async (targetMode: Mode = mode) => {
      if (timerRef.current) clearInterval(timerRef.current);
      setCurrentWordIndex(0);
      setCurrentInput("");
      setTypedHistory([]);
      setStatus("ready");
      setStartTime(null);
      setElapsedSec(0);
      setSubmittedResult(null);
      setSubmitError(null);

      if (targetMode === "ranked") {
        try {
          const res = await fetch("/api/typing/challenge", { cache: "no-store" });
          if (res.ok) {
            const data = await res.json();
            setWords(data.words);
            setChallengeId(data.challengeId);
          } else {
            // Fallback to offline word bank
            setWords(getRandomWords(50));
            setChallengeId(null);
          }
        } catch {
          setWords(getRandomWords(50));
          setChallengeId(null);
        }
      } else {
        setWords(getRandomWords(60));
        setChallengeId(null);
      }

      setAnnouncement(
        targetMode === "ranked"
          ? "30-second ranked test ready. Start typing when ready."
          : "Untimed practice test ready. Start typing when ready."
      );

      // Re-focus input
      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
    },
    [mode]
  );

  // Manage Focus on open/close
  useEffect(() => {
    let ignore = false;
    if (isOpen) {
      previousActiveElement.current = document.activeElement as HTMLElement;
      const timeoutId = setTimeout(() => {
        if (!ignore) {
          initTest(mode);
        }
      }, 0);
      return () => {
        ignore = true;
        clearTimeout(timeoutId);
      };
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
      // Return focus to trigger
      if (triggerRef?.current) {
        triggerRef.current.focus();
      } else if (previousActiveElement.current) {
        previousActiveElement.current.focus();
      }
    }
  }, [isOpen, mode, initTest, triggerRef]);

  // Handle Leaderboard tab switch
  useEffect(() => {
    let ignore = false;
    if (tabView === "leaderboard") {
      const timeoutId = setTimeout(() => {
        if (!ignore) {
          fetchLeaderboard(leaderboardPeriod);
        }
      }, 0);
      return () => {
        ignore = true;
        clearTimeout(timeoutId);
      };
    }
  }, [tabView, leaderboardPeriod, fetchLeaderboard]);

  // Clear pressed keys when window loses focus or key is released globally
  useEffect(() => {
    const onWindowKeyUp = (e: KeyboardEvent) => {
      const code = e.code;
      setPressedKeys((prev) => {
        if (!prev.has(code)) return prev;
        const next = new Set(prev);
        next.delete(code);
        return next;
      });
    };

    const onWindowBlur = () => {
      setPressedKeys(new Set());
    };

    window.addEventListener("keyup", onWindowKeyUp);
    window.addEventListener("blur", onWindowBlur);

    return () => {
      window.removeEventListener("keyup", onWindowKeyUp);
      window.removeEventListener("blur", onWindowBlur);
    };
  }, []);

  // Compute live accuracy and WPM
  const computeStats = useCallback(() => {
    let correctChars = 0;
    let totalTypedChars = 0;

    for (let i = 0; i < typedHistory.length; i++) {
      const typed = typedHistory[i];
      const target = words[i] || "";
      totalTypedChars += typed.length + 1;
      if (typed === target) {
        correctChars += target.length + 1;
      } else {
        for (let j = 0; j < Math.min(typed.length, target.length); j++) {
          if (typed[j] === target[j]) correctChars++;
        }
      }
    }

    // Add current partial input
    if (currentInput) {
      totalTypedChars += currentInput.length;
      const target = words[currentWordIndex] || "";
      for (let j = 0; j < Math.min(currentInput.length, target.length); j++) {
        if (currentInput[j] === target[j]) correctChars++;
      }
    }

    const effectiveTimeSec = Math.max(1, elapsedSec);
    const minutes = effectiveTimeSec / 60;
    const wpm = Math.max(0, Math.round(correctChars / 5 / minutes));
    const accuracy =
      totalTypedChars > 0 ? Math.min(100, Math.round((correctChars / totalTypedChars) * 100)) : 100;

    return { wpm, accuracy, totalTypedChars, correctChars };
  }, [typedHistory, words, currentInput, currentWordIndex, elapsedSec]);

  // Handle test completion
  const handleTestFinished = useCallback(
    async (finalHistory: string[], finalDurationMs: number) => {
      setStatus("finished");
      if (timerRef.current) clearInterval(timerRef.current);

      let correctChars = 0;
      let totalTyped = 0;
      for (let i = 0; i < finalHistory.length; i++) {
        const typed = finalHistory[i];
        const target = words[i] || "";
        totalTyped += typed.length + 1;
        if (typed === target) {
          correctChars += target.length + 1;
        } else {
          for (let j = 0; j < Math.min(typed.length, target.length); j++) {
            if (typed[j] === target[j]) correctChars++;
          }
        }
      }
      const finalSec = finalDurationMs / 1000;
      const finalWpm = Math.max(0, Math.round(correctChars / 5 / (finalSec / 60)));
      const finalAcc = totalTyped > 0 ? Math.min(100, Math.round((correctChars / totalTyped) * 100)) : 100;

      setAnnouncement(`Test complete! You scored ${finalWpm} words per minute with ${finalAcc}% accuracy.`);
    },
    [words]
  );

  // Timer runner
  useEffect(() => {
    if (status !== "running" || !startTime) return;

    timerRef.current = setInterval(() => {
      const now = Date.now();
      const diffMs = now - startTime;
      const curSec = Math.floor(diffMs / 1000);

      if (mode === "ranked") {
        const timeLeft = Math.max(0, 30 - curSec);
        setElapsedSec(30 - timeLeft);

        if (timeLeft <= 0) {
          const finalHistory = [...typedHistory, currentInput.trim()].filter(Boolean);
          handleTestFinished(finalHistory, diffMs);
        }
      } else {
        setElapsedSec(curSec);
      }
    }, 200);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [status, startTime, mode, typedHistory, currentInput, handleTestFinished]);

  // Shared word advance logic for physical space or virtual space key
  const triggerWordAdvance = useCallback(() => {
    if (!currentInput.trim()) return;

    if (status === "ready") {
      setStatus("running");
      setStartTime(Date.now());
      setElapsedSec(0);
    }

    const newHistory = [...typedHistory, currentInput.trim()];
    setTypedHistory(newHistory);
    setCurrentInput("");
    const nextIndex = currentWordIndex + 1;
    setCurrentWordIndex(nextIndex);

    // Scroll word container if needed
    if (wordsContainerRef.current) {
      const activeWordEl = wordsContainerRef.current.children[nextIndex] as HTMLElement;
      if (activeWordEl) {
        const containerTop = wordsContainerRef.current.offsetTop;
        const wordTop = activeWordEl.offsetTop;
        if (wordTop - containerTop > 70) {
          wordsContainerRef.current.scrollTop = wordTop - containerTop - 30;
        }
      }
    }

    // Check if finished in untimed practice
    if (mode === "practice" && nextIndex >= words.length) {
      const diffMs = startTime ? Date.now() - startTime : elapsedSec * 1000;
      handleTestFinished(newHistory, diffMs);
    }
  }, [currentInput, status, typedHistory, currentWordIndex, mode, words.length, startTime, elapsedSec, handleTestFinished]);

  // Shared word reverse logic for physical or virtual backspace
  const triggerWordReverse = useCallback(() => {
    if (currentWordIndex > 0) {
      const prevWord = typedHistory[typedHistory.length - 1];
      setTypedHistory((prev) => prev.slice(0, -1));
      setCurrentWordIndex((idx) => idx - 1);
      setCurrentInput(prevWord);
    }
  }, [currentWordIndex, typedHistory]);

  // Handle typing inputs
  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    // Normal Tab navigation is strictly preserved
    if (e.key === "Tab") {
      return;
    }

    if (e.key === "Escape") {
      onClose();
      return;
    }

    const code = e.code;
    setPressedKeys((prev) => new Set(prev).add(code));

    // Start running on first keypress
    if (status === "ready" && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      setStatus("running");
      setStartTime(Date.now());
      setElapsedSec(0);
    }

    // Space advances to next word
    if (e.key === " " || code === "Space") {
      e.preventDefault();
      triggerWordAdvance();
      return;
    }

    // Backspace to previous word if at beginning
    if (e.key === "Backspace" && currentInput === "" && currentWordIndex > 0) {
      e.preventDefault();
      triggerWordReverse();
    }
  }

  function handleKeyUp(e: React.KeyboardEvent<HTMLInputElement>) {
    const code = e.code;
    setPressedKeys((prev) => {
      const next = new Set(prev);
      next.delete(code);
      return next;
    });
  }

  // Handle on-screen virtual keyboard clicks/taps
  const handleVirtualKeyPress = useCallback((label: string, code: string, inputChar?: string) => {
    if (status === "finished") return;

    if (status === "ready") {
      setStatus("running");
      setStartTime(Date.now());
      setElapsedSec(0);
    }

    setPressedKeys((prev) => new Set(prev).add(code));
    setTimeout(() => {
      setPressedKeys((prev) => {
        const next = new Set(prev);
        next.delete(code);
        return next;
      });
    }, 110);

    if (code === "Space") {
      triggerWordAdvance();
    } else if (code === "Backspace") {
      if (currentInput.length > 0) {
        setCurrentInput((prev) => prev.slice(0, -1));
      } else {
        triggerWordReverse();
      }
    } else if (inputChar) {
      setCurrentInput((prev) => prev + inputChar);
    }

    inputRef.current?.focus();
  }, [status, triggerWordAdvance, triggerWordReverse, currentInput.length]);

  // Submit ranked score to server
  async function handleSubmitScore() {
    if (!challengeId) {
      setSubmitError("Test was not conducted with a verified server challenge.");
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    const fullHistory = [...typedHistory, currentInput.trim()].filter(Boolean);
    const durationMs = mode === "ranked" ? 30000 : Math.max(1000, elapsedSec * 1000);

    try {
      const res = await fetch("/api/typing/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          challengeId,
          nickname: nickname.trim(),
          typedWords: fullHistory,
          durationMs,
          optInLeaderboard: optIn,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setSubmitError(data.error || "Submission failed. Please try again.");
      } else {
        setSubmittedResult({
          wpm: data.verifiedResult.wpm,
          accuracy: data.verifiedResult.accuracy,
        });
        setAnnouncement(`Score verified and posted! ${data.verifiedResult.wpm} WPM.`);
        // Switch to leaderboard tab to view rankings
        setTimeout(() => {
          setTabView("leaderboard");
        }, 1200);
      }
    } catch {
      setSubmitError("Network connection error. Could not post score.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (!isOpen) return null;

  const stats = computeStats();
  const timeDisplay = mode === "ranked" ? Math.max(0, 30 - elapsedSec) : elapsedSec;
  const targetWord = words[currentWordIndex] || "";
  const nextExpectedChar =
    status === "finished" || !targetWord
      ? null
      : currentInput.length < targetWord.length
      ? targetWord[currentInput.length].toLowerCase()
      : " ";

  const nextExpectedCode =
    nextExpectedChar === " "
      ? "Space"
      : nextExpectedChar
      ? `Key${nextExpectedChar.toUpperCase()}`
      : null;

  const renderKeycap = (k: KeyDef, customHeight = "h-7 sm:h-8") => {
    if (k.code.startsWith("Empty")) {
      return <div key={k.code} className="w-7 sm:w-8 invisible pointer-events-none" aria-hidden="true" />;
    }

    const isNext = nextExpectedCode === k.code;
    const isPressed = pressedKeys.has(k.code);
    const keyWidth = k.width || "w-7 sm:w-8";

    return (
      <button
        key={k.code}
        type="button"
        tabIndex={-1}
        onClick={() => handleVirtualKeyPress(k.label, k.code, k.char)}
        className={`relative flex flex-col items-center justify-center rounded-[6px] border font-mono text-[10px] sm:text-[11px] transition-all duration-75 motion-reduce:transition-none active:scale-[0.96] shrink-0 ${keyWidth} ${customHeight} ${
          isPressed
            ? "translate-y-[2px] bg-active-surface border-focus shadow-none text-ink scale-[0.97] ring-1 ring-focus"
            : "bg-surface border-line/90 text-muted shadow-[0_2px_0_var(--line)] hover:bg-paper hover:text-ink"
        } ${
          isNext
            ? "outline outline-2 outline-accent outline-offset-1 ring-1 ring-accent/40 font-bold text-ink !border-accent"
            : ""
        }`}
        aria-label={k.label || k.code}
      >
        {k.subLabel && (
          <span className="text-[8px] sm:text-[9px] leading-none text-muted opacity-80" aria-hidden="true">
            {k.subLabel}
          </span>
        )}
        <span className="leading-tight font-medium" aria-hidden="true">{k.label}</span>
      </button>
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-md bg-paper/85 dark:bg-paper/90 transition-opacity"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      ref={modalRef}
      onKeyDown={(e) => {
        if (e.key === "Escape") onClose();
      }}
    >
      <div
        className="relative w-full max-w-[940px] max-h-[92vh] overflow-y-auto rounded-2xl border border-line bg-surface p-4 sm:p-6 shadow-2xl transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Screen reader live region */}
        <p className="sr-only" aria-live="polite" role="status">
          {announcement}
        </p>

        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-line pb-4">
          <div className="flex items-center gap-3">
            <h2 id={titleId} className="text-xl font-bold tracking-tight text-ink flex items-center gap-2">
              <span className="text-accent" aria-hidden="true">⌨</span> Typing Speed Test
            </h2>
            <div className="flex rounded-lg border border-line bg-paper/60 p-0.5 text-xs font-medium">
              <button
                type="button"
                className={`rounded-md px-2.5 py-1 transition-colors ${
                  tabView === "test" ? "bg-surface text-ink shadow-sm" : "text-muted hover:text-ink"
                }`}
                onClick={() => setTabView("test")}
              >
                Test
              </button>
              <button
                type="button"
                className={`flex items-center gap-1 rounded-md px-2.5 py-1 transition-colors ${
                  tabView === "leaderboard" ? "bg-surface text-ink shadow-sm" : "text-muted hover:text-ink"
                }`}
                onClick={() => setTabView("leaderboard")}
              >
                <FiAward aria-hidden="true" />
                Leaderboard
              </button>
            </div>
          </div>

          <button
            type="button"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-surface text-muted hover:bg-active-surface hover:text-ink transition-colors"
            onClick={onClose}
            aria-label="Close typing test"
          >
            <FiX className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <p id={descriptionId} className="sr-only">
          A focused typing test interface with live words per minute and accuracy tracking.
        </p>

        {tabView === "test" ? (
          <div>
            {/* Mode selection & stats bar */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-1.5" role="radiogroup" aria-label="Test mode">
                <button
                  type="button"
                  role="radio"
                  aria-checked={mode === "ranked"}
                  className={`min-h-9 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    mode === "ranked"
                      ? "border-focus bg-active-surface text-ink"
                      : "border-control-border/50 bg-surface text-muted hover:text-ink"
                  }`}
                  onClick={() => {
                    setMode("ranked");
                    initTest("ranked");
                  }}
                >
                  30s Ranked
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={mode === "practice"}
                  className={`min-h-9 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    mode === "practice"
                      ? "border-focus bg-active-surface text-ink"
                      : "border-control-border/50 bg-surface text-muted hover:text-ink"
                  }`}
                  onClick={() => {
                    setMode("practice");
                    initTest("practice");
                  }}
                >
                  Untimed Practice
                </button>
              </div>

              {/* Stats Counters */}
              <div className="flex items-center gap-5 font-mono text-xs">
                <div className="flex items-baseline gap-1">
                  <span className="text-muted text-[10px] uppercase">wpm</span>
                  <span className="text-lg font-bold tabular-nums text-ink">{stats.wpm}</span>
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="text-muted text-[10px] uppercase">acc</span>
                  <span className="text-lg font-bold tabular-nums text-ink">{stats.accuracy}%</span>
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="text-muted text-[10px] uppercase">
                    {mode === "ranked" ? "left" : "time"}
                  </span>
                  <span className="text-lg font-bold tabular-nums text-ink">{timeDisplay}s</span>
                </div>
              </div>
            </div>

            {status !== "finished" ? (
              <>
                {/* Words container */}
                <div
                  ref={wordsContainerRef}
                  className="relative mt-6 h-36 overflow-hidden rounded-xl border border-line bg-paper/40 p-4 font-mono text-lg leading-relaxed select-none cursor-text focus-within:border-focus transition-colors"
                  onClick={() => inputRef.current?.focus()}
                >
                  <div className="flex flex-wrap gap-x-2.5 gap-y-2">
                    {words.map((word, wordIdx) => {
                      const isPast = wordIdx < currentWordIndex;
                      const isCurrent = wordIdx === currentWordIndex;
                      const typedWord = isPast ? typedHistory[wordIdx] : isCurrent ? currentInput : "";

                      return (
                        <span
                          key={wordIdx}
                          className={`relative inline-block transition-colors ${
                            isPast
                              ? typedWord === word
                                ? "text-ink/80 font-medium"
                                : "text-red-500 underline decoration-red-400"
                              : isCurrent
                              ? "text-ink"
                              : "text-muted/50"
                          }`}
                        >
                          {word.split("").map((char, charIdx) => {
                            let charClass = "";
                            const typedChar = typedWord[charIdx];

                            if (isCurrent && charIdx < typedWord.length) {
                              charClass =
                                typedChar === char
                                  ? "text-accent font-bold"
                                  : "text-red-500 bg-red-500/10 rounded-xs";
                            }

                            return (
                              <span key={charIdx} className={`relative ${charClass}`}>
                                {isCurrent && charIdx === typedWord.length && (
                                  <span
                                    className="absolute -left-0.5 top-0 bottom-0 w-[2px] bg-focus animate-pulse"
                                    aria-hidden="true"
                                  />
                                )}
                                {char}
                              </span>
                            );
                          })}
                          {/* Caret at word end */}
                          {isCurrent && typedWord.length >= word.length && (
                            <span
                              className="inline-block w-[2px] h-5 bg-focus align-middle animate-pulse ml-0.5"
                              aria-hidden="true"
                            />
                          )}
                          {/* Extra incorrect letters typed */}
                          {isCurrent && typedWord.length > word.length && (
                            <span className="text-red-500 font-bold opacity-80">
                              {typedWord.slice(word.length)}
                            </span>
                          )}
                        </span>
                      );
                    })}
                  </div>
                </div>

                {/* Hidden / accessible input */}
                <div className="mt-4 flex items-center justify-between gap-3">
                  <div className="relative flex-1">
                    <input
                      ref={inputRef}
                      type="text"
                      className="w-full rounded-lg border border-line bg-surface px-3 py-2 font-mono text-sm text-ink outline-none focus:border-focus focus:ring-1 focus:ring-focus transition-all placeholder:text-muted/50"
                      placeholder={
                        status === "ready"
                          ? "Type here or click keys below..."
                          : "Keep typing, space to proceed..."
                      }
                      value={currentInput}
                      onChange={(e) => setCurrentInput(e.target.value)}
                      onKeyDown={handleKeyDown}
                      onKeyUp={handleKeyUp}
                      autoCapitalize="off"
                      autoComplete="off"
                      autoCorrect="off"
                      spellCheck="false"
                      aria-label="Typing test input"
                    />
                  </div>

                  <button
                    type="button"
                    className="flex min-h-[40px] items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-2 text-xs font-medium text-ink hover:bg-active-surface hover:border-focus transition-all"
                    onClick={() => initTest(mode)}
                    title="Restart test (Tab to reach)"
                  >
                    <FiRotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    Restart
                  </button>
                </div>

                {/* Full-size US QWERTY Keyboard */}
                <div
                  className="mt-5 flex flex-col gap-2 rounded-xl border border-line/80 bg-paper/60 p-2.5 sm:p-3 select-none"
                  aria-label="Full-size on-screen keyboard"
                >
                  {/* Mobile Group Switcher Tabs (< md viewports) */}
                  <div className="flex md:hidden items-center justify-between border-b border-line pb-2 gap-1" role="tablist" aria-label="Keyboard sections">
                    {(
                      [
                        { id: "alpha", label: "Typing Block" },
                        { id: "fn", label: "Function" },
                        { id: "nav", label: "Nav & Arrows" },
                        { id: "numpad", label: "Numpad" },
                      ] as const
                    ).map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        role="tab"
                        aria-selected={mobileSection === t.id}
                        onClick={() => setMobileSection(t.id)}
                        className={`px-2 py-1 text-[11px] font-mono rounded-md transition-colors ${
                          mobileSection === t.id
                            ? "bg-surface text-ink font-semibold border border-line"
                            : "text-muted hover:text-ink"
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>

                  {/* Desktop view (All clusters side-by-side) */}
                  <div className="hidden md:flex flex-col gap-1.5 w-full">
                    {/* Top: Function Row + Nav Print/Scroll/Pause */}
                    <div className="flex gap-4 items-center justify-between w-full">
                      <div className="flex gap-1 items-center">
                        {FUNCTION_ROW.map((k) => renderKeycap(k, "h-6 text-[10px]"))}
                      </div>
                      <div className="flex gap-1 items-center">
                        {FUNCTION_NAV.map((k) => renderKeycap(k, "h-6 text-[10px]"))}
                      </div>
                      <div className="w-[140px] invisible" aria-hidden="true" />
                    </div>

                    {/* Main: Alpha Block + Nav Cluster + Numpad */}
                    <div className="flex gap-3 items-start justify-between w-full">
                      {/* Main Alphanumeric Typing Block */}
                      <div className="flex flex-col gap-1 flex-1">
                        {ALPHA_ROWS.map((row, rIdx) => (
                          <div key={rIdx} className="flex gap-1 items-center w-full">
                            {row.map((k) => renderKeycap(k))}
                          </div>
                        ))}
                      </div>

                      {/* Navigation & Editing Cluster */}
                      <div className="flex flex-col gap-1 shrink-0">
                        {NAV_ROWS.map((row, rIdx) => (
                          <div key={rIdx} className="flex gap-1 items-center">
                            {row.map((k) => renderKeycap(k))}
                          </div>
                        ))}
                      </div>

                      {/* Numeric Keypad Cluster */}
                      <div className="flex flex-col gap-1 shrink-0">
                        {NUMPAD_ROWS.map((row, rIdx) => (
                          <div key={rIdx} className="flex gap-1 items-center">
                            {row.map((k) => renderKeycap(k))}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Mobile view (Controlled by mobileSection tabs) */}
                  <div className="flex md:hidden flex-col items-center gap-1.5 w-full overflow-x-auto py-1">
                    {mobileSection === "alpha" && (
                      <div className="flex flex-col gap-1 w-full items-center">
                        {ALPHA_ROWS.map((row, rIdx) => (
                          <div key={rIdx} className="flex gap-0.5 sm:gap-1 items-center justify-center w-full">
                            {row.map((k) => renderKeycap(k))}
                          </div>
                        ))}
                      </div>
                    )}

                    {mobileSection === "fn" && (
                      <div className="flex flex-col gap-2 py-2 items-center">
                        <div className="flex flex-wrap gap-1.5 justify-center max-w-sm">
                          {FUNCTION_ROW.map((k) => renderKeycap(k, "h-8 w-10 text-xs"))}
                        </div>
                        <div className="flex gap-1.5 justify-center mt-2 border-t border-line/60 pt-2">
                          {FUNCTION_NAV.map((k) => renderKeycap(k, "h-8 w-12 text-xs"))}
                        </div>
                      </div>
                    )}

                    {mobileSection === "nav" && (
                      <div className="flex flex-col gap-1.5 py-2 items-center">
                        {NAV_ROWS.filter((r) => r.some((k) => !k.code.startsWith("Empty"))).map((row, rIdx) => (
                          <div key={rIdx} className="flex gap-1.5 items-center justify-center">
                            {row.filter((k) => !k.code.startsWith("Empty")).map((k) => renderKeycap(k, "h-9 w-12 text-xs"))}
                          </div>
                        ))}
                      </div>
                    )}

                    {mobileSection === "numpad" && (
                      <div className="flex flex-col gap-1.5 py-2 items-center">
                        {NUMPAD_ROWS.map((row, rIdx) => (
                          <div key={rIdx} className="flex gap-1.5 items-center justify-center">
                            {row.filter((k) => !k.code.startsWith("Empty")).map((k) => renderKeycap(k, "h-9 w-10 text-xs"))}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </>
            ) : (
              /* Finished results screen */
              <div className="mt-6 rounded-xl border border-line bg-paper/50 p-6 text-center">
                <span className="inline-flex size-12 items-center justify-center rounded-full bg-accent/20 text-focus mb-3">
                  <FiCheck className="size-6" aria-hidden="true" />
                </span>
                <h3 className="text-xl font-bold text-ink">Test Complete!</h3>
                <p className="mt-1 text-sm text-muted">
                  {mode === "ranked" ? "30-second ranked attempt" : "Untimed practice session"}
                </p>

                <div className="mt-6 grid grid-cols-3 gap-3 rounded-lg border border-line bg-surface p-4 font-mono">
                  <div>
                    <span className="block text-[11px] uppercase tracking-wider text-muted">Net WPM</span>
                    <strong className="text-2xl font-bold text-ink">{stats.wpm}</strong>
                  </div>
                  <div>
                    <span className="block text-[11px] uppercase tracking-wider text-muted">Accuracy</span>
                    <strong className="text-2xl font-bold text-ink">{stats.accuracy}%</strong>
                  </div>
                  <div>
                    <span className="block text-[11px] uppercase tracking-wider text-muted">Duration</span>
                    <strong className="text-2xl font-bold text-ink">{elapsedSec}s</strong>
                  </div>
                </div>

                {mode === "ranked" && !submittedResult && (
                  <div className="mt-6 text-left border-t border-line pt-5">
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor="nickname-input"
                        className="block text-xs font-semibold uppercase tracking-wider text-muted"
                      >
                        Post to Leaderboard (Optional)
                      </label>
                      <label className="flex items-center gap-1.5 text-xs text-muted cursor-pointer">
                        <input
                          type="checkbox"
                          checked={optIn}
                          onChange={(e) => setOptIn(e.target.checked)}
                          className="rounded border-line text-focus"
                        />
                        <span>Opt in</span>
                      </label>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <div className="relative flex-1">
                        <FiUser className="absolute left-3 top-1/2 -translate-y-1/2 text-muted size-4" />
                        <input
                          id="nickname-input"
                          type="text"
                          maxLength={16}
                          className="w-full rounded-lg border border-line bg-surface pl-9 pr-3 py-2 text-sm text-ink outline-none focus:border-focus"
                          placeholder="Your nickname (2-16 chars)"
                          value={nickname}
                          onChange={(e) => setNickname(e.target.value)}
                        />
                      </div>
                      <button
                        type="button"
                        disabled={isSubmitting}
                        className="inline-flex items-center justify-center min-h-[40px] px-5 rounded-lg bg-ink text-paper text-sm font-semibold hover:opacity-90 disabled:opacity-50 transition-all"
                        onClick={handleSubmitScore}
                      >
                        {isSubmitting ? "Verifying..." : "Submit Score"}
                      </button>
                    </div>
                    {submitError && <p className="mt-2 text-xs text-red-500 font-medium">{submitError}</p>}
                    <p className="mt-2 text-[11px] text-muted">
                      Score recalculation is verified by the server from the issued challenge.
                    </p>
                  </div>
                )}

                {submittedResult && (
                  <div className="mt-5 rounded-lg border border-accent/40 bg-accent/10 p-3 text-xs text-ink flex items-center justify-center gap-2">
                    <FiCheck className="text-accent" />
                    <span>
                      Score submitted successfully: <b>{submittedResult.wpm} WPM</b> at{" "}
                      <b>{submittedResult.accuracy}%</b> accuracy!
                    </span>
                  </div>
                )}

                <div className="mt-6 flex justify-center gap-3">
                  <button
                    type="button"
                    className="flex min-h-[40px] items-center gap-2 rounded-lg border border-line bg-surface px-4 py-2 text-xs font-semibold text-ink hover:bg-active-surface"
                    onClick={() => initTest(mode)}
                  >
                    <FiRotateCcw aria-hidden="true" />
                    Try Again
                  </button>
                  <button
                    type="button"
                    className="min-h-[40px] rounded-lg border border-control-border/60 bg-surface px-4 py-2 text-xs font-semibold text-muted hover:text-ink"
                    onClick={onClose}
                  >
                    Close
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          /* Leaderboard Tab */
          <div className="mt-4">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                Leaderboard Rankings
              </span>
              <div className="flex gap-1">
                <button
                  type="button"
                  className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                    leaderboardPeriod === "weekly"
                      ? "bg-active-surface text-ink font-semibold"
                      : "text-muted hover:text-ink"
                  }`}
                  onClick={() => setLeaderboardPeriod("weekly")}
                >
                  This Week
                </button>
                <button
                  type="button"
                  className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                    leaderboardPeriod === "alltime"
                      ? "bg-active-surface text-ink font-semibold"
                      : "text-muted hover:text-ink"
                  }`}
                  onClick={() => setLeaderboardPeriod("alltime")}
                >
                  All-Time
                </button>
              </div>
            </div>

            <div className="mt-4 max-h-72 overflow-y-auto">
              {leaderboardLoading ? (
                <div className="py-12 text-center text-xs text-muted">Loading leaderboard...</div>
              ) : leaderboardUnavailable ? (
                <div className="py-12 text-center text-xs text-muted">
                  Leaderboard service temporarily unavailable.
                </div>
              ) : leaderboard.length === 0 ? (
                <div className="py-12 text-center text-xs text-muted">
                  No scores recorded yet for this period. Practice and submit your score!
                </div>
              ) : (
                <table className="w-full text-left font-mono text-xs" role="table">
                  <thead>
                    <tr className="border-b border-line text-muted">
                      <th className="py-2 pl-2">#</th>
                      <th className="py-2">Nickname</th>
                      <th className="py-2 text-right">WPM</th>
                      <th className="py-2 text-right pr-2">Acc</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leaderboard.map((entry, idx) => (
                      <tr
                        key={entry.id || idx}
                        className="border-b border-line/40 hover:bg-paper/50 transition-colors"
                      >
                        <td className="py-2.5 pl-2 font-bold text-muted">{idx + 1}</td>
                        <td className="py-2.5 font-medium text-ink truncate max-w-[140px]">
                          {entry.nickname}
                        </td>
                        <td className="py-2.5 text-right font-bold text-accent">{entry.wpm}</td>
                        <td className="py-2.5 text-right text-muted pr-2">{entry.accuracy}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div className="mt-5 flex justify-end border-t border-line pt-4">
              <button
                type="button"
                className="min-h-[38px] rounded-lg border border-line bg-surface px-4 py-1.5 text-xs font-medium text-ink hover:bg-active-surface"
                onClick={() => setTabView("test")}
              >
                Back to Test
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
