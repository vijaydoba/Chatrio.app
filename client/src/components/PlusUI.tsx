import React, { useState } from "react";
import { PLUS_PERKS, PLUS_PRICE } from "../premium";
import { REGION_GROUPS, COUNTRIES, REGION_WEIGHTS } from "../data/regions";
import { useOnlineCount, formatCount } from "./OnlineCount";

// ─── Upgrade / manage modal ──────────────────────────────────────────────────
export function PlusModal({
  open,
  onClose,
  plus,
  onToggle,
}: {
  open: boolean;
  onClose: () => void;
  plus: boolean;
  onToggle: (v: boolean) => void;
}) {
  const [cycle, setCycle] = useState<"monthly" | "yearly">("yearly");
  if (!open) return null;
  const price = cycle === "yearly" ? PLUS_PRICE.yearly : PLUS_PRICE.monthly;
  const suffix = cycle === "yearly" ? "/yr" : "/mo";
  return (
    <div className="plus-overlay" onClick={onClose}>
      <div className="plus-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Chatrio Plus">
        <button className="plus-close" onClick={onClose} aria-label="Close">×</button>
        <div className="plus-head">
          <div className="plus-logo">✦</div>
          <h2 className="plus-title">Chatrio <span>Plus</span></h2>
          <p className="plus-tagline">Unlock everything. Meet exactly who you want.</p>
        </div>

        <ul className="plus-perks">
          {PLUS_PERKS.map((p) => (
            <li className="plus-perk" key={p.title}>
              <span className="plus-perk-ico">{p.icon}</span>
              <span className="plus-perk-txt">
                <b>{p.title}</b>
                <span>{p.desc}</span>
              </span>
            </li>
          ))}
        </ul>

        {!plus ? (
          <>
            <div className="plus-cycle">
              <button className={`plus-cycle-btn${cycle === "monthly" ? " on" : ""}`} onClick={() => setCycle("monthly")}>
                Monthly<span>{PLUS_PRICE.monthly}/mo</span>
              </button>
              <button className={`plus-cycle-btn${cycle === "yearly" ? " on" : ""}`} onClick={() => setCycle("yearly")}>
                <span className="plus-save">Save 50%</span>
                Yearly<span>{PLUS_PRICE.yearly}/yr</span>
              </button>
            </div>
            <button className="plus-cta" onClick={() => onToggle(true)}>
              Unlock Chatrio Plus — {price}{suffix}
            </button>
            <p className="plus-fineprint">
              Demo build: this unlocks instantly, no charge. Payment checkout isn't wired up yet.
            </p>
          </>
        ) : (
          <>
            <div className="plus-active-banner">✦ Chatrio Plus is active — enjoy!</div>
            <button className="plus-cta ghost" onClick={() => onToggle(false)}>Turn off (demo)</button>
          </>
        )}
      </div>
    </div>
  );
}

// ─── Teleport: region / country picker ───────────────────────────────────────
export function RegionPicker({
  open,
  onClose,
  value,
  onChange,
}: {
  open: boolean;
  onClose: () => void;
  value: string;
  onChange: (id: string) => void;
}) {
  const online = useOnlineCount();
  const [q, setQ] = useState("");
  if (!open) return null;
  // Illustrative per-region headcount from the shared OnlineNow figure.
  const est = (id: string) => formatCount(Math.max(3, Math.round(online * (REGION_WEIGHTS[id] ?? 0.02))));
  const filtered = COUNTRIES.filter((c) => c.label.toLowerCase().includes(q.trim().toLowerCase()));
  const pick = (id: string) => {
    onChange(id);
    onClose();
  };
  return (
    <div className="plus-overlay" onClick={onClose}>
      <div className="region-sheet" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Choose a region">
        <div className="region-sheet-head">
          <h3>🌍 Teleport</h3>
          <button className="plus-close" onClick={onClose} aria-label="Close">×</button>
        </div>
        <p className="region-sheet-sub">Choose where in the world your matches come from.</p>

        <div className="region-groups">
          {REGION_GROUPS.map((g) => (
            <button key={g.id} className={`region-group${value === g.id ? " on" : ""}`} onClick={() => pick(g.id)}>
              <span className="region-flag">{g.flag}</span>
              <span className="region-g-label">{g.label}</span>
              <span className="region-count">~{est(g.id)}</span>
            </button>
          ))}
        </div>

        <div className="region-divider"><span>or pick a country</span></div>

        <input
          className="region-search"
          placeholder="Search countries…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <div className="region-countries">
          {filtered.map((c) => (
            <button key={c.id} className={`region-chip${value === c.id ? " on" : ""}`} onClick={() => pick(c.id)}>
              <span className="region-flag">{c.flag}</span>
              {c.label}
            </button>
          ))}
          {filtered.length === 0 && <div className="region-empty">No countries match “{q}”.</div>}
        </div>
      </div>
    </div>
  );
}

// ─── In-chat games / icebreakers ─────────────────────────────────────────────
const GAME_PROMPTS = [
  "🎲 Would you rather travel to the past or the future?",
  "💭 Two truths and a lie — you go first!",
  "🎬 What's the last movie or show you actually loved?",
  "🌍 If you could wake up anywhere tomorrow, where?",
  "🎵 What song is on repeat for you right now?",
  "🍕 Pineapple on pizza — defend your answer.",
  "😂 What's your most useless hidden talent?",
  "☕ Coffee, tea, or something stronger?",
  "📱 First app you open every morning?",
  "🔥 Unpopular opinion you'll stand by?",
];

export function GamesSheet({
  open,
  onClose,
  onPick,
}: {
  open: boolean;
  onClose: () => void;
  onPick: (text: string) => void;
}) {
  if (!open) return null;
  return (
    <div className="plus-overlay" onClick={onClose}>
      <div className="games-sheet" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Games and icebreakers">
        <div className="region-sheet-head">
          <h3>🎮 Break the ice</h3>
          <button className="plus-close" onClick={onClose} aria-label="Close">×</button>
        </div>
        <p className="region-sheet-sub">Tap one to send it to your match.</p>
        <div className="games-list">
          {GAME_PROMPTS.map((g, i) => (
            <button key={i} className="game-prompt" onClick={() => onPick(g)}>
              {g}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
