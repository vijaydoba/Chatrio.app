# Chatrio off-site SEO campaign — working files

Lever (per the omezy teardown): **referring domains, not content.** Chatrio = 42 RDs vs omezy's 597.
On-site is clean (0 audit issues, GEO 89); the only gap is off-site links. These files run that campaign.

## Files in this folder
| File | What it is |
|---|---|
| `submission-manifest.json` | Canonical copy set (taglines, descriptions, tags, real asset URLs). Reuse for every directory. |
| `submissions-log.json` | Idempotent log — **source of truth**; check before any submit, append after each. |
| `directory-field-map-2026-12-03.md` | Per-directory field map triaging the "52 places" TikTok list vs Chatrio's fit. |
| `directory-self-submit-packet.md` | Copy-paste fields + fit-filtered directory list for YOU to self-submit (account-gated). |
| `directory-batch-2026-12-05.md` | **Fresh batch beyond TikTok-52**: net-new self-submit directories (Track A) + editorial omegle-alternative listicles that AI cites (Track B). |
| `backlink-work-2026-12-05.md` | **Execution packet**: Track A forms PRE-FILLED (paste+click) + Track B listicle outreach emails READY TO SEND. Prepared 2026-12-05 (no-login path). |
| `outreach-batch-2026-11-25.md` | Niche omegle-alternative listicle outreach: 6 SEND / 8 CUT + ready drafts. |

## The "50-site backlink process" — status (last driven 2026-12-04)
Source list = TikTok "52 places to get backlinks for your SaaS app". Of 52, ~30 are wrong category
(B2B / AI-tool / dev / OSS) and correctly **omitted**. Of the ~11 that FIT a free consumer anonymous-chat
app, here is where each stands. Full details per row in `submissions-log.json`.

| Directory | DR | Status | Note |
|---|---|---|---|
| **Crunchbase** | 92 | ✅ **Submitted** | Full company profile, in review → crunchbase.com/organization/chatrio |
| **F6S** | 82 | ✅ **Live** | f6s.com/chatrio — full profile + chatrio.app link (nofollow entity) |
| **Uneed** | 76 | ✅ **Scheduled** | Free launch 2026-05-26; needs 10 upvotes to stay / 20 for dofollow |
| **AlternativeTo** | — | ✅ Prior | Submitted + $19 priority (from Nov campaign) |
| **SaaSHub** | — | ✅ Prior | Live at saashub.com/chatrio |
| **Alternative.me** | 73 | 🟡 **Draft saved** | BLOCKED: verify chatrioapp@gmail.com email, then Edit→Submit the draft |
| **StartupBase** | 60 | 🟡 **Draft, decision needed** | Free = homepage badge + nofollow; $25 = dofollow. Not launched. |
| **LaunchingNext** | 55 | ⏭️ Abandoned | Flaky form wipes radios on re-render; anti-bot "2+3"; lowest value |
| **Fazier** | 85 | ⏭️ Skip | Free tier demands reciprocal homepage badge |
| **Indie Hackers** | 77 | ⏭️ Profile only | Self-serve product pages deprecated; no chatrio.app slot (nofollow anyway) |
| **Wellfound** | 90 | ⏭️ Skip | Needs recruiter onboarding; login is job-seeker account; nofollow |
| **Trustpilot** | 92 | ⏭️ Skip | User's call — no confirmation email received |
| **Awesome Tools** | — | ⏭️ Skip | Parked (reciprocal badge + $49); decided 2026-11-28 |

**Net from the 2026-12-04 drive:** +3 real listings (Crunchbase, F6S, Uneed) on top of the 2 prior.

## Track A fresh batch — driven 2026-12-05 (`directory-batch-2026-12-05.md`)
Logged in via Google OAuth (chatrioapp@gmail.com) where needed.

| Directory | DR | Status | Note |
|---|---|---|---|
| **SideProjectors** | ~55 | ✅ **Submitted (free)** | Full showcase listing #117617, under review 2-3 days; +bonus free ComingUp cross-listing queued |
| **Startup Buffer** | ~50 | ✅ **Submitted (free)** | 3-step form, no login; emails edit link. Screenshot required (injected via JS, see log) |
| **AppRater** | 49 | ✅ **Submitted (free)** | Free standard listing, in review queue; image via URL field (no upload) |
| **BetaList** | 78 | ⛔ **Paywalled** | Now pay-to-publish ONLY (Lite $39 / Standard $99 / Premium $299). Draft #207854 saved, not paid |
| **Startup Stash** | 76 | ⛔ **Paywalled** | Now pay-to-publish ONLY (Growth $299 / Premium $599). Draft/email saved, not paid |
| **PeerPush** | 79 | 🟡 **Saved, free=149d queue** | Instant launch $45 (declined); free path = ~149-day queue. Listing built + saved to chatrioapp acct |
| **Startup Inspire** | 60 | ✅ **Submitted (free), under review** | User set the account password; Claude drove onboarding + full listing (logo+screenshot via JS inject). "Chatrio · Under review" |

**Net from 2026-12-05:** +3 real free listings (SideProjectors, Startup Buffer, AppRater) + 1 bonus (ComingUp). 2 confirmed paywalled (BetaList, Startup Stash — both pivoted to pay-to-publish since the batch was written). **Lesson: several "free dofollow" startup directories have gone paid; verify free tier before investing.** Badge-for-dofollow rows (neeed, Twelve Tools, DodoDirectory, etc.) still skipped. Track B listicle outreach (chitchat.gg, unstore.io, etc.) still pending — needs editorial emails, drafts in `backlink-work-2026-12-05.md`.

