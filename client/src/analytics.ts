// Lightweight GA4 (gtag) event helpers. The gtag snippet lives in
// public/index.html as G-PFV6PRM1N2. These wrappers are safe to call anywhere:
// they no-op when gtag is unavailable (prerender/SSR, ad-blockers, or before
// the tag has loaded) so they never throw into a product flow.
//
// Event taxonomy — mark the ⭐ events as Key events in GA4
// (Admin → Events → toggle "Mark as key event") so they count as conversions:
//   sign_up ⭐            account created              { method }
//   chat_start           entered the text-chat queue  { surface:"text" }
//   video_start          entered the video queue      { surface:"video", reconnect }
//   match_found ⭐        paired with a stranger       { surface:"text"|"video" }
//   first_message_sent ⭐ first message this pairing   { surface:"text"|"video" }
//   add_friend           friend request from a call   {}
//   circle_join          joined/created a nearby group { source:"join"|"create" }
//   circle_intro_sent ⭐  intro sent to someone nearby { }
//   waitlist_signup ⭐    joined the Circles waitlist  { source:"circles" }
type GtagFn = (...args: unknown[]) => void;

function getGtag(): GtagFn | null {
  if (typeof window === "undefined") return null;
  const g = (window as unknown as { gtag?: GtagFn }).gtag;
  return typeof g === "function" ? g : null;
}

// Single choke point so every event goes out the same safe, no-op-able path.
function track(event: string, params: Record<string, unknown> = {}): void {
  getGtag()?.("event", event, params);
}

export type SignupMethod = "password" | "email_code" | "google";
export type ChatSurface = "text" | "video";

// GA4's recommended event for a completed account creation. The `method`
// parameter lets us split signups by auth path in GA4
// (Reports → Engagement → Events → sign_up → method).
export function trackSignup(method: SignupMethod): void {
  track("sign_up", { method });
}

// ── Random chat funnel ──
// User tapped "New Chat" and entered the text-chat queue.
export function trackChatStart(): void {
  track("chat_start", { surface: "text" });
}

// User tapped "Start Video Chat" — camera granted, entered the video queue.
export function trackVideoStart(reconnect = false): void {
  track("video_start", { surface: "video", reconnect });
}

// Paired with a stranger. Fires on both surfaces — segment by `surface` in GA4.
export function trackMatchFound(surface: ChatSurface): void {
  track("match_found", { surface });
}

// The user sent their first message to a stranger this pairing — the signal a
// match became a real conversation. Call once per pairing (callers guard it).
export function trackFirstMessage(surface: ChatSurface): void {
  track("first_message_sent", { surface });
}

// User sent a friend request from the video call screen.
export function trackAddFriend(): void {
  track("add_friend");
}

// ── Circles (local / nearby) ──
// User joined an existing nearby group or created a new one.
export function trackCircleJoin(source: "join" | "create"): void {
  track("circle_join", { source });
}

// User sent an intro to someone nearby — the core Circles-local conversion.
export function trackCircleIntroSent(): void {
  track("circle_intro_sent");
}

// User joined the Circles email waitlist (the /circles coming-soon capture).
export function trackWaitlistSignup(): void {
  track("waitlist_signup", { source: "circles" });
}
