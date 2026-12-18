import React, { useState } from "react";
import {
  usePassport, TOTAL_COUNTRIES, ACHIEVEMENTS, CONTINENT_COUNT, metricValue,
} from "../passport";
import WorldMap from "./WorldMap";
import { IconGlobe } from "./icons";
import "./passport.css";

export default function Passport({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [tab, setTab] = useState<"flags" | "achievements">("flags");
  const { met, stats, ctx } = usePassport();
  if (!open) return null;

  const pct = Math.round((ctx.flags / TOTAL_COUNTRIES) * 100);
  const metList = Object.entries(met).sort((a, b) => (b[1].firstMet || 0) - (a[1].firstMet || 0));
  const earned = ACHIEVEMENTS.filter((a) => metricValue(a.metric, ctx) >= a.goal).length;

  return (
    <div className="plus-overlay" onClick={onClose}>
      <div className="passport-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Passport">
        <div className="region-sheet-head">
          <h3><span className="g-head-ico"><IconGlobe /></span> Passport</h3>
          <button className="plus-close" onClick={onClose} aria-label="Close">×</button>
        </div>

        {/* World map — a pin lights up wherever you've connected */}
        <WorldMap met={met} />

        {/* Progress */}
        <div className="pp-flags-big">
          <b>{ctx.flags}</b> <span>of {TOTAL_COUNTRIES} flags</span>
          <span className="pp-pct">{pct}% of all flags</span>
        </div>
        <div className="pp-bar"><span style={{ width: `${Math.max(2, pct)}%` }} /></div>

        {/* Stats */}
        <div className="pp-stats">
          <div className="pp-stat"><b>{ctx.continents}<span className="pp-stat-of"> of {CONTINENT_COUNT}</span></b><span>Continents</span></div>
          <div className="pp-stat"><b>{ctx.chats}</b><span>Real chats</span></div>
          <div className="pp-stat"><b>{stats.streak}</b><span>Day streak</span></div>
          <div className="pp-stat"><b>{stats.best}</b><span>Best streak</span></div>
        </div>

        {/* Tabs */}
        <div className="pp-tabs">
          <button className={`pp-tab${tab === "flags" ? " on" : ""}`} onClick={() => setTab("flags")}>
            Flags <span className="pp-tab-n">{ctx.flags}</span>
          </button>
          <button className={`pp-tab${tab === "achievements" ? " on" : ""}`} onClick={() => setTab("achievements")}>
            Achievements <span className="pp-tab-n">{earned}/{ACHIEVEMENTS.length}</span>
          </button>
        </div>

        {tab === "flags" ? (
          metList.length ? (
            <div className="pp-flag-grid">
              {metList.map(([code, c]) => (
                <div key={code} className="pp-flag" title={c.name || code}>
                  <span className="pp-flag-emoji">{c.flag || "🏳️"}</span>
                  <span className="pp-flag-name">{c.name || code}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="pp-empty">No flags yet. Start a chat — you collect a flag for every country you meet. 🌍</div>
          )
        ) : (
          <div className="pp-ach-grid">
            {ACHIEVEMENTS.map((a) => {
              const val = metricValue(a.metric, ctx);
              const done = val >= a.goal;
              const p = Math.min(100, Math.round((val / a.goal) * 100));
              return (
                <div key={a.id} className={`pp-ach${done ? " done" : ""}`}>
                  <div className="pp-ach-badge">{done ? "✓" : a.goal}</div>
                  <div className="pp-ach-body">
                    <div className="pp-ach-top"><b>{a.icon} {a.name}</b></div>
                    <div className="pp-ach-desc">{a.desc}</div>
                    {!done && <div className="pp-ach-row"><div className="pp-ach-bar"><span style={{ width: `${Math.max(3, p)}%` }} /></div><span className="pp-ach-count">{Math.min(val, a.goal)} of {a.goal}</span></div>}
                  </div>
                </div>
              );
            })}
          </div>
        )}
        <div className="pp-fineprint">Saved only on this device. Clearing site data removes it.</div>
      </div>
    </div>
  );
}
