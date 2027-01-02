import React, { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { POSTS, getSlotImage } from "../data/posts";
import { motion, useReducedMotion } from "motion/react";
import ChatrioMascot from "../components/ChatrioMascot";
import LiveVideoShowcase from "../components/LiveVideoShowcase";
import { useOnlineCount, formatCount } from "../components/OnlineCount";

const CHAT_MODES = [
  { key: "text", label: "Text", to: "/chat", cta: "Start Text Chat", note: "100% free — no sign-up and no Gmail needed. Just pick a name and go." },
  { key: "video", label: "Video", to: "/video-chat", cta: "Start Video Chat", note: "Free — just one quick sign-in (email code or Google) to get matched." },
] as const;

function normalizeAssetPath(path?: string) {
  if (!path) return "/images/default-thumb.png";
  if (path.startsWith("http")) return path;
  if (path.startsWith("/")) return path;
  return `/${path}`;
}

// Single source of truth for the homepage's publication dates. Used both in the
// WebPage JSON-LD below and rendered visibly near the footer, so Google and
// answer engines get a freshness signal that agrees with the structured data
// (GEO audit G-DATES: a date in JSON-LD alone only half-counts). Bump
// DATE_MODIFIED whenever the homepage content meaningfully changes.
const DATE_PUBLISHED = "2025-08-28";
const DATE_MODIFIED = "2026-11-11";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

// Format an ISO (YYYY-MM-DD) date for display without constructing a Date, so a
// prerender/runtime time zone can never roll the day backward.
function formatISODate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return `${MONTHS[m - 1]} ${d}, ${y}`;
}

// Hand-picked proven earners surfaced on the homepage to pass internal-link
// equity to our best-performing posts and give Google a fresh-content signal
// on the highest-traffic page. Resolved from POSTS by slug so they stay in
// sync with the canonical post data (silently skipped if a slug is removed).
const FEATURED_BLOG_SLUGS = [
  // Money pages first: surfaced here to pass homepage link equity to posts that
  // already rank ~#80 in Google but currently receive almost no internal equity
  // (DataForSEO shows page_rank 0 on them — homepage links are the fix).
  "why-omegle-shut-down-and-what-to-use-instead",
  // Winnable low-KD targets (OpenSEO diagnosis 2026-11). These posts shipped in
  // the Nov-16 keyword refresh but had zero inbound internal links, so homepage
  // equity never reached them — surfacing them here is the fix. They target the
  // highest-value realistically-winnable terms: monkey chat (40.5k/KD10),
  // whisper chat (8.1k/KD4), and place to chat (3.6k/KD0).
  "monkey-app-alternatives-2026",
  "whisper-chat-alternatives-2026",
  "best-places-to-chat-online-2026",
  // Pillar hub + proven money/geo posts.
  "omegle-alternatives-2026-free-anonymous-chat",
  "dating-chat-slang-glossary-2026",
  "online-friendships-are-real-friendships-heres-the-proof",
  "best-anonymous-chat-app-india",
];

const featuredPosts = FEATURED_BLOG_SLUGS
  .map((slug) => POSTS.find((p) => p.slug === slug))
  .filter((p): p is (typeof POSTS)[number] => Boolean(p));

const features = [
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" width="24" height="24">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z"/>
        <path d="M8.5 9a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM15.5 9a1.5 1.5 0 100-3 1.5 1.5 0 000 3z"/>
        <path d="M8 14s1.5 2 4 2 4-2 4-2"/>
      </svg>
    ),
    title: "100% Anonymous",
    desc: "No account, no email, no profile. Open and chat instantly with zero identity required.",
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" width="24" height="24">
        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
      </svg>
    ),
    title: "Instant Connect",
    desc: "Paired with a stranger in seconds. Zero waiting, zero friction.",
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" width="24" height="24">
        <circle cx="12" cy="12" r="10"/>
        <circle cx="12" cy="12" r="3"/>
      </svg>
    ),
    title: "Interest Matching",
    desc: "Pick topics like gaming, music, or travel to find someone who gets you.",
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" width="24" height="24">
        <rect x="3" y="3" width="18" height="18" rx="2"/>
        <circle cx="8.5" cy="8.5" r="1.5"/>
        <polyline points="21 15 16 10 5 21"/>
      </svg>
    ),
    title: "Photo Sharing",
    desc: "Share images directly in the chat. Easy, instant, no uploads needed.",
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" width="24" height="24">
        <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
        <path d="M7 11V7a5 5 0 0110 0v4"/>
      </svg>
    ),
    title: "Privacy First",
    desc: "No messages stored. Your conversations vanish the moment you leave.",
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" width="24" height="24">
        <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/>
      </svg>
    ),
    title: "Dark Mode",
    desc: "Easy on the eyes, any time of day or night. Switches with one tap.",
  },
];

