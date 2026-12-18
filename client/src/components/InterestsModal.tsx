import React from "react";

// Fixed interest categories (TwoStrangers-style). selectedTopics stores these
// ids; both partners must share one to interest-match. No custom "add your own".
export const INTERESTS = [
  { id: "deep", label: "Deep talk", emoji: "🧠" },
  { id: "bored", label: "Just bored", emoji: "🥱" },
  { id: "friends", label: "Make friends", emoji: "🤝" },
  { id: "english", label: "Practice English", emoji: "🗣️" },
  { id: "advice", label: "Need advice", emoji: "💬" },
  { id: "latenight", label: "Late night thoughts", emoji: "🌙" },
  { id: "music", label: "Music", emoji: "🎧" },
  { id: "gaming", label: "Gaming", emoji: "🎮" },
  { id: "politics", label: "Politics", emoji: "🏛️" },
  { id: "anime", label: "Anime", emoji: "🌸" },
  { id: "sports", label: "Sports", emoji: "⚽" },
  { id: "memes", label: "Memes and jokes", emoji: "😂" },
];
export const MAX_INTERESTS = 5;

export default function InterestsModal({
  open,
  onClose,
  selected,
  onToggle,
  onClear,
}: {
  open: boolean;
  onClose: () => void;
  selected: string[];
  onToggle: (id: string) => void;
  onClear: () => void;
}) {
  if (!open) return null;
  const count = selected.length;
  return (
    <div className="plus-overlay" onClick={onClose}>
      <div className="interests-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Interests">
        <div className="region-sheet-head">
          <h3>Interests</h3>
          <button className="plus-close" onClick={onClose} aria-label="Close">×</button>
        </div>
        <p className="interests-sub">
          Pick up to {MAX_INTERESTS} interests. If possible you'll be matched with someone who shares them — otherwise with anyone after a few seconds.
        </p>
        <div className="interests-grid">
          {INTERESTS.map((it) => {
            const on = selected.includes(it.id);
            const full = count >= MAX_INTERESTS && !on;
            return (
              <button
                key={it.id}
                className={`interest-card${on ? " on" : ""}`}
                onClick={() => onToggle(it.id)}
                disabled={full}
                aria-pressed={on}
              >
                <span className="interest-emoji">{it.emoji}</span>
                <span className="interest-label">{it.label}</span>
              </button>
            );
          })}
        </div>
        <div className="interests-status">
          {count === 0 ? "No interests picked: you meet anyone." : `${count} of ${MAX_INTERESTS} picked.`}
        </div>
        <div className="interests-actions">
          <button className="interests-anyone" onClick={onClear}>Anyone</button>
          <button className="interests-done" onClick={onClose}>Done</button>
        </div>
      </div>
    </div>
  );
}
