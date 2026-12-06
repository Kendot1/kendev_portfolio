"use client";

import { useEffect, useRef, useState } from "react";
import { FiCheck, FiMonitor, FiMoon, FiSun } from "react-icons/fi";
import { applyTheme, isThemePreference, readTheme, THEME_STORAGE_KEY, type ThemePreference } from "@/lib/theme";
import { preferenceControl } from "@/lib/styles";

const options = [
  { value: "system", label: "Use system appearance", Icon: FiMonitor },
  { value: "light", label: "Use light appearance", Icon: FiSun },
  { value: "dark", label: "Use dark appearance", Icon: FiMoon },
] as const;

export default function ThemeToggle() {
  const [preference, setPreference] = useState<ThemePreference>("system");
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const container = useRef<HTMLDivElement>(null);
  const current = useRef<ThemePreference>("system");

  useEffect(() => {
    const system = matchMedia("(prefers-color-scheme: dark)");
    const sync = () => {
      const saved = document.documentElement.dataset.themePreference ?? null;
      const next = isThemePreference(saved) ? saved : readTheme();
      current.current = next;
      applyTheme(next);
      setPreference(next);
    };
    const systemChanged = () => {
      if (current.current === "system") applyTheme("system");
    };
    const storageChanged = (event: StorageEvent) => {
      if (event.key !== THEME_STORAGE_KEY && event.key !== null) return;
      const next = readTheme();
      current.current = next;
      applyTheme(next);
      setPreference(next);
    };
    const frame = requestAnimationFrame(sync);
    system.addEventListener("change", systemChanged);
    window.addEventListener("storage", storageChanged);
    return () => {
      cancelAnimationFrame(frame);
      system.removeEventListener("change", systemChanged);
      window.removeEventListener("storage", storageChanged);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (!container.current?.contains(event.target as Node)) {
        setOpen(false);
        trigger.current?.focus();
      }
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  function select(next: ThemePreference) {
    current.current = next;
    const rect = trigger.current?.getBoundingClientRect();
    applyTheme(next, rect ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 } : undefined);
    setPreference(next);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Preserve this visit's selection even when storage is blocked or full.
    }
  }

  const selected = options.find(option => option.value === preference)!;
  const SelectedIcon = selected.Icon;
  return <div ref={container} className="relative" onKeyDown={event => {
    if (event.key === "Escape" && open) { event.stopPropagation(); setOpen(false); trigger.current?.focus(); }
  }} onBlur={event => {
    if (open && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
  }}>
    <button ref={trigger} type="button" className={`${preferenceControl} min-h-11 min-w-11`} aria-label={`Appearance: ${preference}`} aria-expanded={open} aria-controls="appearance-options" onClick={() => setOpen(value => !value)}>
      <SelectedIcon aria-hidden="true" />
    </button>
    <div id="appearance-options" role="group" aria-label="Choose appearance" hidden={!open} className="absolute right-0 top-full z-50 mt-1 w-44 rounded-lg border border-line bg-surface p-1 shadow-lg">
      {options.map(({ value, Icon }) => <button key={value} type="button" className="sidebar-utility flex min-h-11 w-full items-center gap-2 px-3 text-left text-sm" data-theme-option={value} aria-pressed={preference === value} onClick={() => { select(value); setOpen(false); trigger.current?.focus(); }}>
        <Icon aria-hidden="true" /><span className="capitalize">{value}</span>{preference === value && <FiCheck className="ml-auto" aria-hidden="true" />}
      </button>)}
    </div>
  </div>;
}