const steps = [
  { num: "01", title: "Set your name", desc: "Choose any name — or stay as Stranger." },
  { num: "02", title: "Pick interests", desc: "Optional topics to match with someone who gets you." },
  { num: "03", title: "Hit New Chat", desc: "One click and you're live with a new person right now." },
];

const faqs = [
  {
    q: "Is Chatrio completely free?",
    a: "Yes — always. Chatrio has no subscription fees, no premium tiers, and no hidden costs. The anonymous chat experience is free for everyone.",
  },
  {
    q: "Do I need to create an account?",
    a: "No account is needed. Visit Chatrio, choose a nickname (or stay as \"Stranger\"), pick your interests, and click New Chat. No email, no password, no profile required.",
  },
  {
    q: "Can I chat anonymously with no account, phone number, or social login?",
    a: "Yes. Anonymous text chat needs nothing to start — no account, no email, no phone number, and no Google or social login. Pick a nickname (or stay \"Stranger\"), choose a few interests, and you're matched with a stranger in seconds.",
  },
  {
    q: "Is my chat history saved anywhere?",
    a: "No. Messages are delivered in real time but never stored on Chatrio's servers. The moment you close the chat, your conversation is gone permanently.",
  },
  {
    q: "How does interest matching work?",
    a: "Pick interests like gaming, music, travel, or fitness. Chatrio pairs you with someone who selected the same or similar topics, so you always have something to talk about.",
  },
  {
    q: "Can I talk to strangers online for free?",
    a: "Yes. Chatrio lets you talk to strangers online free — no sign-up, no app, and no payment. Just set a nickname, pick your interests, and hit New Chat to connect with someone new instantly.",
  },
  {
    q: "What's the best free place to chat online?",
    a: "The best free place to chat online is one that needs no sign-up, no app, and no payment. Chatrio is exactly that — open it in any browser, pick a nickname and a few interests, and you're matched with a stranger in seconds, by text or one-tap video. Nothing is stored, and there's no account to create.",
  },
  {
    q: "Is Chatrio a free online chat website?",
    a: "Yes. Chatrio is a free online chat website that runs in any browser — no registration, no app, and no account. Open the site and chat with strangers online in seconds, by text or video, with nothing stored.",
  },
  {
    q: "Is Chatrio a good Omegle alternative?",
    a: "Chatrio launched as a modern alternative to Omegle, with a cleaner mobile-first interface, interest-based matching, photo sharing, and a stronger commitment to privacy.",
  },
  {
    q: "How does Chatrio handle inappropriate content?",
    a: "Users can report inappropriate behavior with one click. Repeated violations result in bans. Automated filters also detect and block the most harmful content categories.",
  },
  {
    q: "Can I use Chatrio on my phone?",
    a: "Yes. Chatrio is fully responsive and works on any modern smartphone browser — iOS Safari and Android Chrome included. No app download required.",
  },
  {
    q: "What makes Chatrio different from other random chat sites?",
    a: "Three things: instant connections (no waiting rooms), real interest matching (not just random pairing), and genuine privacy (no data stored, no accounts, no tracking).",
  },
  {
    q: "What is Circles?",
    a: "Circles is Chatrio's newest feature — an anonymous local chat to meet people near you. Your location is only ever shared approximately (never exact), you send one intro message before a chat opens, and you can join local group rooms too. No account required.",
  },
  {
    q: "Can I text chat with strangers without turning on my camera?",
    a: "Yes. Chatrio starts as text chat and the camera is never required — you can keep a conversation text-only the whole time. Video is opt-in: tap the camera icon only if you both decide to switch to a live call.",
  },
  {
    q: "Can I video chat on Chatrio?",
    a: "Yes — two ways. Escalate any text chat to a live video call with one tap using the camera icon, or go straight to Random Video Chat for a match where video starts the instant you're connected. No account needed for either.",
  },
  {
    q: "Is it safe to talk to strangers online?",
    a: "It's safest when you stay anonymous. Chatrio never asks for your real name, email, or phone number for text chat, and no chat history is stored. Keep personal and financial details out of the conversation, use the one-click report and the skip button if anyone makes you uncomfortable, and leave any chat that feels off. No random-chat site can promise a risk-free experience, which is exactly why Chatrio keeps you anonymous by default.",
  },
  {
    q: "What happened to Omegle, and what can I use instead?",
    a: "Omegle shut down in November 2023 after 14 years. Chatrio is a free, no-sign-up replacement that keeps the instant \"match with a stranger\" feel — text or one-tap video right in your browser — with interest matching and a deliberately non-adult focus. Nothing to download and no account to start.",
  },
  {
    q: "What is the best way to talk to strangers online?",
    a: "Decide the format first: text, video, or interest-based. For a free, anonymous conversation with no sign-up, open Chatrio and get matched with someone new in seconds by text or video, with optional interest matching so you share a topic. With no account, no app, and no payment to start, it's the fastest way to go from \"I want to talk to someone\" to an actual conversation.",
  },
];

