// src/App.tsx
import React, { useEffect, useState, Suspense } from "react";
import { Capacitor } from "@capacitor/core";
import {
  Routes,
  Route,
  NavLink,
  useLocation,
  useParams,
  Navigate,
} from "react-router-dom";
import { initPush } from "./push";
import NativeSplash from "./NativeSplash";
import ChatrioMascot from "./components/ChatrioMascot";
import ThemePicker from "./components/ThemePicker";
import { THEME_MAP } from "./themes";
import AccountMenu, { MobileAccount } from "./AccountMenu";
import About from "./pages/About";
import AuthorKathrinVogel from "./pages/AuthorKathrinVogel";
import EditorialStandards from "./pages/EditorialStandards";
import Contact from "./pages/Contact";
import Privacy from "./pages/Privacy";
import Terms from "./pages/Terms";
import ChildSafety from "./pages/ChildSafety";
import CirclesApp from "./pages/CirclesApp";
import Home from "./pages/Home";
import ConversationStarters from "./pages/ConversationStarters";
import BlogList from "./pages/BlogList";
import BlogPost from "./pages/BlogPost";
import TagPage from "./pages/TagPage";
import { SLUG_TO_CATEGORY } from "./data/posts";
import BlogTags from "./pages/BlogTags";
import { Helmet } from "react-helmet-async";
import { useAuth } from "./auth";

import "./App.css";

// Route-level code splitting keeps interactive product routes out of the
// content bundle. Blog routes stay eager because this project hydrates
// prerendered HTML: suspending while a blog chunk loads replaces the visible
// article during hydration and creates a measurable layout shift.
const Chat = React.lazy(() => import("./Chat"));
const VideoChat = React.lazy(() => import("./pages/VideoChat"));
const CirclesLocal = React.lazy(() => import("./pages/CirclesLocal"));
const CirclesAdmin = React.lazy(() => import("./pages/CirclesAdmin"));
const CohortRoom = React.lazy(() => import("./pages/CohortRoom"));
const Auth = React.lazy(() => import("./pages/Auth"));
const Friends = React.lazy(() => import("./pages/Friends"));

type Theme = "light" | "dark";

/* ---------------- Pages (inline) ---------------- */

// /blog/:slug is shared by category listing pages and individual post pages —
// resolve which to render based on the param. SLUG_TO_CATEGORY (posts.ts) maps
// clean category slugs (and legacy space/encoded slugs) to a category name.
function BlogRoute() {
  const { slug } = useParams<{ slug?: string }>();
  if (slug && SLUG_TO_CATEGORY[slug.toLowerCase()]) {
    return <BlogList />;
  }
  // A key guarantees a fresh content state when navigating directly between
  // articles in the SPA.
  return <BlogPost key={slug} />;
}

// /blog/tag/:tagSlug — indexable topic hub (only for tags meeting the post
// threshold; TagPage itself noindexes thin/unknown slugs).
function TagRoute() {
  const { tagSlug } = useParams<{ tagSlug?: string }>();
  return <TagPage key={tagSlug} slug={(tagSlug || "").toLowerCase()} />;
}

function NotFound() {
  return (
    <section className="not-found-page">
      <Helmet>
        <title>Page Not Found | Chatrio</title>
        <meta name="description" content="The requested Chatrio page could not be found." />
        <meta name="robots" content="noindex,follow" />
      </Helmet>
      <h1>Page not found</h1>
      <p>The page may have moved or the address may be incorrect.</p>
      <NavLink to="/">Return home</NavLink>
      <span aria-hidden="true"> · </span>
      <NavLink to="/blog">Browse the blog</NavLink>
    </section>
  );
}

/* ---------------- Cookie Banner ---------------- */

