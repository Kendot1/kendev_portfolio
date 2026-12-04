export const THEME_STORAGE_KEY = "portfolio-theme-v1";
export type Theme = "light" | "dark";
export type ThemePreference = Theme | "system";
export const THEME_COLORS = { light: "#f5f5f5", dark: "#191919" };

export function isThemePreference(value: string | null): value is ThemePreference {
  return value === "light" || value === "dark" || value === "system";
}

export function readTheme(): ThemePreference {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    return isThemePreference(saved) ? saved : "system";
  } catch {
    return "system";
  }
}

export function applyTheme(preference: ThemePreference) {
  const theme = preference === "system" ? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light") : preference;
  document.documentElement.dataset.themePreference = preference;
  document.documentElement.dataset.theme = theme;
  document.querySelectorAll('meta[name="theme-color"]').forEach(meta => meta.setAttribute("content", THEME_COLORS[theme]));
}

// Resolve the preference before paint; keep existing explicit light/dark choices.
export const themeInitializationScript = `(function(){var preference;try{preference=localStorage.getItem('${THEME_STORAGE_KEY}')}catch(e){}if(preference!=='light'&&preference!=='dark'&&preference!=='system')preference='system';var theme=preference==='system'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):preference;document.documentElement.dataset.themePreference=preference;document.documentElement.dataset.theme=theme;document.querySelectorAll('meta[name="theme-color"]').forEach(function(meta){meta.content=theme==='dark'?'${THEME_COLORS.dark}':'${THEME_COLORS.light}'})})()`;
