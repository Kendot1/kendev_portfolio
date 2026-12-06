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

let revision = 0;
let activeTransition: ViewTransition | undefined;

type Origin = { x: number; y: number };

function pixelFrames(origin: Origin): Keyframe[] {
  const width = window.innerWidth, height = window.innerHeight, cell = 12;
  const x = Math.max(0, Math.min(width, origin.x));
  const y = Math.max(0, Math.min(height, origin.y));
  const maxRadius = Math.max(...[0, width].flatMap(px => [0, height].map(py => Math.hypot(px - x, py - y)))) + cell * 2;
  return Array.from({ length: 33 }, (_, step) => {
    const radius = maxRadius * step / 32;
    const paths: string[] = [];
    for (let top = 0; top < height; top += cell) {
      const dy = Math.max(0, Math.abs(top + cell / 2 - y) - cell / 2);
      if (dy >= radius) continue;
      const span = Math.sqrt(radius * radius - dy * dy);
      const left = Math.max(0, Math.floor((x - span) / cell) * cell);
      const right = Math.min(width, Math.ceil((x + span) / cell) * cell);
      if (right > left) paths.push(`M${left + 3} ${top}H${right - 3}Q${right} ${top} ${right} ${top + 3}V${top + cell - 3}Q${right} ${top + cell} ${right - 3} ${top + cell}H${left + 3}Q${left} ${top + cell} ${left} ${top + cell - 3}V${top + 3}Q${left} ${top} ${left + 3} ${top}Z`);
    }
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><path fill="white" d="${paths.join("")}"/></svg>`;
    return { maskImage: `url("data:image/svg+xml,${encodeURIComponent(svg)}")`, offset: step / 32, easing: "steps(1, end)" };
  });
}

export function applyTheme(preference: ThemePreference, origin?: Origin) {
  const currentRevision = ++revision;
  activeTransition?.skipTransition();
  activeTransition = undefined;
  const theme = preference === "system" ? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light") : preference;
  const update = () => {
    if (currentRevision !== revision) return;
    document.documentElement.dataset.themePreference = preference;
    document.documentElement.dataset.theme = theme;
    document.querySelectorAll('meta[name="theme-color"]').forEach(meta => meta.setAttribute("content", THEME_COLORS[theme]));
  };
  if (!origin || document.hidden || !document.startViewTransition || document.documentElement.dataset.theme === theme) {
    update();
    return;
  }
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pixel = !reduced && typeof CSS !== "undefined" && CSS.supports("mask-image", 'url("data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22/%3E")') && typeof document.documentElement.animate === "function";
  if (pixel) {
    document.documentElement.style.setProperty("--theme-origin-x", `${Math.max(0, Math.min(window.innerWidth, origin.x))}px`);
    document.documentElement.style.setProperty("--theme-origin-y", `${Math.max(0, Math.min(window.innerHeight, origin.y))}px`);
  }
  document.documentElement.dataset.themeTransition = "fade";
  const transition = document.startViewTransition(update);
  activeTransition = transition;
  if (pixel) {
    transition.ready?.then(() => {
      if (currentRevision !== revision) return;
      try {
        document.documentElement.dataset.themeTransition = "pixel";
        document.documentElement.animate(pixelFrames(origin), {
          duration: 400, fill: "both", pseudoElement: "::view-transition-new(root)",
        });
      } catch {
        document.documentElement.dataset.themeTransition = "fade";
      }
    }).catch(() => {});
  }
  transition.finished.finally(() => {
    if (activeTransition === transition) activeTransition = undefined;
  }).catch(() => {});
}

// Resolve the preference before paint; keep existing explicit light/dark choices.
export const themeInitializationScript = `(function(){var preference;try{preference=localStorage.getItem('${THEME_STORAGE_KEY}')}catch(e){}if(preference!=='light'&&preference!=='dark'&&preference!=='system')preference='system';var theme=preference==='system'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):preference;document.documentElement.dataset.themePreference=preference;document.documentElement.dataset.theme=theme;document.querySelectorAll('meta[name="theme-color"]').forEach(function(meta){meta.content=theme==='dark'?'${THEME_COLORS.dark}':'${THEME_COLORS.light}'})})()`;