## Wave 3 — driven 2026-12-06/07 (WebSearch for fresh non-AI free directories)
| Directory | DR | Status | Note |
|---|---|---|---|
| **Startup Inspire** | 60 | ✅ **Submitted, under review** | User set password; Claude drove onboarding + full listing (logo+screenshot via JS inject) |
| **Share Your Startup** | — | ✅ **Queued (free, nofollow)** | No account at all; live ~Dec 27 at /s/chatrio. Free=nofollow, $6.99=dofollow (declined) |
| **Made with React.js** | — | ✅ **Submitted (free)** | Niche React showcase; no account/badge. Review ~6-8wk. Shares to their X+Bluesky on publish |
| **Startup Collections** | ~25 | ✅ **Submitted (free)** | Google Form, no login; in review queue ($10 skip-queue declined) |
| **LaunchPedia** | — | ✅ **Submitted (free)** | Tally form, no account. (Gotcha: fill VISIBLE fields — find() returned hidden dupes) |
| **PeerPush** | 79 | 🟡 Saved | Free=149-day queue / $45 instant (declined) |
| **Spot Startups** | — | ⛔ Blocked | Free needs 120 karma (have 0); other $0 = reciprocal badge; paid $9+ |
| **StartupTile** | — | ⛔ Paid | "Submit-$1" even for base listing |
| **PitchWall** | 70 | ⛔ Wrong fit | Pivoted to AI-tools only |
| **Startup Ranking** | — | ⛔ No path | 404 submit, no self-serve form |

**Verdict after wave 3:** the free, Claude-drivable directory well is essentially dry. Every new site now hits one of: paywall, reciprocal-badge-for-dofollow, karma/engagement gate, AI-tools-only fit, or no self-serve submit. The genuine free wins are captured. **Next real lever = Track B editorial listicle outreach (user sends emails).** New signup rule in effect: Google SSO only, skip password-gated sites — see memory `backlink-signup-google-only`.

## Wave 4 — TikTok-52 COMPLETION drive, driven 2026-12-07
User asked Claude to attempt **all 38 remaining** TikTok-52 rows itself (Google-login chatrioapp, skip on trouble). Result confirms the wave-3 verdict hard: of 38, **1 new free win**, 2 built-but-blocked drafts, 1 CAPTCHA-blocked, and 34 structural non-fits/paywalls. Full per-row detail in `submissions-log.json` (wave 4).

| Row | Status | Note |
|---|---|---|
| **TinyLaunch** | ✅ **Free launch SCHEDULED** | Mon Jan 11 2026 (startup 41989 / launch 38536), pending review. Google OAuth worked. Logo injected via canvas. Dofollow is conditional on top-3+badge; free **listing** regardless. |
| **Startup Fame** | 🟡 Draft ready, **badge-gated** | Listing fully built + "ready"; free Verified tier needs reciprocal homepage badge → skip (equity rule). |
| **Tiny Startups** | 🟡 Draft saved, **£69 paywall** | Full listing saved (auto-pulled real logo+cover); £69 "Needed to go live" is mandatory (can't uncheck). Not paid. |
| **Product Hunt** | ⛔ **CAPTCHA-blocked** | `/products/new` behind Cloudflare "Verify you are human". The one real untouched opportunity — **USER must pass CAPTCHA + sign in** (Google chatrioapp available). |
| Indie Page / BoringCashCow / MicroFounder / FounderReports / Indie Niche | ⛔ Skip | profile-builder / pivoted-to-AI-agents / $99 paid membership / editorial-interview / dead-blank-page. |
| StackShare / TrustMRR / Failory / PrivacyTools | ⛔ Skip (marginal → non-fit) | dev tech-stack (404) / buy-sell-SaaS needs revenue / failure-newsletter / OSS-GitHub-only. |
| **25 hard-skips** | ⛔ Wrong category | B2B review (Capterra/G2/GetApp/SoftwareAdvice/TrustRadius/PeerSpot/Latka), AI-tool dirs (Toolify/TAAFT/Future Tools), dev/OSS (GitHub/SourceForge/Dev.to/Hashnode/DZone/HackerNoon/OSS Gallery), wrong marketplace (Chrome Store/AppSource/Shopify Apps), media (YourStory/Starter Story), community (WIP/FounderPass), Hacker News (one-shot post, not a directory). |

**Net from wave 4: +1 free listing (TinyLaunch, Jan 11).** Product Hunt is the only remaining actionable row and it's **user-only** (CAPTCHA). The TikTok-52 list is now fully worked — do not re-run it.

## NEXT STEP (when you ask "what about the 50-site backlink process?")
Tell Claude ONE of these — in priority order:
1. **"I passed the Product Hunt CAPTCHA"** (or you create the PH page yourself) → highest-value untouched TikTok-52 row; Claude can drive the product-page form once you're past Cloudflare + signed in (Google chatrioapp).
2. **"I verified the Alternative.me email"** → Claude finishes that submission (DR 73 dofollow, draft already built; just needs the verified account). **Highest-value recoverable win.**
2. **"StartupBase: skip / badge / pay $25"** → Claude acts on the decision (rec: **skip** — badge hurts homepage equity, $25 not previously authorized).
3. **"Find fresh directories"** → DONE 2026-12-05 in `directory-batch-2026-12-05.md`. Next action: pick Track B HIGH rows (chitchat.gg, unstore.io — already AI-cited) for outreach, or say "pre-fill Track A" and Claude stages BetaList/SideProjectors/Startup Buffer/Startup Stash/App Rater forms for you to submit.
4. **"Log what I submitted"** → paste any you self-submitted; Claude appends to `submissions-log.json`.

Reminder on the hard limits (why some rows are "blocked on you"): Claude can't create accounts, enter
email/OTP verification codes, complete anti-bot checks, add reciprocal homepage badges, or spend money.
Those steps are always yours; Claude drives everything after login.
