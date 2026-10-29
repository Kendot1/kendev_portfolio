"use client";

import { useEffect, useRef, useState } from "react";
import { FiMonitor, FiMoon, FiSun } from "react-icons/fi";
import { applyTheme, isThemePreference, readTheme, THEME_STORAGE_KEY, type ThemePreference } from "@/lib/theme";
import { preferenceControl } from "@/lib/styles";

const options = [
  { value: "system", label: "Use system appearance", Icon: FiMonitor },
  { value: "light", label: "Use light appearance", Icon: FiSun },
  { value: "dark", label: "Use dark appearance", Icon: FiMoon },
] as const;

export default function ThemeToggle() {
  const [preference, setPreference] = useState<ThemePreference>("system");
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

  function select(next: ThemePreference) {
    current.current = next;
    applyTheme(next);
    setPreference(next);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Preserve this visit's selection even when storage is blocked or full.
    }
  }

  return <div className="flex flex-none flex-row flex-nowrap gap-0" role="group" aria-label="Appearance">
    {options.map(({ value, label, Icon }) => <button key={value} type="button" className={`${preferenceControl} aria-pressed:border-control-border aria-pressed:bg-active-surface`} data-theme-option={value} aria-label={label} title={label} aria-pressed={preference === value} onClick={() => select(value)}>
      <Icon aria-hidden="true" />
    </button>)}
  </div>;
}

