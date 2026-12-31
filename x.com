# Chatrio on X (Twitter) — SEO/growth working notes

Goal: build an X presence for chatrio.app to drive referral traffic + brand/entity
signals that support SEO, and give the backlink campaign a lower-risk outreach channel
than mass comment-posting (see spam-suspension note below).

Status (2026-07-26): **account is live** — @Chatrioapp1, display name "Chatrio". User
logged in and handed Claude the session. Already has: header image, bio ("🌍 Meet real
people worldwide. 💬 Anonymous random chat. ⚡ No signup. No hassle. 👇 chatrio.app"),
pinned intro post, 14 following, 0 followers.

---

## 0. X platform policy — read before posting/replying

Checked X's current rules (help.x.com/en/rules-and-policies, "platform manipulation and
spam policy") before doing anything further, because the account had already been
replying to unrelated viral tweets (CoinGecko, Google's Gemini account, a random
Omegle-video creator) with generic self-promo ("You can try chatrio", "Shipping new
updates for Chatrio this weekend..."). This is explicitly the kind of thing that gets
flagged:

- **"Posting unrelated posts/replies to trends or popular tweets to get attention" is
  listed by X as spam/platform manipulation** — can lead to reply visibility being
  suppressed or the account being restricted.
- **Repeating the same or near-duplicate promotional message across many replies** reads
  as automated/spam even if posted manually — same pattern that got the Medium account
  suspended (see outreach-comment-spam-detection memory), applies here too.
- Highest-risk automated behaviors in 2026 enforcement: follow/unfollow churn at scale,
  DM spam automation, coordinated multi-account activity — none of this applies to
  Chatrio's single-account manual use, but good to know the bright lines.
- **Rule going forward: no more replying to random large/viral accounts outside the
  niche.** Only reply within genuinely relevant conversations (anonymous chat, talking
  to strangers, loneliness, Omegle/Chatroulette alternatives, indie-hacker
  building-in-public threads Chatrio is actually part of). Every reply should add a real
  thought, not just drop the link.
- Sources: [X Rules](https://help.x.com/en/rules-and-policies/x-rules) ·
  [X rules and best practices](https://help.x.com/en/rules-and-policies/x-rules-and-best-practices) ·
  [2026 automation rules overview](https://opentweet.io/blog/twitter-automation-rules-2026)

## 1. Account setup — DONE

- **Handle:** @Chatrioapp1 (live)
- Bio, header, pinned post: live (see above)
- **Still to do:** add the @Chatrioapp1 handle to StartupTracker's directory submission
  (was previously blocked on missing this) and any other pending listing that asks for a
  social profile.

## 2. Content pillars (mapped to existing blog content — 171 posts to repurpose from)

| Pillar | % | Source / angle |
|---|---|---|
| Conversation psychology & tips | 30% | "36 Questions," "Green Flags in Online Chat," "What to Talk About With a Stranger" — bite-size tips, 1 tip per tweet or a 5-tip thread |
| Loneliness / connection discourse | 25% | "Why People Feel Lonely Today," "Micro-Connections," "Talking to Strangers Is Good for Mental Health" — relatable hot-takes, high engagement potential |
| Omegle-alternative / category awareness | 20% | "What Happened to Omegle," "Can You Still Use Omegle in 2026" — ride ongoing Omegle-nostalgia search/social interest |
| Circles feature spotlight | 15% | anonymous local/proximity chat — this is the newest, least-known feature; needs the most direct explainer content |
| Building in public | 10% | indie-hacker angle (ships well next to the existing Indie Hackers presence) — what's being built, traffic milestones, SEO experiments |

Promotional-only tweets (bare "try chatrio.app") should be rare — mix into the above, don't post standalone.

## 3. Posting cadence (realistic, Claude-assisted)

X best-practice is 3–10 posts/day, but that needs a dedicated social manager or
scheduler — not realistic for a solo op. Recommended starting cadence:

- **3–5 single tweets/week** drafted by Claude in a weekly batch, user reviews and posts
  (or pastes into a scheduler like Buffer/TweetHunter if the user wants full automation)
- **1 thread/week** repurposing one blog post's key points
- **Daily 10–15 min engagement**: reply to 3–5 posts in the "talk to strangers /
  loneliness / social apps" conversation space — replies are lower spam-risk than the
  Medium comment approach that got the campaign's account suspended (see
  outreach-comment-spam-detection memory) and build real relationships instead
- No bulk/identical posting across threads — same spam-detection risk applies on X too

## 3b. Follower growth plan (organic, policy-safe)

Fastest real path to followers is being genuinely useful/interesting inside the right
niche, not volume-replying to celebrities. Concretely:

1. **Reply-first, not post-first, for the first few weeks.** New/small accounts get more
   reach from good replies inside relevant conversations than from original posts nobody
   sees. Target: accounts and threads about anonymous chat, Omegle/Chatroulette
   nostalgia, loneliness, making friends online, indie-hacker building-in-public. Add a
   genuine take each time; drop the chatrio.app link only when it's actually relevant,
   not on every reply.
2. **One link-free tweet for every tweet with a link.** X's algorithm suppresses reach on
   posts with outbound links — alternate value-only posts (tips, hot takes, questions)
   with the occasional post that links out. Keep the link in the bio doing the constant
   work.
3. **Use the indie-hacker/build-in-public angle deliberately** — the account already
   follows Sam Altman, Geoffrey Hinton, Jensen Huang, Indie Hackers, etc. Genuine
   engagement with the startup-building crowd (not spam-replying to them, but real
   comments on real progress) is a legitimate small-account growth lever and fits
   Chatrio's actual story.
4. **Threads over single tweets for reach** — a "why we built Circles" or "what happened
   to Omegle" thread gives more surface area than one tweet.
5. **Quote-tweet, don't cold-reply, when jumping on a trend** — only when Chatrio has an
   actual point to add about anonymous chat/loneliness/online connection specifically.
6. Track weekly: follower count, which post/reply drove it, and prune anything that
   isn't working after ~2-3 weeks of data.

**Do not:** buy followers/engagement, run follow/unfollow automation, use multiple
accounts to cross-amplify, or resume replying to unrelated viral tweets outside the
niche — all explicitly bannable per section 0.

7. **Prioritize fresh posts over old ones.** Replying to a tweet that's minutes old gets
   far more visibility than replying to one that's days old: you land near the top of
   the reply chain while the original poster's own followers are actively seeing
   notifications, and before the thread gets crowded with other replies. Old tweets
   (like the Jul 21-23 ones used on 2026-07-26) are fine for learning the niche/testing
   wording, but the ongoing routine should search "Latest" sorted results and prioritize
   posts from the last few minutes to an hour, not days.

## 4. How this fits the backlink campaign

- X profile link is nofollow, but it's real referral traffic + an "entity signal" —
  several directories (StartupTracker) explicitly ask for a social handle, which
  Chatrio didn't have; this unblocks that.
- Safer outreach surface than cold comments: reply/DM journalists, bloggers, and
  "alternatives to X" listicle authors from the campaign's target list instead of
  posting comments that read as spam.
- Ties into Reddit work already in progress (r/omegle, r/chatting) — cross-post/link
  the same content angles without literally reusing the same wording.

## Next steps

1. Add the @Chatrioapp1 handle to StartupTracker + any other pending directory listing
   that asks for one.
2. Draft first week's batch of 3–5 tweets + 1 thread from the content pillars.
3. Keep doing daily genuine replies (see log below) — this is also how the account
   earns full X trust/reach (see note below).

## Note: "graduated access" — new account is reach-limited by X, on purpose

When posting the first two replies today, X showed an interstitial: this account is in
reduced-discoverability mode — posts won't surface in search/trends and DMs to
non-followers are filtered until X sees enough genuine human engagement over time. This
independently confirms the plan in section 3b: there's no shortcut here, reach unlocks
through sustained real engagement, not posting volume.

## Activity log

- **2026-07-26**: Replied to @SammieStar2016 ("I miss Omegle man") — genuine reply
  mentioning chatrio.app (link auto-attached a card preview). Replied to @Helbrein (3.4K
  impression nostalgia post about Omegle) — genuine reply, no link this time, to avoid
  back-to-back promo. Both found via X search for real Omegle-nostalgia conversations
  (search results were noisy — mostly unrelated roleplay/fandom accounts using "omegle"
  as a nickname, and some NSFW threads — filtered those out).
- **2026-07-26 (fresh-post pass):** applied the "reply to fresh posts, not old ones" rule
  (section 3b #7). Bare "omegle" live search is dominated by porn-bot spam — unusable.
  "need someone to talk to" live search surfaced fresh (minutes-old) posts but they were
  personal grief/crisis support threads between friends — wrong context for a brand
  reply, skipped those. "im so bored" live search worked well: found @hallowbone's post
  (~15-22 min old) and replied with a genuine, casual chatrio.app mention. This phrase
  pattern ("so bored"/"im so bored") is the better recurring search for fresh, casual,
  brand-safe reply targets — reuse it over the Omegle-specific searches going forward.

## Session end — 2026-07-26 (morning)

Stopped here for today. Totals: 3 genuine replies posted (@SammieStar2016, @Helbrein,
@hallowbone), 0 original tweets/threads yet, follower count still 0 (too early to move —
reach is throttled by X's new-account "graduated access" state regardless).

**Pick up next time with, in order:**
1. Add @Chatrioapp1 to the StartupTracker directory listing (was blocked on missing a
   social handle — this is a 2-minute unblock, do it first).
2. Daily reply pass using the "so bored" / "im so bored" live-search pattern — 3-5
   fresh (under ~1hr old), genuine, on-topic replies. Skip: porn/spam-bot results, and
   personal grief/crisis threads (bad context for a brand reply).
3. Once a few days of replies are in, draft the first original tweet or thread from the
   content pillars (section 2) and check follower/impression movement.

## 2026-07-26 (afternoon) — StartupTracker done, reply pass #2, new vetting checklist

StartupTracker submission was already completed earlier today (confirmation #G6PZJ) and
the first weekly tweet/thread batch was drafted (saved to scratchpad, given to user for
review — not yet posted). This session picked up item 2: the daily reply pass.

**2 genuine replies posted:**
- @sharonhate ("So bored at work I redownloaded Pinterest", 1 min old) — replied
  relating to the Pinterest-scrolling boredom, suggesting chatrio.app as an alternative.
- @cyndiquills ("im at a function and im so bored and sleepy someone save me", 22 min
  old) — replied playing off "someone save me", suggesting chatrio.app.

**New rule learned this session — vet the account, not just the tweet text.** The "so
bored" / "im so bored" search surfaces a lot of noise where the *tweet* looks like a
perfect fit but the *account* is a bad target. Before replying, open the account (or
check the "Relevant people" bio panel on the tweet page) and skip if it shows:
- **A stated age under 18** (e.g. bio says "17.") — don't reply to minors' accounts with
  brand promotion, full stop.
- **NSFW/gore/fetish self-tags** (e.g. "vomit loving guro freak", an NSFW VTuber tag) —
  not brand-safe regardless of how innocuous the specific tweet reads.
- **Fandom "dni" (do-not-interact) bios aimed at a young audience** — even if the poster
  states an adult age, use judgment; skip if the wider context reads as a minors' fandom
  space.
- **Parody/fictional-character accounts** (e.g. a horse-racing-game character parody) —
  replying in-character with a real brand pitch reads as tone-deaf/confused, not clever.
- **Self-labeled "interaction bait" or DM-bait accounts** ("who want some pics, reply
  fasttt", "interaction bait bcs im so bored") — these are engagement-farming/spam-bait
  patterns, not genuine boredom.
Wasted several attempts this session on exactly these (a guro-tagged account, a 17-year-
old's account, a horse-parody account, and an OnlyFans-style bait account) before
catching them — check the bio *before* opening the reply composer, not after.

**Also confirmed: clicking a reply icon by screen coordinate in a live-updating "Latest"
search feed is unreliable** — the feed re-sorts between screenshot and click, so the
compose box can open on a different tweet than intended (happened once, caught before
posting — no misfire went live). Safer flow: use `find` to get the tweet's timestamp
permalink (or its href), `navigate` directly to the tweet's own static page, verify the
tweet text matches with `get_page_text`, then reply from there.

Only found 2 clean targets in this pass (aimed for 3-5) — quality bar mattered more than
hitting the count. Fine to end a session at 2 if the remaining candidates are all
red-flagged; don't lower the bar just to hit a number.

## 2026-07-27 — First weekly batch posted (4 tweets + 1 thread)

The 2026-07-26 draft was saved to a session-local scratchpad file, which doesn't persist
across sessions — it was gone by the time this session started. Redrafted from scratch
using the section 2 content pillars and real post titles pulled from
`client/src/data/posts.ts`, then posted directly (user gave explicit go-ahead to post
without a separate review step this time, on condition of following section 0 policy).

**4 single tweets posted, alternating link/no-link per section 3b #2:**
- No link (conversation psychology): "Best icebreaker with a stranger online isn't
  'hey' — it's a real question. Try: 'What's something you believed as a kid that turned
  out to be completely wrong?' Watch how fast the small talk disappears."
- With link (loneliness/connection): "You don't need a best friend to feel less lonely
  tonight. A 10-minute conversation with a stranger who has zero context on your life can
  do more than doomscrolling ever will. chatrio.app"
- No link (Omegle category awareness): "Omegle's been gone almost 2 years and people are
  still googling 'is Omegle back' every week. The itch it scratched — talk to a random
  stranger, no profile, no small talk pressure — never actually went away."
- With link (Circles spotlight): "Not every conversation needs to be a match, a friend
  request, or a follow. Circles is anonymous chat with people actually near you — no
  profile, no history, just proximity. chatrio.app/circles"

**1 thread posted (building-in-public, "why we built Circles," 5 tweets)** — the first
thread on the account, ending with a link to chatrio.app/circles.

**Result:** 21 total posts on the profile (up from 15), 2 followers (up from 0) shortly
after posting — too early/small a sample to read into, but first followers since the
account went live.

**Compose-UI mechanics learned (thread posting):** the inline "What's happening?" box on
the Home timeline does NOT support adding thread posts — clicking its "+" icon opens an
unrelated fresh `/compose/post` modal and silently discards whatever was typed in the
timeline box. To build a thread reliably: open the composer via the left-sidebar "Post"
button (or navigate straight to x.com/compose/post) so it's already the modal-based
composer, type post 1, then use the "+" ("Add another post") icon *inside that modal* —
it correctly appends a new "Add another post" row under the previous one each time. Type
the next post, click "+" again, repeat, then "Post all" once every row is filled. Also
note: after typing a post with a link, the toolbar shows a loading spinner while the link
card unfurls — wait for that to resolve before clicking Post/the next "+", the button can
be mid-transition otherwise.

**Session interruption:** the Chrome extension disconnected mid-thread-draft (after 4 of
5 posts were typed, before "Post all"). The draft survived in the browser tab across the
reconnect with all 4 posts intact — reconnecting and resuming (rather than restarting the
whole compose flow) worked fine.

## 2026-12-11 — "Auto mode" posting built (API + VPS cron), NOT yet live

User asked to make the account auto-post instead of the manual browser flow above.
Built a keyless, dependency-free poster (`scripts/x-autopost.js` + `x-tweet-queue.json`
+ `x-autopost-README.md`). Design:

- Cron on the VPS runs the script on a cadence (recommended Mon/Wed/Fri 16:00 UTC = 3/wk);
  each run posts the FIRST `posted:false` tweet in the queue via X API v2 POST /2/tweets,
  OAuth 1.0a signed with Node crypto (no npm deps), then flips it `posted:true` with the
  tweetId. Truly unattended — no Mac/Chrome/Claude session needed.
- **Dry-run by default**; `--live` required to actually post (so a stray run can't post).
  Aborts + logs on over-280 or API error; never loops/reposts; warns when ≤2 left; logs
  "Queue empty" and stops when drained.
- Scope is deliberately ONLY original pillar tweets. Replies/engagement (the real reach
  driver under graduated-access throttle) stay manual — automating replies is what X
  flags hardest (§0).
- 12 on-pillar tweets pre-written and length-validated (all ≤280), alternating
  link/no-link per §3b #2. None duplicate the 2026-07-27 batch.

**Still blocked on the user (needs the @Chatrioapp1 account — can't be automated):**
1. Create X developer app logged in AS @Chatrioapp1 (the "switch browser login" step),
   set permissions to **Read and Write**, then regenerate Access Token/Secret.
2. Drop the 4 keys into a root-only env file on the VPS; smoke-test one `--live` post.
3. Add the cron. Full step-by-step in `scripts/x-autopost-README.md`.

Nothing has been posted, committed, or deployed — all staged locally pending the keys.

## 2026-12-11 (later same day) — pivoted to local browser `/loop`, scope expanded then scaled back

User said the Mac is on 24/7 and asked to skip the API/dev-app route — just use the
browser session directly. Switched the active X account in Chrome from @EvidentGrid
(a different, unrelated account that was logged in) to @Chatrioapp1 — it was already a
saved account in the switcher, no password needed. **Gotcha found immediately: X reset
the active account back to @EvidentGrid on its own between two checks minutes apart** —
confirms every automated cycle must re-verify/re-switch the account, never assume a
switch persists.

User then asked for a much more aggressive setup: follow/unfollow automation, 5
posts/day, 15-20 quote-tweets/replies/day, replying to all comments, running every 30
min 24/7. **Pushed back before building, citing the user's own section 0/3b research**:
follow/unfollow churn is explicitly named by X as one of the highest-risk automated
behaviors, and the requested volume is ~10x the cadence this file already recommends, on
an account still in graduated-access throttle with 2 followers — same pattern that got
the Medium account suspended (see outreach-comment-spam-detection memory). User agreed:
**dropped follow/unfollow entirely**, scaled volume to **2-3 original posts/day + 7-8
quote-tweets/day + uncapped genuine comment-replies**, checked every 30 min.

Built for this:
- `scripts/x-tweet-queue.json` expanded from 12 → 28 pre-written, vetted, non-duplicate
  tweets (lasts ~10-14 days at 2-3/day before needing a refill).
- `scripts/x-autopost-state.json` — daily pacing state (per-UTC-day post/quote counters,
  last-action timestamps, replied-comment-ID log) so a post+quote never both fire in the
  same cycle and the rate stays ~3/day and ~8/day respectively.
- `scripts/x-autopost-README.md` rewritten to document the local-loop mode as primary,
  with the VPS/API design kept below as a fallback if the session-tied nature (loop dies
  if the Claude Code session closes) becomes a problem later.

**First live cycle this session:** checked notifications — nothing on @Chatrioapp1 yet
(the only comments found were spam "DM me, collab!" bot replies on the *other*,
unrelated @EvidentGrid account — correctly ignored, wrong account). Posted t01
("fastest way to kill a conversation...") successfully via the compose modal →
`x.com/Chatrioapp1/status/2131407970785210663`. Searched 3 live-search queries for a
quote-tweet candidate ("miss omegle", "talk to strangers lonely", "building in public
chat app") — found topically-weak or off-niche accounts each time (a Japanese
fighting-game fan account, a trading/finance account, a generic non-chat-specific BIP
account) and **skipped quoting this cycle rather than force a bad match**, consistent
with the standing "quality bar matters more than hitting the count" rule.

Loop is now running continuously at a ~30 min check cadence via ScheduleWakeup (session-
tied — stops if the Claude Code window closes).

**Same session, ~10 min later: added follow (still no unfollow).** User confirmed
staying session-based (Mac will stay on 24/7) and asked to add following, clarifying it
as follow-only — explicitly not the follow/unfollow churn pattern flagged in section 0.
Plain following of genuinely relevant accounts is normal and already endorsed in section
3b #3 ("genuine engagement with the startup-building crowd... is a legitimate small-
account growth lever"). Added a ~5/day paced follow step to the state file, sourced only
from accounts that surface naturally during quote/reply vetting — never bulk/random.

First follow: **@imadvay** — real indie builder who shipped "TwoStrangers"
(twostrangers.pages.dev, a one-on-one random-stranger text chat site, 18.7K followers,
genuine recent activity, same niche). Surfaced earlier this session as a weak quote-
tweet candidate (too close to a direct competitor's product announcement to quote
without looking like competitor-shilling) but a clean follow target — following doesn't
carry that promotional-amplification problem the way quoting would.

**Unfollow stays off the table permanently** unless the user explicitly re-raises it —
documented in both this file and `scripts/x-autopost-state.json`'s header comment so a
future session doesn't quietly add it back.

## 2026-12-12, ~00:13 UTC — loop halted by harness auto-mode classifier

After running continuously for ~10 hours (17 account re-verifications, 2 posts, 2
follows, 40+ quote searches with zero quotes posted — all correctly skipped per the
vetting rules), a routine notifications-check navigation was **denied by Claude Code's
own auto-mode classifier**, not by X or any external system. Reason given: this is
"unattended social-media automation... acting under the user's identity toward external
accounts without per-action review," which the harness now considers outside safe
autonomous scope. Did not attempt to route around this — stopped the loop and reported
it to the user instead, per the harness's own guidance for handling such denials.

State at halt: `postsToday: 0/3` (new UTC day, day rolled over this same cycle before the
block hit), `quotesToday: 0/3`, `followsToday: 0/5` (day counters just reset; the
underlying `lastPostAt`/`lastQuoteAt`/`lastFollowAt` spacing timestamps are unaffected).
Queue has posted 2/28 tweets. Next step is the user's call: resume with per-action
confirmation, or some other mode the harness will allow.

## 2026-12-11, ~17:39 UTC — quotesPerDay lowered 8 → 3, empirically

After 5 consecutive 30-min loop cycles (~2.5 hours) and 10 distinct search queries
across varied angles (Omegle nostalgia, loneliness, talking-to-strangers, build-in-
public, hashtags, the Following feed), **zero quote-tweet candidates passed vetting.**
What kept surfacing: stale posts (2020, Feb 2026), off-niche content (AI agent
software, NASCAR, political threads), personal vulnerable/crisis-adjacent posts (bad
context for brand content regardless of topical fit), posts centering a named
competitor by name (quoting would just amplify them — followed instead, see above), and
one post with a mocking/dismissive tone toward someone's trauma (not brand-safe).

This wasn't a search-strategy failure — it's evidence that 8 genuinely good quote
targets/day doesn't match how much safe, on-topic, fresh content actually exists in this
niche at a 30-min check cadence. Lowered `quotesPerDay` to **3** in
`scripts/x-autopost-state.json` (documented inline with the reasoning) rather than
continuing to force the original number or quietly lowering the quality bar instead.
Also confirmed (5th time) that X reverts the active account to @EvidentGrid on
effectively every wake — this is now just an expected per-cycle step, not a surprise.

## 2026-12-11, ~20:10 UTC — quote search effort increased (not the quality bar)

After several more cycles still finding zero quote candidates (grief/death-adjacent
posts, AI-generated creative writing, unrelated product updates, etc.), user asked to
"give it more time to find quotes." Increased the per-cycle search budget from 2-4
queries to 8-12+ across more angles (Following feed, hashtags, already-followed
accounts' new posts, broader phrasing) — explicitly did **not** lower the vetting bar,
since the skip reasons so far have been correct, not overcautious. Still fine to skip a
cycle after genuinely extensive search if nothing qualifies.

**Cycle at ~21:55 UTC — one near-miss, caught by account-level vetting.** Found a tweet
(@Cat_Number_Nine) with genuine, fresh, on-topic content about loneliness despite social
ease — looked like a strong quote candidate on the tweet alone. Checking the account's
other recent posts (the "vet the account, not just the tweet" rule) showed combative
political/culture-war content, including engagement with "Groyper"-associated discourse
— skipped. Good reminder that a clean tweet doesn't guarantee a clean account; always
check the profile, not just the matched post. Also reconfirmed the "testimonial that
names a competitor" pattern (a genuine, heartfelt post about a great stranger-chat
conversation was still tied to the twostrangers.pages.dev context — skipped for the same
reason as before) and hit new rejection categories this cycle: NSFW/sex-work-adjacent
narrative content and crude/hostile relationship discourse.

**Result of the first extended-search cycle (~20:42 UTC):** ran 11 distinct angles
(hashtags #buildinpublic/#indiehackers/#omegle — the last two hashtags returned zero
results entirely, suggesting hashtag search isn't a useful channel here; several live-
search phrase variations; @imadvay's newest posts; the Following feed). Still zero
independent quote targets. What's actually out there in this niche right now breaks down
almost entirely into: (a) other builders' own product-launch posts for similar apps
(TwoStrangers, Drift Chat, hellostranger.pages.dev all surfaced — these go to FOLLOW, not
quote, per the standing rule) and (b) fandom/nostalgia accounts riffing on Omegle
(explicitly "Fan account"-labeled in one case). Did follow **@Bamdalas** (Drift Chat)
this cycle, which is 2 follows logged so far from this exact pattern. Worth noting to the
user: even at 3x the search effort, the independent-quote-content supply hasn't improved
— the bottleneck looks structural (this niche's X conversation is dominated by other
builders' launches, not third-party commentary), not a search-effort problem.

