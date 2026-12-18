// ─── Chatrio Plus ────────────────────────────────────────────────────────────
// Lightweight client-side premium flag + the shared perk/pricing data used by
// the upgrade modal and the lobby teasers.
//
// IMPORTANT: this is a *UI + feature-gate* layer only. The flag unlocks the
// premium UI; it does NOT process a real payment. The "Upgrade" button in
// PlusModal flips this flag locally so the unlocked experience can be demoed.
// Wire real billing (Stripe) to setPlusFlag(true) before charging anyone, and
// note that several perks (Teleport region filtering, Priority matching) also
// need matching-server support to take real effect — see Chat.tsx emit hints.
import { useCallback, useEffect, useState } from "react";

const PLUS_KEY = "chatrioPlus";
const PLUS_EVENT = "chatrio-plus-change";

// Launch switch: while true, every Plus perk is unlocked for everyone and the
// upgrade prompts are hidden — "all premium features free for now". Flip to
// false to re-enable the paywall; all the gating logic is still in place.
export const PLUS_FREE_FOR_ALL = true;

// Placeholder pricing shown in the modal — change freely; nothing charges yet.
export const PLUS_PRICE = { monthly: "$4.99", yearly: "$29.99" };

export type Perk = { icon: string; title: string; desc: string };

export const PLUS_PERKS: Perk[] = [
  { icon: "🌍", title: "Teleport", desc: "Match with people from any country or region you choose." },
  { icon: "✍️", title: "Custom interests", desc: "Add your own topics beyond the presets for sharper matches." },
  { icon: "🎮", title: "Games & icebreakers", desc: "Break the silence with built-in prompts and mini games." },
  { icon: "⭐", title: "Priority matching", desc: "Jump the queue and get connected faster." },
  { icon: "📍", title: "See their location", desc: "Reveal your match's country and how far away they are." },
  { icon: "👑", title: "Gold Plus badge", desc: "Stand out with a gold badge next to your name." },
  { icon: "🚫", title: "Ad-free", desc: "No ads, anywhere on Chatrio." },
];

export function isPlus(): boolean {
  if (PLUS_FREE_FOR_ALL) return true;
  try {
    return localStorage.getItem(PLUS_KEY) === "1";
  } catch {
    return false;
  }
}

export function setPlusFlag(v: boolean): void {
  try {
    if (v) localStorage.setItem(PLUS_KEY, "1");
    else localStorage.removeItem(PLUS_KEY);
  } catch {
    /* storage unavailable (private mode) — flag just won't persist */
  }
  // Notify every usePlus() consumer in this tab (storage event only fires
  // cross-tab, so we dispatch our own same-tab event too).
  window.dispatchEvent(new Event(PLUS_EVENT));
}

export function usePlus(): [boolean, (v: boolean) => void] {
  const [plus, setPlusState] = useState<boolean>(() => isPlus());
  useEffect(() => {
    const sync = () => setPlusState(isPlus());
    window.addEventListener(PLUS_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(PLUS_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  const set = useCallback((v: boolean) => setPlusFlag(v), []);
  return [plus, set];
}