// Decorative mascot wrapped in Motion so it springs on hover/tap — the one bit
// of interactivity the hero/CTA logos didn't have. The outer .lp-mascot /
// .lp-cta-logo containers keep their existing CSS entrance + float untouched;
// this only layers a hover reaction on top, and disables it for visitors who
// prefer reduced motion.
function InteractiveMascot({ size, uid }: { size: number; uid: string }) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      style={{ display: "inline-flex", transformOrigin: "center" }}
      whileHover={reduceMotion ? undefined : { scale: 1.1, rotate: 4 }}
      whileTap={reduceMotion ? undefined : { scale: 0.92, rotate: -4 }}
      transition={{ type: "spring", stiffness: 320, damping: 14 }}
    >
      <ChatrioMascot size={size} uid={uid} />
    </motion.div>
  );
}

export default function Home() {
  // Hero chat-mode toggle (Text / Video) drives the primary CTA.
  const [mode, setMode] = useState<(typeof CHAT_MODES)[number]["key"]>("text");
  const activeMode = CHAT_MODES.find((m) => m.key === mode) ?? CHAT_MODES[0];

  // Illustrative live "online now" count for the hero badge (see useOnlineCount).
  const onlineNow = useOnlineCount();

  // Reveal sections as they scroll into view (the hero animates on load instead).
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>(".lp-reveal"));
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion || !("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div className="lp-page">
      <Helmet>
        <title>Anonymous Chat – Talk to Strangers Online Free | Chatrio</title>
        <meta name="description" content="Talk to strangers online for free — anonymous chat with no sign-up or app download. Pick your interests and connect with someone new in seconds." />
        <link rel="canonical" href="https://chatrio.app/" />
        <meta property="og:type" content="website" />
        <meta property="og:title" content="Chatrio – Free Anonymous Chat with Strangers" />
        <meta property="og:description" content="Chat with strangers anonymously. No sign-up needed. Free, instant, private random chat." />
        <meta property="og:url" content="https://chatrio.app/" />
        <meta property="og:image" content="https://chatrio.app/branding/chatrio-social-card-2026.png" />
        <meta property="og:image:type" content="image/png" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content="Chatrio — anonymous chat with strangers. Real talk, right now." />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Chatrio – Free Anonymous Chat with Strangers" />
        <meta name="twitter:description" content="Chat with strangers anonymously. No sign-up needed. Free, instant, private random chat." />
        <meta name="twitter:image" content="https://chatrio.app/branding/chatrio-social-card-2026.png" />
        <meta name="twitter:image:alt" content="Chatrio — anonymous chat with strangers. Real talk, right now." />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          "mainEntity": faqs.map(f => ({
            "@type": "Question",
            "name": f.q,
            "acceptedAnswer": { "@type": "Answer", "text": f.a }
          }))
        })}</script>
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": ["WebApplication", "SoftwareApplication"],
          "@id": "https://chatrio.app/#app",
          "name": "Chatrio",
          "url": "https://chatrio.app/chat",
          "applicationCategory": "CommunicationApplication",
          "operatingSystem": "All",
          "publisher": { "@id": "https://chatrio.app/#org" },
          "featureList": [
            "Anonymous text chat with strangers — no account required",
            "Random video chat with one-tap escalation from text",
            "Interest-based matching (gaming, music, travel, and more)",
            "Circles — anonymous local chat to meet people nearby",
            "No message logs — conversations are never stored"
          ],
          "offers": {
            "@type": "Offer",
            "price": 0,
            "priceCurrency": "USD",
            "availability": "https://schema.org/InStock"
          },
          "description": "Free anonymous chat app — talk to strangers instantly without signing up. A modern Omegle alternative with interest matching, video chat, and local Circles."
        })}</script>
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebPage",
          "@id": "https://chatrio.app/#webpage",
          "url": "https://chatrio.app/",
          "name": "Chatrio — Anonymous Chat with Strangers",
          "description": "Talk to strangers online for free — anonymous chat with no sign-up or app download. Pick your interests and connect with someone new in seconds.",
          "datePublished": DATE_PUBLISHED,
          "dateModified": DATE_MODIFIED,
          "isPartOf": { "@id": "https://chatrio.app/#website" },
          "about": { "@id": "https://chatrio.app/#org" }
        })}</script>
      </Helmet>

      {/* ── HERO ── */}
      <section className="lp-hero lp-hero--split">
        <div className="lp-hero-head">
        <div className="lp-live-badge lp-anim-fade-up" style={{ animationDelay: "60ms" }}>
          <span className="lp-live-dot" />
          <span className="lp-online-count" aria-live="polite">{formatCount(onlineNow)}</span>&nbsp;online now · No sign-up to start
        </div>

        <h1 className="lp-headline lp-anim-fade-up" style={{ animationDelay: "140ms" }}>
          Anonymous chat with strangers.<br />
          <span className="lp-gradient-text">Real talk, right now.</span>
        </h1>

        </div>{/* /.lp-hero-head */}

        <div className="lp-hero-stage lp-anim-fade-up" style={{ animationDelay: "300ms" }}>
          <LiveVideoShowcase />
        </div>

        <div className="lp-hero-actions">
        {/* Segmented Text / Video toggle drives the primary CTA below */}
        <div className="lp-mode-toggle lp-anim-fade-up" role="tablist" aria-label="Choose chat mode" style={{ animationDelay: "300ms" }}>
          <span className="lp-mode-thumb" data-mode={mode} aria-hidden="true" />
          {CHAT_MODES.map((m) => (
            <button
              key={m.key}
              type="button"
              role="tab"
              aria-selected={mode === m.key}
              className={`lp-mode-btn${mode === m.key ? " is-active" : ""}`}
              onClick={() => setMode(m.key)}
            >
              {m.key === "video" ? (
                <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="23 7 16 12 23 17 23 7" />
                  <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                </svg>
              )}
              {m.label}
            </button>
          ))}
        </div>

        <div className="lp-cta-row lp-anim-fade-up" style={{ animationDelay: "360ms" }}>
          <NavLink to={activeMode.to} className="lp-btn-primary lp-btn-hero">
            {activeMode.cta}
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </NavLink>
        </div>

        <p className="lp-mode-note lp-anim-fade-up" style={{ animationDelay: "400ms" }}>
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <polyline points="20 6 9 17 4 12" />
          </svg>
          {activeMode.note}
        </p>

        <div className="lp-hero-links lp-anim-fade-up" style={{ animationDelay: "420ms" }}>
          <NavLink to="/circles" className="lp-hero-link">
            <span className="lp-live-dot" />
            Explore Circles
          </NavLink>
          <span className="lp-hero-link-sep" aria-hidden="true">·</span>
          <a
            href="https://discord.gg/289JDCJtRj"
            className="lp-hero-link"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Join the Chatrio Discord community (opens in a new tab)"
          >
            Join Discord
          </a>
        </div>

        <div className="lp-trust-row lp-anim-fade-up" style={{ animationDelay: "480ms" }}>
          <span>No sign-up for text</span>
          <span>No message logs</span>
          <span>Free forever</span>
        </div>
        </div>{/* /.lp-hero-actions */}
      </section>

      {/* ── VIDEO CHAT PROMO ── */}
      <section className="lp-video-promo lp-reveal">
        <div className="lp-video-inner">
          <div className="lp-video-copy">
            <span className="lp-video-tag">
              <span className="lp-live-dot" />
              New on Chatrio
            </span>
            <h2 className="lp-video-title">Now with video chat</h2>
            <p className="lp-video-desc">
              See who you're talking to. Start a text chat and escalate to video anytime
              with one tap, or skip straight to <NavLink to="/video-chat">Random Video Chat</NavLink> for
              a face-to-face match from the very first second — camera on, no waiting.
            </p>
            <ul className="lp-video-list">
              <li>Start with text, add video anytime — either side can invite</li>
              <li>Or jump straight into Random Video Chat, matched instantly</li>
              <li>Mute, camera toggle, and instant end — you're always in control</li>
            </ul>
            <div className="lp-video-cta-row">
              <NavLink to="/video-chat" className="lp-btn-primary">
                Try Video Chat
              </NavLink>
              <NavLink to="/chat" className="lp-btn-ghost">
                Start with text instead
              </NavLink>
            </div>
          </div>
          <div className="lp-video-visual" aria-hidden="true">
            <div className="lp-video-ring lp-video-ring-1" />
            <div className="lp-video-ring lp-video-ring-2" />
            <div className="lp-video-center">
              <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="23 7 16 12 23 17 23 7" />
                <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* ── CIRCLES PROMO ── */}
      <section className="lp-circles-promo lp-reveal">
        <div className="lp-circles-inner">
          <div className="lp-circles-copy">
            <span className="lp-circles-tag">
              <span className="lp-live-dot" />
              New on Chatrio
            </span>
            <h2 className="lp-circles-title">Circles — meet people near you</h2>
            <p className="lp-circles-desc">
              Our newest way to connect: anonymous local chat. See who's nearby, send
              one intro message, or join a local group room — all without an account
              or your exact location.
            </p>
            <ul className="lp-circles-list">
              <li>Approximate location only — never exact</li>
              <li>One intro message, no spam DMs</li>
              <li>Local group rooms to meet more people at once</li>
            </ul>
            <NavLink to="/circles" className="lp-btn-primary">
              Explore Circles
            </NavLink>
          </div>
          <div className="lp-circles-radar" aria-hidden="true">
            <div className="lp-radar-ring lp-radar-ring-1" />
            <div className="lp-radar-ring lp-radar-ring-2" />
            <div className="lp-radar-ring lp-radar-ring-3" />
            <div className="lp-radar-center" />
            <span className="lp-radar-blip" style={{ top: "18%", left: "68%" }} />
            <span className="lp-radar-blip" style={{ top: "62%", left: "22%", animationDelay: ".6s" }} />
            <span className="lp-radar-blip" style={{ top: "72%", left: "68%", animationDelay: "1.2s" }} />
          </div>
        </div>
      </section>

      {/* ── WHAT IS CHATRIO (self-contained definition block for answer engines) ── */}
      <section className="lp-narrative lp-reveal">
        <div className="lp-narrative-inner">
          <h2>What is Chatrio?</h2>
          <p>
            Chatrio is a free, anonymous chat site for talking to strangers online — no
            sign-up or registration, no download, and no message logs. It pairs you with someone who
            shares at least one of your interests, so every conversation starts with
            common ground instead of an awkward opener. You can{" "}
            <NavLink to="/chat">chat by text</NavLink>, switch to{" "}
            <NavLink to="/video-chat">live video</NavLink> with one tap, or use{" "}
            <NavLink to="/circles">Circles</NavLink> to meet people near you — one of the
            best free{" "}
            <NavLink to="/blog/best-places-to-chat-online-2026">places to chat online</NavLink>{" "}
            in 2026.
          </p>
          <p>
            Built as a{" "}
            <NavLink to="/blog/omegle-alternatives-2026-free-anonymous-chat">modern Omegle alternative</NavLink>, Chatrio runs entirely in your browser
            on phone or desktop. There are no accounts, no profiles, and no conversation
            history — messages are delivered in real time and never stored on Chatrio's
            servers. Pick a nickname (or stay as Stranger), choose your interests, and
            you're connected with someone new in seconds.
          </p>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section className="lp-section">
        <h2 className="lp-section-title lp-reveal">How it works</h2>
        <div className="lp-steps-grid">
          {steps.map((s, i) => (
            <div className="lp-step lp-reveal" key={s.num} style={{ ["--reveal-delay" as any]: `${i * 80}ms` }}>
              <div className="lp-step-num">{s.num}</div>
              <h3 className="lp-step-title">{s.title}</h3>
              <p className="lp-step-desc">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section className="lp-section">
        <h2 className="lp-section-title lp-reveal">Everything you need</h2>
        <div className="lp-features-grid">
          {features.map((f, i) => (
            <div className="lp-feature-card lp-reveal" key={f.title} style={{ ["--reveal-delay" as any]: `${i * 60}ms` }}>
              <div className="lp-feature-icon">{f.icon}</div>
              <h3 className="lp-feature-title">{f.title}</h3>
              <p className="lp-feature-desc">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── WHY ANONYMOUS CHAT ── */}
      <section className="lp-narrative lp-reveal">
        <div className="lp-narrative-inner">
          <h2>Why anonymous chat?</h2>
          <p>
            There's something freeing about talking to someone who doesn't know you. No
            social pressure, no curated persona, no history to carry. Anonymous chat lets
            you be direct, curious, or vulnerable in ways that feel harder with people
            already in your life.
          </p>
          <p>
            Chatrio was built around that idea. Every conversation starts fresh. The
            person you're matched with shares at least one interest with you — but nothing
            else about you is shared or stored. When the chat ends, it's gone. No logs,
            no screenshots saved server-side, no profile to look up later.
          </p>
          <p>
            Interest matching changes the dynamic significantly. Instead of an opening
            message into the void, you start with common ground: gaming, music, travel,
            fitness, or dozens of other topics. That one shared thread is enough to turn
            a random connection into a real conversation.
          </p>
          <p>
            Chatrio works in your browser on any device — no download, no sign-up, no
            waiting. Just pick a name (or stay as Stranger), choose your interests, and
            you're live within seconds.
          </p>
        </div>
      </section>

      {/* ── FROM THE BLOG ── */}
      {featuredPosts.length > 0 && (
        <section className="lp-blog lp-reveal">
          <div className="lp-blog-head">
            <h2 className="lp-section-title">From the Chatrio blog</h2>
            <NavLink to="/blog" className="lp-blog-all">
              View all posts <span aria-hidden="true">→</span>
            </NavLink>
          </div>
          <div className="lp-blog-grid">
            {featuredPosts.map((p) => (
              <NavLink
                to={`/blog/${p.slug}`}
                className="lp-blog-card"
                key={p.slug}
                aria-label={`Read ${p.title}`}
              >
                <div className="lp-blog-media">
                  <img
                    src={normalizeAssetPath(getSlotImage(p.thumbnail, "card"))}
                    alt={p.title}
                    loading="lazy"
                    width={280}
                    height={190}
                  />
                </div>
                <div className="lp-blog-body">
                  <div className="lp-blog-meta">{`${p.date} • ${p.category}`}</div>
                  <h3 className="lp-blog-title">{p.title}</h3>
                  <p className="lp-blog-excerpt">{p.excerpt}</p>
                </div>
              </NavLink>
            ))}
          </div>
        </section>
      )}

      {/* ── FAQ ── */}
      <section className="lp-faq lp-reveal">
        <h2 className="lp-section-title">Frequently asked questions</h2>
        <div className="lp-faq-grid">
          {faqs.map((item) => (
            <div className="lp-faq-item" key={item.q}>
              <p className="lp-faq-q">{item.q}</p>
              <p className="lp-faq-a">{item.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── FINAL CTA ── */}
      <section className="lp-final-cta lp-reveal">
        <div className="lp-cta-logo">
          <InteractiveMascot size={72} uid="cta" />
        </div>
        <h2 className="lp-cta-title">Ready to meet someone new?</h2>
        <p className="lp-cta-sub">No sign-up. No fluff. Just connect.</p>
        <NavLink to="/chat" className="lp-btn-primary">
          Open Chat
        </NavLink>
      </section>

      {/* Visible publication dates — mirror the WebPage JSON-LD above so Google
          and answer engines see a freshness signal that agrees with the
          structured data (GEO audit: G-DATES). */}
      <p className="lp-updated">
        <time dateTime={DATE_PUBLISHED}>Published {formatISODate(DATE_PUBLISHED)}</time>
        <span aria-hidden="true"> · </span>
        <time dateTime={DATE_MODIFIED}>Last updated {formatISODate(DATE_MODIFIED)}</time>
      </p>

    </div>
  );
}
