// ============================================================================
// Chatrio color themes  (RadarProTrade-style theme picker)
// ----------------------------------------------------------------------------
// Each theme layers an accent + background tint on top of a light or dark
// neutral base (the base neutrals live in App.css under `.dark` /
// `[data-theme-base="dark"]` and `:root`). Applying a theme only overrides a
// handful of vars, so contrast stays correct automatically.
//
// IMPORTANT: the first-paint copy of this data is inlined in
// client/public/index.html (window.__CHATRIO_THEMES__). If you add/rename a
// theme or change its accent colors, update that inline map too, or the very
// first frame of a fresh visit may flash the old color before React mounts.
// ============================================================================

export type ThemeBase = "light" | "dark";

export interface ColorTheme {
  key: string;
  name: string;
  base: ThemeBase;
  primary: string;   // main accent  -> --primary
  primary2: string;  // secondary accent -> --primary-2
  /** Page background glow tints (rgba). */
  grad1: string;
  grad2: string;
}

export const THEMES: ColorTheme[] = [
  // Dark / Light are the classic neutral looks (what the old toggle gave),
  // now just two entries in the picker. Keep their keys as rosa/bellini so the
  // prerender default and any saved locks keep working.
  { key: "rosa",     name: "Dark",       base: "dark",  primary: "#ec4899", primary2: "#f43f5e", grad1: "rgba(236,72,153,.18)", grad2: "rgba(251,113,133,.12)" },
  { key: "bellini",  name: "Light",      base: "light", primary: "#db2777", primary2: "#ec4899", grad1: "rgba(219,39,119,.14)", grad2: "rgba(236,72,153,.10)" },
  { key: "barolo",   name: "Barolo",     base: "dark",  primary: "#ef4444", primary2: "#f87171", grad1: "rgba(239,68,68,.18)",  grad2: "rgba(248,113,113,.10)" },
  { key: "laguna",   name: "Laguna",     base: "dark",  primary: "#14b8a6", primary2: "#2dd4bf", grad1: "rgba(20,184,166,.18)", grad2: "rgba(45,212,191,.10)" },
  { key: "azzurro",  name: "Azzurro",    base: "light", primary: "#2563eb", primary2: "#3b82f6", grad1: "rgba(37,99,235,.14)",  grad2: "rgba(59,130,246,.10)" },
  { key: "notte",    name: "Notte Artica", base: "dark", primary: "#6366f1", primary2: "#818cf8", grad1: "rgba(99,102,241,.20)", grad2: "rgba(129,140,248,.12)" },
  { key: "indaco",   name: "Indaco",     base: "dark",  primary: "#8b5cf6", primary2: "#a78bfa", grad1: "rgba(139,92,246,.20)", grad2: "rgba(167,139,250,.12)" },
  { key: "smeraldo", name: "Smeraldo",   base: "light", primary: "#059669", primary2: "#10b981", grad1: "rgba(5,150,105,.14)",  grad2: "rgba(16,185,129,.10)" },
  { key: "oro",      name: "Nero Oro",   base: "dark",  primary: "#f59e0b", primary2: "#fbbf24", grad1: "rgba(245,158,11,.18)", grad2: "rgba(251,191,36,.10)" },
  { key: "savana",   name: "Savana",     base: "dark",  primary: "#f97316", primary2: "#fb923c", grad1: "rgba(249,115,22,.18)", grad2: "rgba(251,146,60,.10)" },
  { key: "espresso", name: "Espresso",   base: "light", primary: "#b45309", primary2: "#d97706", grad1: "rgba(180,83,9,.12)",   grad2: "rgba(217,119,6,.10)" },
  { key: "grafite",  name: "Grafite",    base: "dark",  primary: "#94a3b8", primary2: "#cbd5e1", grad1: "rgba(148,163,184,.16)", grad2: "rgba(203,213,225,.08)" },
];

export const THEME_MAP: Record<string, ColorTheme> = Object.fromEntries(
  THEMES.map((t) => [t.key, t])
);

const LOCK_KEY = "chatrio-theme-lock";

/** Convert a #rrggbb + alpha into an rgba() string (for translucent accents). */
function rgba(hex: string, a: number): string {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${a})`;
}

/**
 * Apply a theme's accent + tint vars to <html>. Does NOT touch the `.dark`
 * class or the React `theme` state — the caller owns that so React stays the
 * source of truth for the light/dark base.
 */
export function applyThemeVars(theme: ColorTheme): void {
  const el = document.documentElement;
  el.dataset.theme = theme.key;
  el.dataset.themeBase = theme.base;
  el.style.setProperty("--primary", theme.primary);
  el.style.setProperty("--primary-2", theme.primary2);
  el.style.setProperty("--bg-grad-1", theme.grad1);
  el.style.setProperty("--bg-grad-2", theme.grad2);
  el.style.setProperty("--input-focus", rgba(theme.primary, theme.base === "dark" ? 0.7 : 0.45));
}

export function getLockedKey(): string | null {
  try {
    return localStorage.getItem(LOCK_KEY);
  } catch {
    return null;
  }
}

export function lockTheme(key: string): void {
  try {
    localStorage.setItem(LOCK_KEY, key);
  } catch {
    /* storage unavailable */
  }
}

export function unlockTheme(): void {
  try {
    localStorage.removeItem(LOCK_KEY);
  } catch {
    /* storage unavailable */
  }
}

export function randomTheme(excludeKey?: string): ColorTheme {
  const pool = excludeKey ? THEMES.filter((t) => t.key !== excludeKey) : THEMES;
  return pool[Math.floor(Math.random() * pool.length)];
}

/**
 * Resolve the theme to show on this load: the locked one if present, otherwise
 * a random pick. Returns the theme plus whether it came from a lock.
 */
export function resolveInitialTheme(): { theme: ColorTheme; locked: boolean } {
  const lockedKey = getLockedKey();
  if (lockedKey && THEME_MAP[lockedKey]) {
    return { theme: THEME_MAP[lockedKey], locked: true };
  }
  return { theme: randomTheme(), locked: false };
}
