# Chatrio — Full Organic (On-Site) SEO Audit & Action Plan

**Scope:** on-site organic SEO only. Off-site links are handled separately (Collaborator.pro), so
this focuses on everything in our control that makes those links convert into rankings.
**Baseline (2026-10-29 GSC):** non-branded ≈ 2 clicks / 472 impr / avg position 59.6. Bottleneck is
authority; this audit makes sure the pages are technically flawless so authority actually lands.

---

## Update — 2026-11-03: OpenSEO/DataForSEO diagnosis + on-site actions shipped (local)

**Hard numbers now confirm the "authority is the bottleneck" framing:**
- DataForSEO `domain_overview`: chatrio.app = **organic traffic 1, organic keywords 8** — organically
  near-invisible to third-party SERP databases.
- All **8** ranked keywords sit at **#61–#103** (page 6–10), incl. low-difficulty ones: "omegle banned"
  (720/mo, **KD 11**) → #81; "blind dates application" (390/mo, **KD 4**) → #102; "internet friends are
  real friends" (KD 0) → #80. **A KD-4 term at #102 proves difficulty scores are irrelevant here — the
  domain is below the authority floor.**
- GSC last-3-months: **~99.5% of clicks are branded** ("chatrio" = 815 of ~840 total); ~4 non-branded
  clicks; **zero** non-branded striking-distance (pos 5–20) queries. No on-page "quick win" exists.
- Root-cause detail: homepage has ~42 referring domains (DataForSEO domain rank **52/1000** = weak) but
  the blog posts have **page_rank 0** — homepage equity never reaches the money pages.

**Audit items now DONE (re-verified this session):** #1 FAQPage injector (generate-blog-content.js injects
FAQPage into 81 posts), #3 `seoTitle` override (field live, used for the Monkey post below), #4 glossary
`DefinedTermSet` (injected). Items #2, #5, #6–#8 remain open.

**New on-site actions this session (local only, NOT deployed):**
- **Internal-linking fix (directly targets the page_rank-0 root cause):** added the live money pages to the
  homepage featured-posts list in `Home.tsx` — `why-omegle-shut-down-and-what-to-use-instead`,
  `online-friendships-are-real-friendships-heres-the-proof`, and the `dating-chat-slang-glossary-2026`
  pillar — so homepage link equity flows to them. Non-destructive (originals kept). This is the money-page
  analogue of audit item #5.
- **Monkey post optimized for its actual keywords:** `chatrio-vs-monkey-app-comparison-2026` existed but
  used the exact phrases "monkey chat"/"monkey video chat" **zero** times. Added a `seoTitle`, wove both
  phrases into the intro, and added 2 keyword-targeted FAQ entries (now 5× each in the generated page; FAQ
  JSON-LD valid, 8 Qs). Targets "monkey chat" 40.5k/KD16 + "monkey video chat" 18.1k/KD18. Deliberately
  NOT a new standalone page — that would reverse the AdSense scaled-content consolidation (the old
  `monkey-app-alternative` slug 301s into the omegle-alternatives pillar).

**Winnable low-KD keyword reference** (realistic only AFTER authority rises): monkey chat 40.5k/KD16, monkey
video chat 18.1k/KD18, whisper chat 8.1k/KD10, text chat with strangers 4.4k/KD9, place to chat 3.6k/KD0,
temporary chat 590/KD6, anonymous voice chat 480/KD14. Head terms out of reach (KD 33–54: video chat 301k,
omegle alternative site 110k, anonymous chat 33k).

---

## Executive summary — health is good, two systemic wins stand out

The foundation is solid: self-referencing canonicals everywhere, exactly one H1/page, clean
prerendering (no empty shells), Article + Breadcrumb + Organization + SoftwareApplication schema
rendering, AI crawlers explicitly allowed in robots.txt, 31 indexable tag hubs for internal linking.

**The two highest-leverage fixes (both fully in our control):**
1. **FAQ structured data is missing on ~100 of 111 posts** — biggest systemic gap.
2. **6 of 7 newly-restored titles render truncated with a broken "…"** — quick, self-inflicted.

---

## HIGH priority