function CookieBanner() {
  // Default to visible: the prerendered HTML is always snapshotted from a
  // fresh, no-consent-stored crawler session, so that's what's baked into the
  // static file. Matching that on first client render avoids a hydration
  // mismatch; returning visitors who already answered get it hidden right
  // after mount instead.
  const [visible, setVisible] = useState(true);
  const [showPrefs, setShowPrefs] = useState(false);
  const [analytics, setAnalytics] = useState(true);

  useEffect(() => {
    if (localStorage.getItem("cookie_consent")) setVisible(false);
  }, []);

  if (!visible) return null;

  function accept() {
    localStorage.setItem("cookie_consent", "all");
    setVisible(false);
  }

  function decline() {
    localStorage.setItem("cookie_consent", "essential");
    setVisible(false);
  }

  function savePrefs() {
    localStorage.setItem("cookie_consent", analytics ? "all" : "essential");
    setVisible(false);
  }

  return (
    <div className="cookie-banner" role="dialog" aria-label="Cookie consent">
      <div className="cookie-inner">
        {!showPrefs ? (
          <>
            <div className="cookie-title">🍪 We use cookies</div>
            <p className="cookie-text">
              {"Chatrio uses essential cookies to keep the platform running, and optional cookies for analytics and advertising. You can accept all, choose your preferences, or decline optional ones. Your choice is saved for 12 months. "}
              <a href="/privacy" className="cookie-link">Privacy Policy</a>
            </p>
            <div className="cookie-actions">
              <button className="cookie-btn cookie-btn-outline" onClick={() => setShowPrefs(true)}>Manage Preferences</button>
              <button className="cookie-btn cookie-btn-outline" onClick={decline}>Decline Optional</button>
              <button className="cookie-btn cookie-btn-primary" onClick={accept}>Accept All</button>
            </div>
          </>
        ) : (
          <>
            <div className="cookie-title">🍪 Manage Preferences</div>
            <div className="cookie-pref-row">
              <div className="cookie-pref-info">
                <strong>Essential Cookies</strong>
                <span>Required for the platform to work. Cannot be disabled.</span>
              </div>
              <div className="cookie-toggle cookie-toggle-on">Always On</div>
            </div>
            <div className="cookie-pref-row">
              <div className="cookie-pref-info">
                <strong>Analytics & Advertising</strong>
                <span>Help us understand usage and show relevant ads.</span>
              </div>
              <button
                className={`cookie-toggle ${analytics ? "cookie-toggle-on" : "cookie-toggle-off"}`}
                onClick={() => setAnalytics((v) => !v)}
                aria-pressed={analytics}
              >
                {analytics ? "On" : "Off"}
              </button>
            </div>
            <div className="cookie-actions">
              <button className="cookie-btn cookie-btn-outline" onClick={() => setShowPrefs(false)}>Back</button>
              <button className="cookie-btn cookie-btn-primary" onClick={savePrefs}>Save Preferences</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// Routes where a user actually connects with strangers (live text/video chat,
// local Circles rooms). Chatrio is an adults-only service (Terms §1),
// so these sit behind a one-time 18+ confirmation — the entry signal reviewers
// and users see before any stranger interaction. The homepage and content pages
// stay open (SEO + ads); the gate fires when someone enters a chat feature.
const AGE_GATED = /^\/(chat|video-chat|circles)(\/|$)/;

function AgeGate() {
  const { pathname } = useLocation();
  // Default hidden so it's never baked into a prerendered snapshot (keeps page
  // content in the static HTML for SEO and matches the first client render to
  // avoid a hydration mismatch). The effect decides visibility after mount.
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const confirmed = localStorage.getItem("age_confirmed") === "true";
    setVisible(AGE_GATED.test(pathname) && !confirmed);
  }, [pathname]);

  // Lock background scroll while the gate is up.
  useEffect(() => {
    if (!visible) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [visible]);

  if (!visible) return null;

  const confirm = () => {
    localStorage.setItem("age_confirmed", "true");
    setVisible(false);
  };

  const leave = () => {
    window.location.href = "https://www.google.com/";
  };

  return (
    <div className="age-gate" role="dialog" aria-modal="true" aria-labelledby="age-gate-title">
      <div className="age-gate-card">
        <div className="age-gate-badge">18+</div>
        <h2 className="age-gate-title" id="age-gate-title">Are you 18 or older?</h2>
        <p className="age-gate-text">
          Chatrio is an anonymous chat platform for adults only. You must be at least
          18 to use the chat, video, and Circles features. By entering, you confirm
          you are 18 or older and agree to our{" "}
          <a href="/terms" className="age-gate-link">Terms</a> and{" "}
          <a href="/child-safety" className="age-gate-link">Child Safety</a> policy.
        </p>
        <div className="age-gate-actions">
          <button className="age-gate-btn age-gate-btn-primary" onClick={confirm}>
            Yes, I'm 18 or older
          </button>
          <button className="age-gate-btn age-gate-btn-outline" onClick={leave}>
            No, I'm under 18
          </button>
        </div>
        <p className="age-gate-fineprint">
          We don't collect any personal data to verify your age. If you're under 18,
          Chatrio isn't for you.
        </p>
      </div>
    </div>
  );
}

/* ---------------- App ---------------- */

// Running inside the Capacitor-wrapped Android app: it ships Circles only,
// so skip the marketing chrome (nav/blog/footer) and land straight on it.
const isNative = Capacitor.isNativePlatform();

export default function App() {
  // Initial state must match the prerendered HTML (which always assumes a fresh
  // visitor with no saved prefs) to avoid a hydration mismatch; any saved
  // preference is applied right after mount instead, in the effect below.
  const [theme, setTheme] = useState<Theme>("dark");
  const [soundOn, setSoundOn] = useState<boolean>(true);
  const [themePickerOpen, setThemePickerOpen] = useState<boolean>(false);

  useEffect(() => {
    // The first-paint script in index.html already applied a color theme
    // (random, or the locked one). Sync React's light/dark base to whatever it
    // chose so the toggle icon + `.dark` class match the visible palette.
    const activeKey = document.documentElement.dataset.theme;
    const activeBase = THEME_MAP[activeKey || ""]?.base;
    if (activeBase) setTheme(activeBase);
    else {
      const savedTheme = localStorage.getItem("theme") as Theme | null;
      if (savedTheme && savedTheme !== "dark") setTheme(savedTheme);
    }
    if (localStorage.getItem("soundOn") === "off") setSoundOn(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") root.classList.add("dark");
    else root.classList.remove("dark");
    localStorage.setItem("theme", theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem("soundOn", soundOn ? "on" : "off");
  }, [soundOn]);

  useEffect(() => {
    if (isNative) initPush();
  }, []);

  const [navOpen, setNavOpen] = useState(false);

  // ESC closes drawer
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setNavOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Lock background scroll when drawer is open
  useEffect(() => {
    const body = document.body;
    const prev = body.style.overflow;
    if (navOpen) body.style.overflow = "hidden";
    else body.style.overflow = prev || "";
    return () => {
      body.style.overflow = prev || "";
    };
  }, [navOpen]);

  const { pathname } = useLocation();
  const { user } = useAuth();
  const usesLazyProductRoute =
    pathname === "/chat" ||
    pathname === "/video-chat" ||
    pathname === "/circles" ||
    pathname === "/circles-admin" ||
    pathname.startsWith("/circles/") ||
    pathname.startsWith("/friends") ||
    pathname === "/login" ||
    pathname === "/signup";

  // The logged-in Friends hub (rail + conversation, WhatsApp-web style) is an
  // immersive, app-like screen: it fills the viewport under the header and drops
  // the marketing footer. Logged out, /friends is the public marketing landing,
  // which keeps the normal page chrome + footer (and is what crawlers see).
  const isImmersiveChat = pathname.startsWith("/friends") && !!user;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    setNavOpen(false);
  }, [pathname]);

  const BLOG_ALL = "/blog";

  return (
    <div className="site">
      {/* Site-wide defaults for robots + social preview tags. Owning these here
          (instead of static tags in index.html that Helmet can't dedupe) means
          pages that set their own values cleanly REPLACE these — one tag per
          page, never a duplicate pair (e.g. a page-specific og:image sitting
          next to this fallback). */}
      <Helmet>
        <meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large" />
        <meta property="og:image" content="https://chatrio.app/branding/chatrio-social-card-2026.png" />
        <meta property="og:image:type" content="image/png" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content="Chatrio — anonymous chat with strangers. Real talk, right now." />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content="https://chatrio.app/branding/chatrio-social-card-2026.png" />
        <meta name="twitter:image:alt" content="Chatrio — anonymous chat with strangers. Real talk, right now." />
      </Helmet>
      {isNative && <NativeSplash />}
      {!isNative && (
      <>
      <header className="site-header">
        <div className="site-wrap header">
          <NavLink to="/" className="brand" onClick={() => setNavOpen(false)}>
            <span className="brand-logo">
              <ChatrioMascot className="brand-mark" size={30} uid="brand" />
              <span className="wordmark">Chatrio</span>
            </span>
          </NavLink>

          {/* Desktop navbar */}
          <div className="site-header-right desktop-only">
            <nav className="nav" aria-label="Primary">
              <NavLink className="nav-link nav-link-cta" to="/chat">Chat</NavLink>
              <NavLink className="nav-link" to="/video-chat">Video Chat</NavLink>
              <NavLink className="nav-link" to="/friends">Friends</NavLink>
              <NavLink className="nav-link" to="/circles">Circles</NavLink>
            </nav>

            <div className="nav-actions">
              <button
                className="nav-icon-btn"
                onClick={() => setThemePickerOpen(true)}
                aria-label="Color themes"
                title="Color themes"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" width="16" height="16"><circle cx="13.5" cy="6.5" r="1.5" fill="currentColor" stroke="none"/><circle cx="17.5" cy="10.5" r="1.5" fill="currentColor" stroke="none"/><circle cx="8.5" cy="7.5" r="1.5" fill="currentColor" stroke="none"/><circle cx="6.5" cy="12.5" r="1.5" fill="currentColor" stroke="none"/><path d="M12 2C6.5 2 2 6 2 11c0 4 3 7 7 7 1 0 2-.5 2-1.5 0-.5-.2-.9-.5-1.2-.3-.4-.5-.8-.5-1.3 0-1 .9-1.8 2-1.8h2.3c3 0 5.2-2.2 5.2-5.2C19.8 4.4 16.4 2 12 2z"/></svg>
              </button>
              <button
                className="nav-icon-btn"
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                aria-label="Toggle theme"
                title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              >
                {theme === "dark" ? (
                  <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16"><path d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4.22 1.78a1 1 0 011.42 1.42l-.71.7a1 1 0 11-1.42-1.41l.71-.71zM18 9a1 1 0 110 2h-1a1 1 0 110-2h1zM4.22 4.78a1 1 0 010 1.42l-.71.71a1 1 0 01-1.42-1.42l.71-.71a1 1 0 011.42 0zM10 16a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zm6.36-2.64a1 1 0 010 1.41l-.71.71a1 1 0 11-1.41-1.41l.7-.71a1 1 0 011.42 0zM3 9a1 1 0 110 2H2a1 1 0 110-2h1zm1.22 4.36a1 1 0 011.41 0l.71.71a1 1 0 11-1.41 1.41l-.71-.7a1 1 0 010-1.42zM10 6a4 4 0 100 8 4 4 0 000-8z"/></svg>
                ) : (
                  <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16"><path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z"/></svg>
                )}
              </button>
              <button
                className="nav-icon-btn"
                onClick={() => setSoundOn((s) => !s)}
                aria-label="Toggle sound"
                title={soundOn ? "Mute sounds" : "Unmute sounds"}
              >
                {soundOn ? (
                  <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16"><path fillRule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM14.657 2.929a1 1 0 011.414 0A9.972 9.972 0 0119 10a9.972 9.972 0 01-2.929 7.071 1 1 0 01-1.414-1.414A7.971 7.971 0 0017 10c0-2.21-.894-4.208-2.343-5.657a1 1 0 010-1.414zm-2.829 2.828a1 1 0 011.415 0A5.983 5.983 0 0115 10a5.984 5.984 0 01-1.757 4.243 1 1 0 01-1.415-1.415A3.984 3.984 0 0013 10a3.983 3.983 0 00-1.172-2.828 1 1 0 010-1.415z" clipRule="evenodd"/></svg>
                ) : (
                  <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16"><path fillRule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM12.293 7.293a1 1 0 011.414 0L15 8.586l1.293-1.293a1 1 0 111.414 1.414L16.414 10l1.293 1.293a1 1 0 01-1.414 1.414L15 11.414l-1.293 1.293a1 1 0 01-1.414-1.414L13.586 10l-1.293-1.293a1 1 0 010-1.414z" clipRule="evenodd"/></svg>
                )}
              </button>
              <AccountMenu />
            </div>
          </div>

          {/* Mobile hamburger */}
          <button
            className="hamburger mobile-only"
            aria-label={navOpen ? "Close menu" : "Open menu"}
            aria-expanded={navOpen}
            onClick={() => setNavOpen((v) => !v)}
          >
            <span className="hb-bar" />
            <span className="hb-bar" />
            <span className="hb-bar" />
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      <div className={`mobile-drawer ${navOpen ? "open" : ""}`}>
        {/* Drawer header */}
        <div className="drawer-header">
          <div className="drawer-brand-mark">
            <ChatrioMascot size={34} uid="drawer" />
          </div>
          <span className="drawer-brand-name">Chatrio</span>
        </div>

        <MobileAccount onNavigate={() => setNavOpen(false)} />

        <nav className="mobile-nav" aria-label="Mobile">
          <NavLink className="m-link m-link-cta" to="/chat" onClick={() => setNavOpen(false)}>
            <span className="m-ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg></span>
            Chat
          </NavLink>
          <NavLink className="m-link" to="/video-chat" onClick={() => setNavOpen(false)}>
            <span className="m-ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M23 7l-7 5 7 5V7z"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/></svg></span>
            Video Chat
          </NavLink>
          <NavLink className="m-link" to="/friends" onClick={() => setNavOpen(false)}>
            <span className="m-ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg></span>
            Friends
          </NavLink>
          <NavLink className="m-link" to="/circles" onClick={() => setNavOpen(false)}>
            <span className="m-ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg></span>
            Circles
          </NavLink>
        </nav>

        {/* Footer icon buttons */}
        <div className="drawer-footer">
          <button
            className="drawer-icon-btn"
            onClick={() => { setThemePickerOpen(true); setNavOpen(false); }}
            aria-label="Color themes"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" width="15" height="15"><circle cx="13.5" cy="6.5" r="1.5" fill="currentColor" stroke="none"/><circle cx="17.5" cy="10.5" r="1.5" fill="currentColor" stroke="none"/><circle cx="8.5" cy="7.5" r="1.5" fill="currentColor" stroke="none"/><circle cx="6.5" cy="12.5" r="1.5" fill="currentColor" stroke="none"/><path d="M12 2C6.5 2 2 6 2 11c0 4 3 7 7 7 1 0 2-.5 2-1.5 0-.5-.2-.9-.5-1.2-.3-.4-.5-.8-.5-1.3 0-1 .9-1.8 2-1.8h2.3c3 0 5.2-2.2 5.2-5.2C19.8 4.4 16.4 2 12 2z"/></svg>
            Themes
          </button>
          <button
            className="drawer-icon-btn"
            onClick={() => { setTheme(theme === "dark" ? "light" : "dark"); setNavOpen(false); }}
            aria-label="Toggle theme"
          >
            {theme === "dark"
              ? <svg viewBox="0 0 20 20" fill="currentColor" width="15" height="15"><path d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4.22 1.78a1 1 0 011.42 1.42l-.71.7a1 1 0 11-1.42-1.41l.71-.71zM18 9a1 1 0 110 2h-1a1 1 0 110-2h1zM4.22 4.78a1 1 0 010 1.42l-.71.71a1 1 0 01-1.42-1.42l.71-.71a1 1 0 011.42 0zM10 16a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zm6.36-2.64a1 1 0 010 1.41l-.71.71a1 1 0 11-1.41-1.41l.7-.71a1 1 0 011.42 0zM3 9a1 1 0 110 2H2a1 1 0 110-2h1zm1.22 4.36a1 1 0 011.41 0l.71.71a1 1 0 11-1.41 1.41l-.71-.7a1 1 0 010-1.42zM10 6a4 4 0 100 8 4 4 0 000-8z"/></svg>
              : <svg viewBox="0 0 20 20" fill="currentColor" width="15" height="15"><path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z"/></svg>
            }
            {theme === "dark" ? "Light" : "Dark"}
          </button>
          <button
            className="drawer-icon-btn"
            onClick={() => { setSoundOn((s) => !s); setNavOpen(false); }}
            aria-label="Toggle sound"
          >
            {soundOn
              ? <svg viewBox="0 0 20 20" fill="currentColor" width="15" height="15"><path fillRule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM14.657 2.929a1 1 0 011.414 0A9.972 9.972 0 0119 10a9.972 9.972 0 01-2.929 7.071 1 1 0 01-1.414-1.414A7.971 7.971 0 0017 10c0-2.21-.894-4.208-2.343-5.657a1 1 0 010-1.414zm-2.829 2.828a1 1 0 011.415 0A5.983 5.983 0 0115 10a5.984 5.984 0 01-1.757 4.243 1 1 0 01-1.415-1.415A3.984 3.984 0 0013 10a3.983 3.983 0 00-1.172-2.828 1 1 0 010-1.415z" clipRule="evenodd"/></svg>
              : <svg viewBox="0 0 20 20" fill="currentColor" width="15" height="15"><path fillRule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM12.293 7.293a1 1 0 011.414 0L15 8.586l1.293-1.293a1 1 0 111.414 1.414L16.414 10l1.293 1.293a1 1 0 01-1.414 1.414L15 11.414l-1.293 1.293a1 1 0 01-1.414-1.414L13.586 10l-1.293-1.293a1 1 0 010-1.414z" clipRule="evenodd"/></svg>
            }
            {soundOn ? "Mute" : "Sound"}
          </button>
        </div>
      </div>

      {/* Backdrop */}
      {navOpen && (
        <div className="drawer-backdrop" onClick={() => setNavOpen(false)} />
      )}
      </>
      )}

      <ThemePicker
        open={themePickerOpen}
        onClose={() => setThemePickerOpen(false)}
        onBaseChange={(base) => setTheme(base)}
      />

      {/* --------------------------- */}

      <main className={`site-main${isImmersiveChat ? " site-main-immersive" : ""}`}>
        <div className="site-wrap">
          {usesLazyProductRoute ? (
            <Suspense fallback={<div className="route-loading" role="status">Loading…</div>}>
              <Routes>
                <Route path="/chat" element={<Chat theme={theme} setTheme={setTheme} soundOn={soundOn} setSoundOn={setSoundOn} />} />
                <Route path="/video-chat" element={<VideoChat />} />
                <Route path="/circles" element={<CirclesLocal />} />
                <Route path="/circles/app" element={<CirclesApp />} />
                <Route path="/circles-admin" element={<CirclesAdmin />} />
                <Route path="/circles/:cohortId" element={<CohortRoom />} />
                <Route path="/friends" element={<Friends />} />
                <Route path="/friends/:friendId" element={<Friends />} />
                <Route path="/login" element={<Auth mode="login" />} />
                <Route path="/signup" element={<Auth mode="signup" />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          ) : (
            <Routes>
              <Route path="/blog" element={<BlogList />} />
              <Route path="/blog/tags" element={<BlogTags />} />
              <Route path="/blog/tag/:tagSlug" element={<TagRoute />} />
              <Route path="/blog/:slug" element={<BlogRoute />} />
              <Route path="/" element={isNative ? <Navigate to="/circles" replace /> : <Home />} />
              <Route path="/nearby" element={<Navigate to="/circles" replace />} />
              {/* Blind Date is paused (BLIND_DATE_LIVE=false, feature code kept for
                  later) — redirect the route and any old shared/indexed links home. */}
              <Route path="/blind-date/*" element={<Navigate to="/" replace />} />
              <Route path="/about" element={<About />} />
              <Route path="/tools/conversation-starters" element={<ConversationStarters />} />
              <Route path="/author/kathrin-vogel" element={<AuthorKathrinVogel />} />
              <Route path="/editorial-standards" element={<EditorialStandards />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/terms" element={<Terms />} />
              <Route path="/child-safety" element={<ChildSafety />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          )}
        </div>
      </main>

      {!isNative && (
      <>
      <CookieBanner />
      <AgeGate />

      {!isImmersiveChat && (
      <footer className="site-footer">
        <div className="site-wrap footer-grid">
          <div className="footer-brand">
            {`© ${new Date().getFullYear()} Chatrio`}
          </div>
          <div
            className="footer-links"
            style={{
              display: "flex",
              gap: 15,
              flexWrap: "wrap",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <NavLink to={BLOG_ALL} className="footer-link">Blog</NavLink>
            <NavLink to="/tools/conversation-starters" className="footer-link">Conversation Starters</NavLink>
            <NavLink to="/about" className="footer-link">About</NavLink>
            <NavLink to="/editorial-standards" className="footer-link">Editorial Standards</NavLink>
            <NavLink to="/contact" className="footer-link">Contact</NavLink>
            <span style={{ opacity: 0.3 }}>|</span>
            <NavLink to="/privacy" className="footer-link">Privacy Policy</NavLink>
            <NavLink to="/terms" className="footer-link">Terms of Service</NavLink>
            <NavLink to="/child-safety" className="footer-link">Child Safety</NavLink>
            <NavLink to="/circles/app" className="footer-link">Circles for Android</NavLink>
            <span style={{ opacity: 0.3 }}>|</span>
            <a
              href="https://x.com/Chatrioapp1"
              className="footer-link footer-social-link"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Follow Chatrio on X (opens in a new tab)"
            >
              X
            </a>
            <a
              href="https://discord.gg/289JDCJtRj"
              className="footer-link footer-social-link"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Join the Chatrio Discord (opens in a new tab)"
            >
              Discord
            </a>
          </div>
          <div className="footer-badges" style={{ display: "flex", justifyContent: "center", marginTop: 12 }}>
            <a href="https://startupfa.me/s/chatrio?utm_source=chatrio.app" target="_blank" rel="noopener noreferrer">
              <img
                src="https://startupfa.me/badges/featured-badge-small.webp"
                alt="Chatrio - Featured on Startup Fame"
                width="224"
                height="36"
                loading="lazy"
              />
            </a>
          </div>
        </div>
      </footer>
      )}
      </>
      )}
    </div>
  );
}
