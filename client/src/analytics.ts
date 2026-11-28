// Lightweight GA4 (gtag) event helpers. The gtag snippet lives in
// public/index.html as G-PFV6PRM1N2. These wrappers are safe to call anywhere:
// they no-op when gtag is unavailable (prerender/SSR, ad-blockers, or before
// the tag has loaded) so they never throw into an auth flow.
type GtagFn = (...args: unknown[]) => void;

function getGtag(): GtagFn | null {
  if (typeof window === "undefined") return null;
  const g = (window as unknown as { gtag?: GtagFn }).gtag;
  return typeof g === "function" ? g : null;
}

export type SignupMethod = "password" | "email_code" | "google";

// GA4's recommended event for a completed account creation. The `method`
// parameter lets us split signups by auth path in GA4
// (Reports → Engagement → Events → sign_up → method). Mark `sign_up` as a
// Key event in GA4 Admin so it counts as a conversion.
export function trackSignup(method: SignupMethod): void {
  getGtag()?.("event", "sign_up", { method });
}