### 1. FAQPage schema missing site-wide  ·  Impact: HIGH
- **Evidence:** 111 posts, only **5** render `FAQPage` JSON-LD. Yet nearly every post (orbiting
  included) has a real `<h2 id="faq">Frequently Asked Questions</h2>` section. No component builds
  the schema — the 5 that work were hand-inlined.
- **Why it matters:** FAQ sections are prime for FAQ rich results and, more importantly in 2026, for
  **AI Overviews / LLM citations** — Google and LLMs lean on structured Q&A. We've authored the
  content and thrown away the markup.
- **Fix:** build-time script that parses each content file's FAQ section (`<h3>Q</h3><p>A</p>` pairs
  under `#faq`) and injects an inline `<script type="application/ld+json">` FAQPage block into the
  content HTML. Inline = prerender-safe (proven by the 5 that already work; Helmet-injected schema
  historically does NOT survive prerender). One script, ~100 posts fixed, regenerates on every build.

### 2. Content depth of the winnable cluster  ·  Impact: HIGH (slow)
- The dating-slang/relationship-psychology cluster is our only non-branded beachhead and the only
  place a low-authority domain can realistically rank (low-KD informational intent).
- **Fix:** after the restored 7 prove out (Nov 5 check), restore the next tier the same way
  (situationship, love-bombing, gaslighting, limerence, the-talking-stage, curving) — deep, cited,
  cross-linked, NOT thin stubs. Keep batches small (AdSense scaled-content history).

---

## MEDIUM priority

### 3. Restored post titles truncate with "…"  ·  Impact: MEDIUM
- **Evidence:** `seoTitle()` caps `<title>` at 60 chars; 6 of 7 restored titles are 61–65 chars, so
  they render e.g. `What Is Orbiting? The Dating Trend Worse Than Ghosting…` — losing "(2026)" and
  reading as broken in the SERP.
- **Fix:** add an optional `seoTitle` to the Post type (falls back to `title`) so the SERP title is
  clean, keyword-first, ≤60 chars, without butchering the on-page H1. Set it for the 7.

### 4. Glossary pillar lacks `DefinedTermSet` schema  ·  Impact: MEDIUM
- **Evidence:** glossary renders BlogPosting/Breadcrumb/WebPage but **no `DefinedTermSet`/`DefinedTerm`**
  and **no FAQPage** (it has an FAQ section too).
- **Why:** a glossary is the textbook `DefinedTermSet` use case — strong topical-authority signal and
  eligibility for definition-style rich treatment.
- **Fix:** add `DefinedTermSet` (one `DefinedTerm` per glossary entry) + FAQPage JSON-LD inline.

### 5. Internal-link depth to the restored cluster  ·  Impact: MEDIUM
- **Evidence:** each restored page has only ~3 inbound internal links (the ring + glossary).
- **Fix:** add contextual links from topically-related *existing* posts that currently don't point in
  — e.g. `what-is-catfishing` → kitten-fishing, `what-is-triangulation` → negging + weaponized-
  incompetence, `signs-someone-is-falling-for-you-over-text` → the-ick/orbiting. Cheap, compounding.

---

## LOW priority / verify

### 6. Core Web Vitals  ·  verify
- React SPA; pages are prerendered (good for LCP/TTFB) but hydration JS can hurt INP. Run PageSpeed
  Insights on the homepage + a blog post; if INP/LCP are weak, defer non-critical JS and confirm
  hero images have width/height (CLS). (BlogPost already sets intrinsic image dimensions — good.)

### 7. `/chat` canonicalizes to `/`  ·  verify (likely intentional)
- `/chat` serves the homepage title/meta and canonicals to `/`. Fine *if* intentional (home targets
  the "anonymous chat" keyword and /chat is the app surface). Just confirming it's deliberate, not a
  CMS accident — it means `/chat` won't rank independently.

### 8. `/blind-date` has no schema  ·  low
- Coming-soon page with no JSON-LD. Add Organization/WebPage (and SoftwareApplication once live).

---

## Execution order
1. **FAQ schema injector** (High, systemic — ~100 posts) ← doing now
2. **Untruncate the 7 titles** (quick) ← doing now
3. **Glossary DefinedTermSet + FAQ schema** + deeper internal links
4. Verify CWV / `/chat` canonical, add `/blind-date` schema
5. Next content tier after the Nov 5 GSC check

All of 1–3 ship in one build/deploy. Nothing here depends on backlinks — it compounds with them.
