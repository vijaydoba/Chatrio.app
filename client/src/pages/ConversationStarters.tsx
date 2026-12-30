import { useState, useCallback } from "react";
import { Helmet } from "react-helmet-async";
import { NavLink } from "react-router-dom";
import "./conversation-starters.css";

/**
 * Free conversation-starter / icebreaker generator.
 *
 * This is a linkable asset, not a blog post: a genuinely useful tool that
 * targets the "conversation starters / questions to ask strangers / would you
 * rather" cluster and funnels to /chat. The FULL question bank is rendered as
 * real text below the widget so the prerendered HTML is substantial, crawlable,
 * and citable by AI answer engines (not an empty client-only shell).
 *
 * Hydration note (#418): the first render is deterministic — it always shows
 * question index 0 of the first category, which both the prerender crawler and
 * the client's first paint produce identically. Randomisation only runs inside
 * onClick handlers, which never execute during prerender.
 */

type Category = {
  id: string;
  label: string;
  emoji: string;
  blurb: string;
  questions: string[];
};

const CATEGORIES: Category[] = [
  {
    id: "icebreakers",
    label: "Icebreakers",
    emoji: "👋",
    blurb: "Low-pressure openers that work with anyone, even on the first message.",
    questions: [
      "What's something small that made you smile today?",
      "If you could be anywhere in the world right now, where would you be?",
      "What's the last thing you got genuinely excited about?",
      "Coffee, tea, or something stronger?",
      "What's playing in your headphones lately?",
      "Are you a morning person or a 2am person?",
      "What's a hobby you keep meaning to get back into?",
      "What's the best thing that's happened this week?",
      "If today had a theme song, what would it be?",
      "What's your go-to comfort show?",
      "Night in or night out?",
      "What's something you're low-key really good at?",
      "What were you like as a kid — same energy or totally different?",
      "What's the last photo you took on your phone?",
      "If you had a completely free day tomorrow, what would you do with it?",
      "What's a snack you'd defend with your life?",
      "Do you talk to strangers often, or is this new for you?",
      "What made you open a random chat today?",
      "What's a tiny thing that instantly improves your mood?",
      "Sunrise or sunset person?",
    ],
  },
  {
    id: "deep",
    label: "Deep questions",
    emoji: "🌊",
    blurb: "Questions that skip the small talk and get to the real stuff fast.",
    questions: [
      "What's something you believe that most people around you don't?",
      "When was the last time you felt genuinely proud of yourself?",
      "What's a version of your life you sometimes wish you'd chosen?",
      "Who shaped the way you see the world the most?",
      "What are you still trying to figure out about yourself?",
      "What does a good life actually look like to you?",
      "What's a fear you've mostly made peace with?",
      "When do you feel most like yourself?",
      "What's something you've changed your mind about completely?",
      "What do you wish more people understood about you?",
      "What's a moment that quietly changed your life?",
      "What are you afraid people would think if they really knew you?",
      "What's something you're grateful for but rarely say out loud?",
      "If you could ask your future self one question, what would it be?",
      "What's the hardest thing you've gotten through?",
      "What does home mean to you — a place, a person, a feeling?",
      "What's a dream you've never told anyone?",
      "What would you do if you knew you couldn't fail?",
      "What's something you needed to hear a few years ago?",
      "When did you last cry, and was it the good kind or the bad kind?",
    ],
  },
  {
    id: "funny",
    label: "Funny & random",
    emoji: "😂",
    blurb: "Weird, playful prompts for when you just want the chat to be fun.",
    questions: [
      "What's the dumbest thing you've argued about and still won?",
      "If animals could talk, which would be the rudest?",
      "What's a conspiracy theory you kind of want to be true?",
      "What's the most unhinged thing in your search history (that's safe to share)?",
      "Pineapple on pizza: yes, no, or jail time?",
      "What fictional character would be a nightmare roommate?",
      "What's your most useless talent?",
      "If you were a ghost, who would you haunt first?",
      "What's the worst advice you've ever confidently given?",
      "What would your villain origin story be?",
      "What's an app you'd delete from everyone's phone if you could?",
      "What's the weirdest compliment you've ever gotten?",
      "If your pet wrote a review of you, how many stars and why?",
      "What's a food combination that sounds gross but slaps?",
      "What's the pettiest hill you will die on?",
      "What would instantly make you trust a stranger online?",
      "If you had to fight 100 duck-sized horses or one horse-sized duck, which?",
      "What's the most embarrassing song you fully know every word to?",
      "What's a 'normal' thing that absolutely terrifies you?",
      "If you got one free billboard, what would it say?",
    ],
  },
  {
    id: "would-you-rather",
    label: "Would you rather",
    emoji: "🤔",
    blurb: "Impossible choices that reveal more than people expect.",
    questions: [
      "Would you rather be able to fly or be invisible?",
      "Would you rather never use social media again or never watch another show?",
      "Would you rather always be 10 minutes late or 20 minutes early?",
      "Would you rather read minds or see one week into the future?",
      "Would you rather have unlimited money or unlimited time?",
      "Would you rather live in a city forever or the countryside forever?",
      "Would you rather lose all your old memories or never make new ones?",
      "Would you rather be famous for something embarrassing or never recognised at all?",
      "Would you rather speak every language or play every instrument?",
      "Would you rather have no phone for a month or no music for a year?",
      "Would you rather always know when someone's lying or always get away with lying?",
      "Would you rather restart your life or fast-forward 10 years?",
      "Would you rather have a rewind button or a pause button for life?",
      "Would you rather be the funniest person in the room or the smartest?",
      "Would you rather travel anywhere for free but always alone, or pay full price with friends?",
      "Would you rather never feel physical pain or never feel awkward?",
      "Would you rather meet your heroes or your future kids?",
      "Would you rather have a photographic memory or a flawless sense of direction?",
      "Would you rather be stuck on a desert island with your best friend or your worst enemy?",
      "Would you rather give up the internet or give up air conditioning and heating?",
    ],
  },
  {
    id: "this-or-that",
    label: "This or that",
    emoji: "⚡",
    blurb: "Fast-fire either/or prompts to keep the energy up.",
    questions: [
      "Texting or calling?",
      "Mountains or beach?",
      "Early bird or night owl?",
      "Books or movies?",
      "Sweet or savoury?",
      "Cats or dogs?",
      "Summer or winter?",
      "Window seat or aisle?",
      "Plan everything or go with the flow?",
      "Big party or small hangout?",
      "Spicy or mild?",
      "Introvert or extrovert?",
      "Tattoos or piercings?",
      "City lights or starry skies?",
      "Coffee or energy drinks?",
      "Throwback music or new releases?",
      "Rewatch a favourite or start something new?",
      "Save or spend?",
      "Road trip or flight?",
      "Hot shower or cold plunge?",
    ],
  },
  {
    id: "flirty",
    label: "Flirty",
    emoji: "💘",
    blurb: "Playful, respectful prompts for when there's a spark. Keep it kind.",
    questions: [
      "What's the first thing you notice about someone?",
      "What instantly makes someone more attractive to you?",
      "What's your idea of a perfect first date?",
      "Are you more of a slow-burn or love-at-first-text person?",
      "What's a green flag that makes you go 'oh, I like them'?",
      "What's the sweetest thing someone's ever done for you?",
      "Do you believe in chemistry over text, or does it need real life?",
      "What's your love language, and does it match how you want to receive it?",
      "What would you want someone to remember about talking to you?",
      "What's a small gesture that means more to you than big ones?",
      "Are you better at flirting or at catching when someone's flirting with you?",
      "What's something you find unexpectedly attractive?",
      "What's your type — and has it ever been completely wrong for you?",
      "What's the best conversation you've ever had with a stranger?",
      "If we kept talking after tonight, what would you want to do first?",
      "What makes you feel most wanted?",
      "Compliment me — but it has to be something that isn't about looks.",
      "What's a dealbreaker you used to have that you've let go of?",
      "What's the most romantic thing you'd actually do, not just say?",
      "Do you fall fast or guard your heart?",
    ],
  },
  {
    id: "hot-takes",
    label: "Hot takes",
    emoji: "🔥",
    blurb: "Debate-bait opinions to find out how someone really thinks.",
    questions: [
      "What's a popular opinion you completely disagree with?",
      "What's overrated that everyone seems to love?",
      "What's underrated that deserves way more hype?",
      "What's a 'rule' in life you think is pointless?",
      "Is it ever okay to ghost someone? When?",
      "What trend do you hope dies soon?",
      "What's something people take way too seriously?",
      "Pick a food that's genuinely bad and defend it.",
      "What's a movie everyone loves that you couldn't finish?",
      "Is social media net good or net bad for people our age?",
      "What's a small thing that instantly ruins your respect for someone?",
      "What's the most overrated holiday?",
      "Should you tell a friend a hard truth or protect their feelings?",
      "What's a skill schools should teach but don't?",
      "What's an app or platform that's gotten noticeably worse?",
      "What's a compliment that's actually kind of an insult?",
      "Is being busy a flex or a problem?",
      "What's something 'everyone' does that you just don't get?",
      "What's the most useless invention of the last decade?",
      "What's a hill you'll die on that your friends mock you for?",
    ],
  },
];

