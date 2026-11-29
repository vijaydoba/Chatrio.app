# Chatrio — Google Play Store listing copy (DRAFT 2026-11-29)

**Why this is a priority (from the morning battery):** `play.google.com` is the single most-cited
source across AI answers for "anonymous chat / talk to strangers / omegle alternative," and the
mobile **app-pack owns those SERPs** — real estate the web app literally cannot rank in. A Play
listing is simultaneously (a) a top-tier backlink + entity, (b) an AI-citation source, and (c)
app-pack presence. This is the highest-ceiling lever on the board.

**Scope decision for you:**
- **Recommended — ship as "Chatrio" (whole app):** a Capacitor wrapper over chatrio.app (random
  video/text chat + Circles + DMs). Targets the biggest queries → most app-pack value.
- **Alternative — ship "Circles" first:** if only the Circles wrapper is technically ready (per the
  existing Firebase/push work). Narrower keyword capture; still a real play.google.com entity.
- Copy below is written for the **whole-app "Chatrio"** positioning; Circles-only variant notes at the end.

Honesty guardrails applied: no invented ratings, awards, or user counts; every claim ("free",
"no sign-up", "no bots", "18+") is already true of the product.

---

## 1. Title (max 30 characters)
**Primary:** `Chatrio: Anonymous Chat` (23)
**Alt A:** `Chatrio – Talk to Strangers` (27)
**Alt B:** `Chatrio: Random Video Chat` (26)

> ASO note: the title is the heaviest-weighted keyword field on Play. "Anonymous Chat" is the
> strongest single two-word anchor (33k/mo, and our tracked term). Pick Primary unless you want to
> lead video.

## 2. Short description (max 80 characters)
**Primary:** `Free anonymous chat with strangers. Random video & text — no sign-up.` (68)
**Alt:** `Talk to strangers free: random video chat, text chat & local rooms. No login.` (78)

## 3. Full description (max 4000 characters — this draft ≈ 2,900)

```
Chatrio is a free, anonymous way to talk to strangers — random video chat, text chat, and local chat rooms, with no account and no download friction. Open it, get matched with a real person in seconds, and just talk.

No sign-up. No phone number. No profile to fill out. Anonymous by default — that's the whole point.

⚡ RANDOM VIDEO CHAT
Tap once and you're face-to-face with someone new. Skip to the next person anytime. It's the simple, spontaneous video chat with strangers that made sites like Omegle popular — rebuilt cleaner, safer, and mobile-first.

💬 TEXT CHAT WITH STRANGERS
Prefer typing? Start an anonymous text chat instead. Great for shy moments, slow nights, or when you just want to talk without the camera on.

📍 CIRCLES — LOCAL & TOPIC CHAT
Drop into anonymous chat rooms near you or around a shared interest. Meet people in your area or find your people by topic — still anonymous, still no account needed.

🤝 ADD FRIENDS (OPTIONAL)
Clicked with someone? Make a free optional account to add friends and pick up the conversation later. Everything else works with no account at all.

WHY PEOPLE USE CHATRIO
• 100% free — no paywalls, no per-minute fees, no premium gate on chatting
• Anonymous — no name, no number, no profile required
• Real people, matched in real time — no chatbots or AI pretending to be human
• Works instantly in the app — nothing to configure
• A modern, privacy-minded alternative to Omegle, Monkey, and other random chat apps

WHAT IT'S GOOD FOR
• Meeting new people and making friends online
• Practising a language with native speakers
• Beating boredom or a lonely night with real conversation
• Spontaneous video calls with strangers from around the world
• Finding local people to talk to through Circles

A WORD ON SAFETY
Chatrio is for adults 18+. We ask everyone to be respectful, and we give you fast tools to skip or report anyone who isn't. You stay anonymous — share only what you choose to.

Free to download. Free to chat. No sign-up to start.
Questions or feedback? Reach us at chatrioapp@gmail.com.
```

> ASO keyword coverage (woven in, not stuffed): anonymous chat, talk to strangers, random video
> chat, text chat with strangers, chat with strangers, meet new people, make friends online, local
> chat, chat rooms, omegle alternative, monkey alternative, random chat app, video chat with strangers.

## 4. Store assets checklist (what you must supply at upload)
| Asset | Spec | Status |
|---|---|---|
| App icon | 512×512 PNG, 32-bit | Reuse the rebranded hot-pink mascot icon (see `homepage-mascot` assets) |
| Feature graphic | 1024×500 PNG/JPG | Needs creation — hot-pink brand, mascot + "Anonymous Chat. No sign-up." |
| Phone screenshots | 2–8, min 1080px, 16:9 or 9:16 | Capture: video-chat match, text chat, Circles map/rooms, "no sign-up" splash |
| Short description | 80 char | ✅ above |
| Full description | 4000 char | ✅ above |
| App category | Social / Communication | Recommend **Social** |
| Content rating | IARC questionnaire → likely Mature 17+ | Declare user-generated content + anonymity honestly |
| Privacy policy URL | required | https://chatrio.app/privacy ✅ live |
| Data safety form | required | Declare: optional account email; no sale of data; chats not stored |

## 5. Pre-launch notes
- **Package name is permanent** — pick carefully (e.g. `app.chatrio` / `app.chatrio.android`).
- Data-safety form must match reality: random chats aren't logged; optional accounts store email +
  sign-in method only (same facts the data-story uses). Don't over-declare.
- Content rating: be upfront about live user-generated video/text + 18+ — mis-rating risks takedown.
- First release: **closed testing track** with ~12 testers for 14 days is now required before you
  can go to production (Google's newer personal-developer rule). Factor that into timing.

## 6. "Circles-only" variant (if that's what ships first)
- **Title:** `Circles: Local Anonymous Chat` (29)
- **Short:** `Anonymous local chat rooms near you. Meet people nearby — no sign-up.` (68)
- Full description: keep the CIRCLES + TEXT CHAT + ADD FRIENDS blocks above, drop random-video-chat
  framing, lead with "local / nearby / chat rooms" (targets 'local chat', 'chat rooms near me',
  'meet people nearby' — lower volume, less app-pack competition, easier first win).
