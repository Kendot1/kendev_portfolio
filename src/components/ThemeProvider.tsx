"use client";

import { createContext, useContext, useSyncExternalStore, type ReactNode } from "react";
import { LazyMotion, domAnimation, MotionConfig } from "framer-motion";
import { THEME_KEY } from "@/lib/theme";

type Theme = "light" | "dark";
const ThemeContext = createContext<{ theme: Theme; toggleTheme: () => void }>({ theme: "dark", toggleTheme: () => {} });
function getSnapshot(): Theme { return document.documentElement.dataset.theme === "light" ? "light" : "dark"; }
function subscribe(onChange: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key !== THEME_KEY && event.key !== null) return;
    document.documentElement.dataset.theme = event.newValue === "light" ? "light" : "dark";
    onChange();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener("ken-theme-change", onChange);
  return () => { window.removeEventListener("storage", onStorage); window.removeEventListener("ken-theme-change", onChange); };
}
export function ThemeProvider({ children }: { children: ReactNode }) {
  const theme = useSyncExternalStore(subscribe, getSnapshot, (): Theme => "dark");
  const toggleTheme = () => {
    const next: Theme = getSnapshot() === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem(THEME_KEY, next); } catch {}
    window.dispatchEvent(new Event("ken-theme-change"));
  };
  return <ThemeContext.Provider value={{ theme, toggleTheme }}><LazyMotion features={domAnimation} strict><MotionConfig reducedMotion="user">{children}</MotionConfig></LazyMotion></ThemeContext.Provider>;
}
export const useTheme = () => useContext(ThemeContext);
