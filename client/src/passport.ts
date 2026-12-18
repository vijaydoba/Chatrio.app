// ─── Passport ────────────────────────────────────────────────────────────────
// Collect a flag for every country you get matched with, plus chats, streaks,
// games played and time milestones. All client-side in localStorage; Chat.tsx
// records a country on each match (recordMetCountry), a chat on the first message
// (recordChat), chat length on disconnect (recordChatDuration), and ChatGames
// records a game when one is played (recordGamePlayed).

import { useEffect, useState } from "react";

export const TOTAL_COUNTRIES = 195;
const STATS_KEY = "passportStats";
const MET_KEY = "metCountries";
const GAMES_KEY = "passportGames";
export const PASSPORT_EVENT = "passport-change";

export type MetCountry = { name?: string; flag?: string; ll?: [number, number]; firstMet?: number };
export type MetMap = Record<string, MetCountry>;
export type Stats = { chats: number; streak: number; best: number; lastDate?: string; nightOwl: number; longTalk: number; friends: number; translation: number };

// Country → continent, 5-continent model (Americas combined) to match the
// "collect flags from all 5 inhabited continents" goal.
const CONTINENT: Record<string, string> = {
  US: "AM", CA: "AM", MX: "AM", GT: "AM", CU: "AM", DO: "AM", CR: "AM", PA: "AM", JM: "AM",
  BR: "AM", AR: "AM", CO: "AM", CL: "AM", PE: "AM", VE: "AM", EC: "AM", BO: "AM", UY: "AM", PY: "AM",
  GB: "EU", IE: "EU", FR: "EU", DE: "EU", ES: "EU", IT: "EU", NL: "EU", SE: "EU", NO: "EU", FI: "EU",
  DK: "EU", PL: "EU", RU: "EU", UA: "EU", RO: "EU", PT: "EU", BE: "EU", CH: "EU", AT: "EU", GR: "EU",
  CZ: "EU", HU: "EU", RS: "EU",
  IN: "AS", PK: "AS", BD: "AS", PH: "AS", ID: "AS", JP: "AS", KR: "AS", CN: "AS", TH: "AS", VN: "AS",
  MY: "AS", SG: "AS", TR: "AS", SA: "AS", AE: "AS", IL: "AS", IQ: "AS", IR: "AS", KZ: "AS", NP: "AS", LK: "AS",
  NG: "AF", ZA: "AF", EG: "AF", KE: "AF", GH: "AF", MA: "AF", DZ: "AF", TN: "AF", ET: "AF", TZ: "AF", UG: "AF",
  AU: "OC", NZ: "OC", FJ: "OC", PG: "OC",
};
export const CONTINENT_COUNT = 5;

export type Metric = "flags" | "chats" | "streak" | "continents" | "games" | "longtalk" | "nightowl" | "friends" | "translation";
export type Achievement = { id: string; name: string; desc: string; goal: number; metric: Metric; icon: string };

// The full 18, matching the TwoStrangers set. Two (translation, friends) depend
// on features Chatrio's anonymous chat doesn't have yet, so they stay at 0 for
// now — kept for parity; wire them up when those features ship.
export const ACHIEVEMENTS: Achievement[] = [
  { id: "f1", name: "First flag", desc: "Get your first flag.", goal: 1, metric: "flags", icon: "🚩" },
  { id: "f5", name: "Five flags", desc: "Collect 5 flags.", goal: 5, metric: "flags", icon: "🏴" },
  { id: "f10", name: "Ten flags", desc: "Collect 10 flags.", goal: 10, metric: "flags", icon: "🎌" },
  { id: "f25", name: "Twenty-five flags", desc: "Collect 25 flags.", goal: 25, metric: "flags", icon: "🏁" },
  { id: "f50", name: "Fifty flags", desc: "Collect 50 flags.", goal: 50, metric: "flags", icon: "🚩" },
  { id: "f100", name: "One hundred flags", desc: "Collect 100 flags.", goal: 100, metric: "flags", icon: "🏳️‍🌈" },
  { id: "c2", name: "Two continents", desc: "Collect flags from 2 continents.", goal: 2, metric: "continents", icon: "🧭" },
  { id: "c4", name: "Four continents", desc: "Collect flags from 4 continents.", goal: 4, metric: "continents", icon: "🗺️" },
  { id: "c5", name: "Every continent", desc: "A flag from all 5 inhabited continents.", goal: 5, metric: "continents", icon: "🌍" },
  { id: "ch10", name: "Ten chats", desc: "Have 10 real chats.", goal: 10, metric: "chats", icon: "💬" },
  { id: "ch100", name: "One hundred chats", desc: "Have 100 real chats.", goal: 100, metric: "chats", icon: "🗯️" },
  { id: "long", name: "Long talk", desc: "Stay in one chat for 15 minutes or more.", goal: 1, metric: "longtalk", icon: "⏳" },
  { id: "s3", name: "Three days in a row", desc: "Have a real chat on 3 days in a row.", goal: 3, metric: "streak", icon: "🔥" },
  { id: "s7", name: "A week in a row", desc: "Have a real chat on 7 days in a row.", goal: 7, metric: "streak", icon: "📅" },
  { id: "g5", name: "Five games", desc: "Play 5 different games.", goal: 5, metric: "games", icon: "🎲" },
  { id: "tr", name: "Bridge builder", desc: "Have 5 chats where translation helped.", goal: 5, metric: "translation", icon: "🌐" },
  { id: "fr", name: "First friend", desc: "Add someone as a friend and be added back.", goal: 1, metric: "friends", icon: "🤝" },
  { id: "owl", name: "Night owl", desc: "Start a real chat between midnight and 5am.", goal: 1, metric: "nightowl", icon: "🦉" },
];

