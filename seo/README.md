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

## NEXT STEP (when you ask "what about the 50-site backlink process?")
Tell Claude ONE of these — in priority order:
1. **"I verified the Alternative.me email"** → Claude finishes that submission (DR 73 dofollow, draft already built; just needs the verified account). **Highest-value recoverable win.**
2. **"StartupBase: skip / badge / pay $25"** → Claude acts on the decision (rec: **skip** — badge hurts homepage equity, $25 not previously authorized).
3. **"Find fresh directories"** → the TikTok-52 is exhausted for driveable fits; Claude researches a NEW batch of consumer / omegle-alternative / anonymous-chat directories beyond that list.
4. **"Log what I submitted"** → paste any you self-submitted; Claude appends to `submissions-log.json`.

Reminder on the hard limits (why some rows are "blocked on you"): Claude can't create accounts, enter
email/OTP verification codes, complete anti-bot checks, add reciprocal homepage badges, or spend money.
Those steps are always yours; Claude drives everything after login.