const FIRST = CATEGORIES[0];

function pickRandom(list: string[], avoid?: string) {
  if (list.length <= 1) return list[0];
  let next = list[Math.floor(Math.random() * list.length)];
  // avoid immediate repeats
  let guard = 0;
  while (next === avoid && guard < 8) {
    next = list[Math.floor(Math.random() * list.length)];
    guard += 1;
  }
  return next;
}

export default function ConversationStarters() {
  // Deterministic first render (index 0 of the first category) — matches the
  // prerendered HTML so hydration is clean.
  const [activeId, setActiveId] = useState<string>(FIRST.id);
  const [current, setCurrent] = useState<string>(FIRST.questions[0]);
  const [copied, setCopied] = useState(false);

  const active = CATEGORIES.find((c) => c.id === activeId) || FIRST;

  const selectCategory = useCallback((id: string) => {
    const cat = CATEGORIES.find((c) => c.id === id) || FIRST;
    setActiveId(id);
    setCurrent(pickRandom(cat.questions));
    setCopied(false);
  }, []);

  const shuffle = useCallback(() => {
    setCurrent((prev) => pickRandom(active.questions, prev));
    setCopied(false);
  }, [active]);

  const surpriseMe = useCallback(() => {
    const cat = CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)];
    setActiveId(cat.id);
    setCurrent(pickRandom(cat.questions));
    setCopied(false);
  }, []);

  const copy = useCallback(() => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(current).then(
        () => {
          setCopied(true);
          setTimeout(() => setCopied(false), 1600);
        },
        () => {}
      );
    }
  }, [current]);

  return (
    <div className="cstart">
      <Helmet>
        <title>Conversation Starters & Questions to Ask Strangers — Free Generator | Chatrio</title>
        <meta
          name="description"
          content="A free conversation-starter generator with 140+ questions to ask strangers — icebreakers, deep questions, would-you-rather, flirty prompts and hot takes. Tap to shuffle, then try them live in anonymous chat."
        />
        <link rel="canonical" href="https://chatrio.app/tools/conversation-starters" />
        <meta property="og:type" content="website" />
        <meta property="og:title" content="Conversation Starters & Questions to Ask Strangers — Free Generator" />
        <meta
          property="og:description"
          content="140+ icebreakers, deep questions, would-you-rather and flirty prompts. Tap to shuffle, then use them live in anonymous chat on Chatrio."
        />
        <meta property="og:url" content="https://chatrio.app/tools/conversation-starters" />
        <meta name="twitter:title" content="Conversation Starters & Questions to Ask Strangers — Free Generator" />
        <meta
          name="twitter:description"
          content="140+ icebreakers, deep questions, would-you-rather and flirty prompts. Tap to shuffle, then use them live in anonymous chat."
        />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebApplication",
          "name": "Conversation Starter Generator",
          "url": "https://chatrio.app/tools/conversation-starters",
          "applicationCategory": "UtilitiesApplication",
          "operatingSystem": "Any",
          "browserRequirements": "Requires JavaScript",
          "description":
            "A free generator of conversation starters and questions to ask strangers — icebreakers, deep questions, would-you-rather, flirty prompts and hot takes.",
          "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" },
          "publisher": {
            "@type": "Organization",
            "name": "Chatrio",
            "url": "https://chatrio.app",
            "logo": { "@type": "ImageObject", "url": "https://chatrio.app/branding/chatrio-icon-512-2026.png", "width": 512, "height": 512 }
          }
        })}</script>
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          "mainEntity": [
            {
              "@type": "Question",
              "name": "How do you start a conversation with a stranger online?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "Open with one light, specific question instead of just 'hi' — something they can answer in a sentence, like 'what's something small that made you smile today?' A real question gives the other person an easy way in and signals you actually want to talk, not just fill silence."
              }
            },
            {
              "@type": "Question",
              "name": "What are good questions to ask a stranger?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "Start easy (favourite show, morning or night person), then go one layer deeper once it's flowing (what are you still figuring out about yourself, what changed your mind recently). Would-you-rather and this-or-that prompts are great for keeping momentum when a chat stalls."
              }
            },
            {
              "@type": "Question",
              "name": "Is this conversation starter generator free?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "Yes. The generator is completely free, needs no sign-up, and works in your browser. Tap shuffle for a new question any time, then try the ones you like live in anonymous chat on Chatrio."
              }
            }
          ]
        })}</script>
      </Helmet>

      <header className="cstart-hero">
        <p className="cstart-eyebrow">Free tool · no sign-up</p>
        <h1>Conversation Starter Generator</h1>
        <p className="cstart-sub">
          140+ questions to ask strangers — icebreakers, deep questions,
          would-you-rather, flirty prompts and hot takes. Tap <strong>shuffle</strong> for a
          new one, copy the ones you like, then{" "}
          <NavLink to="/chat" className="cstart-inline-link">try them live in a real chat</NavLink>.
        </p>
      </header>

      {/* Interactive widget */}
      <section className="cstart-widget" aria-label="Conversation starter generator">
        <div className="cstart-chips" role="tablist" aria-label="Question categories">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              role="tab"
              aria-selected={c.id === activeId}
              className={`cstart-chip${c.id === activeId ? " is-active" : ""}`}
              onClick={() => selectCategory(c.id)}
            >
              <span aria-hidden="true">{c.emoji}</span> {c.label}
            </button>
          ))}
        </div>

        <div className="cstart-card" aria-live="polite">
          <span className="cstart-card-tag">{active.emoji} {active.label}</span>
          <p className="cstart-question">{current}</p>
        </div>

        <div className="cstart-actions">
          <button className="cstart-btn cstart-btn-primary" onClick={shuffle}>
            🔀 Shuffle question
          </button>
          <button className="cstart-btn" onClick={copy}>
            {copied ? "✓ Copied" : "📋 Copy"}
          </button>
          <button className="cstart-btn" onClick={surpriseMe}>
            🎲 Surprise me
          </button>
        </div>

        <NavLink to="/chat" className="cstart-cta">
          Start an anonymous chat and use it now →
        </NavLink>
      </section>

      {/* How to use — real intro copy */}
      <section className="cstart-prose">
        <h2>How to actually start a conversation with a stranger</h2>
        <p>
          The hardest part of talking to someone new isn't the whole conversation —
          it's the first line. "Hey" and "hi" put all the work on the other person,
          so most of them stall. One specific question does the opposite: it hands
          them an easy way in and shows you're actually there to talk.
        </p>
        <p>
          A simple rhythm works almost every time. Open light (a show, a snack, night
          owl or morning person), and once it's flowing, drop one layer deeper — what
          they're still figuring out, something they've changed their mind about. When
          a chat stalls, a <em>would-you-rather</em> or <em>this-or-that</em> resets
          the energy without making it awkward. Pick a question below, or shuffle until
          one feels right, then{" "}
          <NavLink to="/chat" className="cstart-inline-link">open a chat</NavLink> and try it.
        </p>
      </section>

      {/* Full crawlable question bank */}
      <section className="cstart-bank" aria-label="All conversation starters">
        {CATEGORIES.map((c) => (
          <div className="cstart-bank-group" key={c.id} id={c.id}>
            <h2>
              <span aria-hidden="true">{c.emoji}</span> {c.label}
            </h2>
            <p className="cstart-bank-blurb">{c.blurb}</p>
            <ol className="cstart-list">
              {c.questions.map((q, i) => (
                <li key={i}>{q}</li>
              ))}
            </ol>
          </div>
        ))}
      </section>

      {/* Internal linking to pillars + money pages */}
      <section className="cstart-prose cstart-more">
        <h2>Where to use these questions</h2>
        <p>
          These prompts work anywhere you meet someone new, but they're built for
          Chatrio's anonymous chat. Jump into{" "}
          <NavLink to="/chat" className="cstart-inline-link">free 1:1 text chat</NavLink>{" "}
          or{" "}
          <NavLink to="/video-chat" className="cstart-inline-link">random video chat</NavLink>{" "}
          — no account, no download — and open with one of the questions above.
          Prefer talking to people near you? Try{" "}
          <NavLink to="/circles" className="cstart-inline-link">Circles</NavLink>.
        </p>
        <p>
          Want more on meeting people online? Read our guide to the{" "}
          <a href="/blog/omegle-alternatives-2026-free-anonymous-chat" className="cstart-inline-link">
            best Omegle alternatives
          </a>{" "}
          and our{" "}
          <a href="/blog/best-chat-topics-for-deep-conversations" className="cstart-inline-link">
            deep-conversation topics guide
          </a>.
        </p>
      </section>
    </div>
  );
}