export function getMet(): MetMap {
  try { return JSON.parse(localStorage.getItem(MET_KEY) || "{}"); } catch { return {}; }
}
export function getStats(): Stats {
  try {
    const s = JSON.parse(localStorage.getItem(STATS_KEY) || "{}");
    return { chats: s.chats || 0, streak: s.streak || 0, best: s.best || 0, lastDate: s.lastDate, nightOwl: s.nightOwl || 0, longTalk: s.longTalk || 0, friends: s.friends || 0, translation: s.translation || 0 };
  } catch {
    return { chats: 0, streak: 0, best: 0, nightOwl: 0, longTalk: 0, friends: 0, translation: 0 };
  }
}
function gamesPlayed(): string[] {
  try { return JSON.parse(localStorage.getItem(GAMES_KEY) || "[]"); } catch { return []; }
}
function saveStats(s: Stats) {
  try { localStorage.setItem(STATS_KEY, JSON.stringify(s)); } catch { /* ignore */ }
  window.dispatchEvent(new Event(PASSPORT_EVENT));
}

// A "real chat" (once per pairing, on the first message): bump count, roll the
// day streak, and flag the night-owl window.
export function recordChat(): void {
  const s = getStats();
  s.chats += 1;
  const now = new Date();
  const today = now.toDateString();
  if (s.lastDate !== today) {
    const yesterday = new Date(Date.now() - 86400000).toDateString();
    s.streak = s.lastDate === yesterday ? s.streak + 1 : 1;
    s.best = Math.max(s.best, s.streak);
    s.lastDate = today;
  }
  if (now.getHours() < 5) s.nightOwl = 1;
  saveStats(s);
}
export function recordChatDuration(seconds: number): void {
  if (seconds < 900) return;
  const s = getStats();
  if (!s.longTalk) { s.longTalk = 1; saveStats(s); }
}
export function recordGamePlayed(id: string): void {
  const g = gamesPlayed();
  if (g.includes(id)) return;
  g.push(id);
  try { localStorage.setItem(GAMES_KEY, JSON.stringify(g)); } catch { /* ignore */ }
  window.dispatchEvent(new Event(PASSPORT_EVENT));
}

export function continentsMet(met: MetMap): number {
  const set = new Set<string>();
  for (const code of Object.keys(met)) { const c = CONTINENT[code]; if (c) set.add(c); }
  return set.size;
}

export type Ctx = { flags: number; chats: number; best: number; continents: number; games: number; longTalk: number; nightOwl: number; friends: number; translation: number };
export function metricValue(metric: Metric, ctx: Ctx): number {
  switch (metric) {
    case "flags": return ctx.flags;
    case "chats": return ctx.chats;
    case "streak": return ctx.best;
    case "continents": return ctx.continents;
    case "games": return ctx.games;
    case "longtalk": return ctx.longTalk;
    case "nightowl": return ctx.nightOwl;
    case "friends": return ctx.friends;
    case "translation": return ctx.translation;
  }
}

// Equirectangular projection → percentage coords for the world-map dots.
export function project(ll: [number, number]): { x: number; y: number } {
  const [lat, lon] = ll;
  return { x: ((lon + 180) / 360) * 100, y: ((90 - lat) / 180) * 100 };
}

// Live snapshot that re-reads on the passport-change event.
export function usePassport() {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const on = () => setTick((t) => t + 1);
    window.addEventListener(PASSPORT_EVENT, on);
    window.addEventListener("storage", on);
    return () => { window.removeEventListener(PASSPORT_EVENT, on); window.removeEventListener("storage", on); };
  }, []);
  void tick;
  const met = getMet();
  const stats = getStats();
  const ctx: Ctx = {
    flags: Object.keys(met).length,
    chats: stats.chats,
    best: stats.best,
    continents: continentsMet(met),
    games: gamesPlayed().length,
    longTalk: stats.longTalk,
    nightOwl: stats.nightOwl,
    friends: stats.friends,
    translation: stats.translation,
  };
  return { met, stats, ctx };
}
