import { useEffect, useState } from "react";
import {
  THEMES,
  THEME_MAP,
  ColorTheme,
  ThemeBase,
  applyThemeVars,
  getLockedKey,
  lockTheme,
  unlockTheme,
  randomTheme,
} from "../themes";
import "./theme-picker.css";

interface ThemePickerProps {
  open: boolean;
  onClose: () => void;
  /** Keep React's light/dark base in sync with the chosen theme. */
  onBaseChange: (base: ThemeBase) => void;
}

export default function ThemePicker({ open, onClose, onBaseChange }: ThemePickerProps) {
  // The active theme key is driven by the <html data-theme> the first-paint
  // script set; fall back to the brand default.
  const [activeKey, setActiveKey] = useState<string>(
    () => document.documentElement.dataset.theme || "rosa"
  );
  const [lockedKey, setLockedKey] = useState<string | null>(() => getLockedKey());

  // Close on Escape.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const applyTheme = (theme: ColorTheme) => {
    applyThemeVars(theme);
    onBaseChange(theme.base);
    setActiveKey(theme.key);
  };

  const handlePick = (theme: ColorTheme) => {
    applyTheme(theme);
    // Picking a theme from the list locks it in — an explicit choice should
    // survive reloads, just like the "lock" button.
    lockTheme(theme.key);
    setLockedKey(theme.key);
  };

  const handleLockToggle = () => {
    if (lockedKey) {
      unlockTheme();
      setLockedKey(null);
    } else {
      lockTheme(activeKey);
      setLockedKey(activeKey);
    }
  };

  const handleSurprise = () => {
    const next = randomTheme(activeKey);
    applyTheme(next);
    // "Surprise me" is a roll, not a commitment — leave it unlocked.
    unlockTheme();
    setLockedKey(null);
  };

  if (!open) return null;

  const isLocked = lockedKey !== null;

  return (
    <div className="tp-overlay" onClick={onClose}>
      <div
        className="tp-modal"
        role="dialog"
        aria-label="Color themes"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="tp-head">
          <h2 className="tp-title">Themes</h2>
          <button className="tp-close" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>

        <div className="tp-grid">
          {THEMES.map((t) => (
            <button
              key={t.key}
              className={`tp-card${t.key === activeKey ? " is-active" : ""}`}
              data-theme-base={t.base}
              onClick={() => handlePick(t)}
              aria-pressed={t.key === activeKey}
            >
              <span className="tp-card-name">{t.name}</span>
              <span className="tp-swatches" aria-hidden="true">
                <i style={{ background: t.primary }} />
                <i style={{ background: t.primary2 }} />
                <i style={{ background: t.primary }} />
                <i style={{ background: t.primary2 }} />
                <i style={{ background: t.primary }} />
                <i style={{ background: t.primary2 }} />
              </span>
            </button>
          ))}
        </div>

        <div className="tp-actions">
          <button
            className={`tp-btn${isLocked ? " is-on" : ""}`}
            onClick={handleLockToggle}
          >
            {isLocked ? "🔓 Unlock theme" : "🔒 Lock this theme"}
          </button>
          <button className="tp-btn" onClick={handleSurprise}>
            🎲 Surprise me
          </button>
        </div>

        <p className="tp-foot">
          {isLocked
            ? `Locked to ${THEME_MAP[lockedKey!]?.name ?? lockedKey}. Unlock to get a random theme each visit.`
            : "Every visit starts with a random theme. Lock one to keep it."}
        </p>
      </div>
    </div>
  );
}
