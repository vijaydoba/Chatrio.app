const express = require("express");
const http = require("http");
const cors = require("cors");
const { Server } = require("socket.io");
require("dotenv").config();
const circles = require("./circles");
const auth = require("./auth");
const friends = require("./friends");
const presence = require("./presence");
const dm = require("./dm");
const geoip = require("geoip-lite");

const PORT = process.env.PORT || 5050;
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || "https://chatrio.app";

const app = express();
app.use(cors({ origin: FRONTEND_ORIGIN, credentials: true }));
app.use(express.json());

app.get("/", (req, res) => res.send("Chatrio API ✅"));
app.get("/health", (req, res) => res.json({ ok: true }));

// --- Circles (recurring cohort mode) REST API ---
function authMiddleware(req, res, next) {
  const h = req.headers.authorization || "";
  const token = h.startsWith("Bearer ") ? h.slice(7) : null;
  const payload = token && circles.verifyToken(token);
  if (!payload) return res.status(401).json({ error: "Authentication required" });
  const user = circles.getUserById(payload.uid);
  if (!user) return res.status(401).json({ error: "Account not found" });
  req.user = user;
  next();
}

function handle(fn) {
  return (req, res) => {
    // Promise.resolve(...).then(...) so this uniformly handles both plain
    // return values (circles.js) and async functions (auth.js's Google/OTP
    // handlers, which await the email provider / token verification).
    Promise.resolve()
      .then(() => fn(req, res))
      .then((result) => res.json(result))
      .catch((e) => res.status(e.status || 500).json({ error: e.message || "Server error" }));
  };
}

// --- Waitlist: public email capture + admin export ---
app.post("/waitlist", handle((req) => circles.joinWaitlist(req.body || {})));
app.get("/waitlist", (req, res) => {
  const adminToken = process.env.ADMIN_TOKEN;
  const provided = (req.headers.authorization || "").replace(/^Bearer\s+/i, "") || req.query.key;
  if (!adminToken || provided !== adminToken) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  res.json(circles.listWaitlist());
});

// --- Abuse reports: admin-only moderation queue for random text/video chat ---
app.get("/reports", (req, res) => {
  const adminToken = process.env.ADMIN_TOKEN;
  const provided = (req.headers.authorization || "").replace(/^Bearer\s+/i, "") || req.query.key;
  if (!adminToken || provided !== adminToken) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  res.json(circles.listReports());
});

app.post("/auth/signup", handle((req) => circles.signup(req.body || {})));
app.post("/auth/login", handle((req) => circles.login(req.body || {})));
app.get("/auth/me", authMiddleware, handle((req) => circles.publicUser(req.user)));

// --- Passwordless email code + Google sign-in (required for video chat & friends) ---
app.post("/auth/request-code", handle((req) => auth.requestCode(req.body || {})));
app.post("/auth/verify-code", handle((req) => auth.verifyCode(req.body || {})));
app.post("/auth/google", handle((req) => auth.googleSignIn(req.body || {})));

// --- Friends: reconnect list for authenticated random-video-chat users ---
app.use(friends.router);
app.use(dm.router);

app.get("/circles", authMiddleware, handle((req) => circles.listCircles(req.user.id)));
app.post("/circles/:id/join", authMiddleware, handle((req) =>
  circles.joinCircle(req.user.id, Number(req.params.id))
));
app.get("/my/cohorts", authMiddleware, handle((req) => circles.listMyCohorts(req.user.id)));
app.get("/cohorts/:id", authMiddleware, handle((req) =>
  circles.cohortDetail(Number(req.params.id), req.user.id)
));
app.get("/cohorts/:id/messages", authMiddleware, handle((req) =>
  circles.getMessages(Number(req.params.id), req.user.id)
));

const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: FRONTEND_ORIGIN, credentials: true },
});

// --- STATE ---
const state = {
  online: new Set(),
  waiting: new Set(),
  partner: new Map(),
  username: new Map(),
  topics: new Map(),
  gender: new Map(),      // socketId -> 'male' | 'female' | '' (self-declared, unverified)
  genderPref: new Map(),  // socketId -> 'any' | 'male' | 'female' (who they want to talk to)
  waitingSince: new Map(),
  blocked: new Map(), // socketId -> Set of socketIds it must never be rematched with (post-report)
  country: new Map(), // socketId -> { code, name, flag } | null  (from IP geo, both partners see each other's)
};

// --- Random Video Chat: separate matching pool from text chat, so video and
// text matching never cross-pair with each other. Unlike text chat, video
// chat requires a signed-in account (see socket auth below), so it also
// tracks stable userIds for the countdown/friend-reconnect features.
const vc = {
  waiting: new Set(),
  partner: new Map(),
  waitingSince: new Map(),
  matchDeadline: new Map(), // socketId -> Timeout (shared between a pair)
  userSockets: new Map(), // userId -> socketId (latest connection for that user)
  socketUser: new Map(), // socketId -> userId
};

// Monkey's "decide fast" hook: a short countdown starts the moment two
// people are matched. It auto-clears once either side's WebRTC connection
// comes up; if it runs out first, both are released back into the queue.
const VC_COUNTDOWN_SECONDS = 15;
const VC_COUNTDOWN_MS = VC_COUNTDOWN_SECONDS * 1000;

// --- HELPERS ---
function emitCounts() {
  io.emit("online", state.online.size);
  io.emit("waiting_count", state.waiting.size);
}

// Deliver an event to every live socket a signed-in user currently holds
// (multiple tabs = multiple sockets). Used for DM delivery + presence.
function emitToUser(userId, event, payload) {
  for (const sid of presence.socketsFor(userId)) io.to(sid).emit(event, payload);
}

// Tell a user's currently-online accepted friends about their presence change,
// so friend lists / inboxes update live without polling.
function broadcastPresence(userId, online) {
  const payload = online
    ? { userId, online: true }
    : { userId, online: false, lastSeen: presence.getLastSeen(userId) };
  for (const friendId of friends.listAcceptedFriendIds(userId)) {
    emitToUser(friendId, "friend_presence", payload);
  }
}

// Random chat has no login yet, so IP is the only durable signal for
// repeat-offender detection. Prefer X-Forwarded-For (set by the nginx
// reverse proxy in production) over the raw socket address.
function getClientIp(socket) {
  const forwarded = socket.handshake.headers["x-forwarded-for"];
  if (forwarded) return String(forwarded).split(",")[0].trim();
  return socket.handshake.address;
}

// Country-of-origin for the "connected to a stranger in X" reveal. Resolves the
// client IP to a country with the offline geoip-lite DB — both partners get the
// OTHER's country, so it's mutual. Localhost / private IPs don't resolve, so
// outside production we assign a stable dev country per socket id purely so the
// flow is visible when testing locally; this never runs in production.
const regionNames = new Intl.DisplayNames(["en"], { type: "region" });
const DEV_GEO = process.env.NODE_ENV !== "production";
// Approx country centroids [lat, lon] — real geoip gives exact coords; this is
// only the dev fallback so "X miles away" is plausible when testing locally.
const DEV_COORDS = {
  US: [39, -98], GB: [54, -2], DE: [51, 10], FR: [46, 2], BR: [-10, -55],
  IN: [22, 79], JP: [36, 138], CA: [56, -106], AU: [-25, 133], NG: [9, 8],
  DK: [56, 10], ES: [40, -4], IT: [42, 13], MX: [23, -102], PH: [13, 122],
  ZA: [-29, 24], SE: [62, 15], AR: [-38, -63], KR: [36, 128], NL: [52, 5],
};
const DEV_COUNTRIES = Object.keys(DEV_COORDS);

function flagEmoji(code) {
  if (!code || code.length !== 2) return "";
  return code.toUpperCase().replace(/[A-Z]/g, (c) => String.fromCodePoint(0x1f1e6 + c.charCodeAt(0) - 65));
}
function countryName(code) {
  try {
    return regionNames.of(code) || code;
  } catch {
    return code;
  }
}
// Each client's real location comes straight from their IP — no "choose a
// country", we just read where they actually are (country + coordinates).
function lookupCountry(socket) {
  const ip = getClientIp(socket);
  const geo = ip ? geoip.lookup(ip) : null;
  let code = geo?.country || null;
  let ll = Array.isArray(geo?.ll) ? geo.ll : null;
  if (!code && DEV_GEO) {
    const n = String(socket.id).split("").reduce((a, c) => a + c.charCodeAt(0), 0);
    code = DEV_COUNTRIES[n % DEV_COUNTRIES.length];
    ll = DEV_COORDS[code] || null;
  }
  return code ? { code, name: countryName(code), flag: flagEmoji(code), ll } : null;
}
// Great-circle distance (km) between two [lat, lon] pairs — the "X miles away".
function distanceKm(a, b) {
  if (!Array.isArray(a) || !Array.isArray(b)) return null;
  const R = 6371, rad = (d) => (d * Math.PI) / 180;
  const dLat = rad(b[0] - a[0]), dLon = rad(b[1] - a[1]);
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(dLon / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(s)));
}

// Permanently (for the lifetime of both sessions) prevents a and b from
// being rematched with each other, e.g. after one reports the other.
function blockPair(a, b) {
  if (!state.blocked.has(a)) state.blocked.set(a, new Set());
  if (!state.blocked.has(b)) state.blocked.set(b, new Set());
  state.blocked.get(a).add(b);
  state.blocked.get(b).add(a);
}

function clearPair(a, reason = "friend_left") {
  const b = state.partner.get(a);
  if (!b) return;

  state.partner.delete(a);
  state.partner.delete(b);

  io.to(a).emit(reason);
  io.to(b).emit(reason);
}

// A one-directional gender check: does `pref` accept someone whose declared
// gender is `otherGender`? "any"/unset accepts everyone; a specific preference
// only matches a peer who declared that same gender (unverified, self-declared).
function genderPrefOk(pref, otherGender) {
  if (!pref || pref === "any") return true;
  return otherGender === pref;
}

function canMatch(a, b) {
  if (state.blocked.get(a)?.has(b)) return false;

  // Gender preferences must be satisfied in BOTH directions.
  const prefA = state.genderPref.get(a) || "any";
  const prefB = state.genderPref.get(b) || "any";
  if (!genderPrefOk(prefA, state.gender.get(b) || "")) return false;
  if (!genderPrefOk(prefB, state.gender.get(a) || "")) return false;

  const ta = state.topics.get(a) || [];
  const tb = state.topics.get(b) || [];
  if (ta.length === 0 || tb.length === 0) return true;
  const setB = new Set(tb);
  return ta.some((t) => setB.has(t));
}

function tryMatch() {
  const ids = Array.from(state.waiting);

  for (let i = 0; i < ids.length; i++) {
    for (let j = i + 1; j < ids.length; j++) {
      const a = ids[i];
      const b = ids[j];

      if (state.partner.has(a) || state.partner.has(b)) continue;
      if (!canMatch(a, b)) continue;

      state.waiting.delete(a);
      state.waiting.delete(b);
      state.waitingSince.delete(a);
      state.waitingSince.delete(b);

      state.partner.set(a, b);
      state.partner.set(b, a);

      const ca = state.country.get(a) || null;
      const cb = state.country.get(b) || null;
      const km = distanceKm(ca?.ll, cb?.ll);
      const mi = km != null ? Math.round(km * 0.621371) : null;
      io.to(a).emit("partner_found", { partner: state.username.get(b) || "Stranger", partnerId: b, country: cb?.name, countryCode: cb?.code, countryFlag: cb?.flag, countryLl: cb?.ll, distanceKm: km, distanceMi: mi });
      io.to(b).emit("partner_found", { partner: state.username.get(a) || "Stranger", partnerId: a, country: ca?.name, countryCode: ca?.code, countryFlag: ca?.flag, countryLl: ca?.ll, distanceKm: km, distanceMi: mi });

      emitCounts();
      return;
    }
  }

  emitCounts();
}

function emitVcCounts() {
  io.emit("vc_waiting_count", vc.waiting.size);
}

function clearVcCountdown(a) {
  const timeout = vc.matchDeadline.get(a);
  if (!timeout) return;
  clearTimeout(timeout);
  const b = vc.partner.get(a);
  vc.matchDeadline.delete(a);
  if (b) vc.matchDeadline.delete(b);
}

function clearVcPair(a, reason = "vc_friend_left") {
  const b = vc.partner.get(a);
  if (!b) return;

  clearVcCountdown(a);
  vc.partner.delete(a);
  vc.partner.delete(b);

  io.to(a).emit(reason);
  io.to(b).emit(reason);
}

function startVcCountdown(a, b) {
  const timeout = setTimeout(() => {
    vc.matchDeadline.delete(a);
    vc.matchDeadline.delete(b);
    if (vc.partner.get(a) !== b) return; // already resolved by a skip/end

    vc.partner.delete(a);
    vc.partner.delete(b);
    io.to(a).emit("vc_countdown_expired");
    io.to(b).emit("vc_countdown_expired");
  }, VC_COUNTDOWN_MS);
  vc.matchDeadline.set(a, timeout);
  vc.matchDeadline.set(b, timeout);
}

// Pairs two idle sockets directly — used both by the random queue scan
// (tryVcMatch) and by a direct "reconnect with this friend" request.
function pairPeers(a, b) {
  vc.waiting.delete(a);
  vc.waiting.delete(b);
  vc.waitingSince.delete(a);
  vc.waitingSince.delete(b);

  vc.partner.set(a, b);
  vc.partner.set(b, a);

  // Mutual location reveal, same as text chat: each side gets the OTHER's
  // country + great-circle distance, from their IP (state.country is set for
  // every socket on connect, video included).
  const ca = state.country.get(a) || null;
  const cb = state.country.get(b) || null;
  const km = distanceKm(ca && ca.ll, cb && cb.ll);
  const mi = km != null ? Math.round(km * 0.621371) : null;
  io.to(a).emit("vc_partner_found", { partner: "Stranger", partnerId: b, partnerUserId: vc.socketUser.get(b) || null, country: cb && cb.name, countryCode: cb && cb.code, countryFlag: cb && cb.flag, countryLl: cb && cb.ll, distanceKm: km, distanceMi: mi });
  io.to(b).emit("vc_partner_found", { partner: "Stranger", partnerId: a, partnerUserId: vc.socketUser.get(a) || null, country: ca && ca.name, countryCode: ca && ca.code, countryFlag: ca && ca.flag, countryLl: ca && ca.ll, distanceKm: km, distanceMi: mi });

  startVcCountdown(a, b);
  io.to(a).emit("vc_match_countdown", { seconds: VC_COUNTDOWN_SECONDS });
  io.to(b).emit("vc_match_countdown", { seconds: VC_COUNTDOWN_SECONDS });

  emitVcCounts();
}

function tryVcMatch() {
  const ids = Array.from(vc.waiting);

  for (let i = 0; i < ids.length; i++) {
    for (let j = i + 1; j < ids.length; j++) {
      const a = ids[i];
      const b = ids[j];

      if (vc.partner.has(a) || vc.partner.has(b)) continue;

      pairPeers(a, b);
      return;
    }
  }

  emitVcCounts();
}

// --- SOCKET.IO ---
io.on("connection", (socket) => {
  // Shared identity for both Circles cohort rooms and random video chat —
  // text chat never reads this and stays fully anonymous.
  let authedUser = null;
  const authToken = socket.handshake.auth && socket.handshake.auth.token;
  if (authToken) {
    const payload = circles.verifyToken(authToken);
    if (payload) authedUser = circles.getUserById(payload.uid) || null;
  }

  state.online.add(socket.id);
  state.username.set(socket.id, "Stranger");
  state.topics.set(socket.id, []);
  state.gender.set(socket.id, "");
  state.genderPref.set(socket.id, "any");
  state.country.set(socket.id, lookupCountry(socket));
  emitCounts();

  // Account presence: a signed-in user is "online" for their friends while they
  // hold any socket. Announce to online friends the first time they connect.
  if (authedUser) {
    const cameOnline = presence.markOnline(authedUser.id, socket.id);
    if (cameOnline) broadcastPresence(authedUser.id, true);
  }

  socket.emit("idle");

  socket.on("set_username", (name) => {
    const clean = typeof name === "string" && name.trim() ? name.trim().slice(0, 32) : "Stranger";
    state.username.set(socket.id, clean);
  });

  socket.on("set_topics", ({ topics }) => {
    const t = Array.isArray(topics) ? topics.filter(Boolean).map(String).slice(0, 10) : [];
    state.topics.set(socket.id, t);
  });

  socket.on("set_gender", ({ gender } = {}) => {
    state.gender.set(socket.id, gender === "male" || gender === "female" ? gender : "");
  });

  socket.on("set_gender_pref", ({ pref } = {}) => {
    state.genderPref.set(socket.id, pref === "male" || pref === "female" ? pref : "any");
  });

  socket.on("ready_to_chat", () => {
    if (state.partner.has(socket.id)) return;

    state.waiting.add(socket.id);
    state.waitingSince.set(socket.id, Date.now());
    socket.emit("waiting");
    emitCounts();

    tryMatch();
  });

  socket.on("next", () => {
    clearPair(socket.id, "friend_left");

    state.waiting.add(socket.id);
    state.waitingSince.set(socket.id, Date.now());
    socket.emit("waiting");
    emitCounts();

    tryMatch();
  });

  socket.on("report_partner", () => {
    const b = state.partner.get(socket.id);
    if (!b) return;

    blockPair(socket.id, b);

    const reportedSocket = io.sockets.sockets.get(b);
    circles.saveReport({
      mode: "text",
      reporterIp: getClientIp(socket),
      reportedIp: reportedSocket ? getClientIp(reportedSocket) : null,
    });
  });

  socket.on("disconnect_request", () => {
    clearPair(socket.id, "friend_left");
    state.waiting.delete(socket.id);
    state.waitingSince.delete(socket.id);
    socket.emit("idle");
    emitCounts();
  });

  socket.on("typing", ({ typing }) => {
    const b = state.partner.get(socket.id);
    if (!b) return;
    io.to(b).emit("partner_typing", { typing: !!typing });
  });

  socket.on("message", ({ msgId, text }) => {
    const b = state.partner.get(socket.id);
    if (!b) return;

    io.to(b).emit("message", {
      msgId,
      author: state.username.get(socket.id) || "Stranger",
      text: String(text || ""),
      fromId: socket.id,
      ts: Date.now(),
    });
    socket.emit("msg_sent", { msgId });
  });

  socket.on("image", ({ msgId, image }) => {
    const b = state.partner.get(socket.id);
    if (!b) return;

    io.to(b).emit("image", {
      msgId,
      author: state.username.get(socket.id) || "Stranger",
      image,
      fromId: socket.id,
      ts: Date.now(),
    });
    socket.emit("msg_sent", { msgId });
  });

  socket.on("delivered", ({ msgId }) => {
    const b = state.partner.get(socket.id);
    if (!b) return;
    io.to(b).emit("msg_delivered", { msgId });
  });

  // Two-player games: the server is a dumb relay — it forwards every game event
  // (invite / accept / decline / move / end) to the socket's current partner.
  // All game rules + state run client-side in lockstep, so any new game works
  // through this one channel with no further server changes.
  socket.on("game_event", (payload = {}) => {
    const b = state.partner.get(socket.id);
    if (b) io.to(b).emit("game_event", payload);
  });

  // --- Video chat: pure signaling relay between the current pair.
  const VIDEO_RELAY_EVENTS = [
    "video_invite", "video_accept", "video_decline", "video_cancel",
    "video_offer", "video_answer", "video_ice_candidate", "video_end",
  ];
  VIDEO_RELAY_EVENTS.forEach((event) => {
    socket.on(event, (payload) => {
      const b = state.partner.get(socket.id);
      if (!b) return;
      io.to(b).emit(event, payload || {});
    });
  });

  // --- Random Video Chat: dedicated auto-start video matching, separate
  // pool/state from text random chat (see `vc` above).
  // Video chat requires a signed-in account (unlike text chat), so friends
  // can be reconnected across sessions and the countdown/friend features
  // have a stable identity to key off of.
  function forgetVcIdentity() {
    const uid = vc.socketUser.get(socket.id);
    if (uid && vc.userSockets.get(uid) === socket.id) vc.userSockets.delete(uid);
    vc.socketUser.delete(socket.id);
  }

  socket.on("vc_ready_to_chat", () => {
    if (!authedUser) return socket.emit("vc_error", { code: "AUTH_REQUIRED" });
    if (vc.partner.has(socket.id)) return;

    vc.userSockets.set(authedUser.id, socket.id);
    vc.socketUser.set(socket.id, authedUser.id);

    vc.waiting.add(socket.id);
    vc.waitingSince.set(socket.id, Date.now());
    socket.emit("vc_waiting");
    emitVcCounts();

    tryVcMatch();
  });

  socket.on("vc_next", () => {
    if (!authedUser) return socket.emit("vc_error", { code: "AUTH_REQUIRED" });
    clearVcPair(socket.id, "vc_friend_left");

    vc.waiting.add(socket.id);
    vc.waitingSince.set(socket.id, Date.now());
    socket.emit("vc_waiting");
    emitVcCounts();

    tryVcMatch();
  });

  // Reconnect directly with a friend from the /friends list, bypassing the
  // random queue. Only works if the friend is idle in the lobby right now.
  socket.on("vc_direct_connect", ({ friendUserId }) => {
    if (!authedUser) return socket.emit("vc_error", { code: "AUTH_REQUIRED" });
    if (vc.partner.has(socket.id)) return;

    // Register the caller's own identity — they may not have gone through
    // vc_ready_to_chat first (e.g. arriving straight from the Friends page).
    vc.userSockets.set(authedUser.id, socket.id);
    vc.socketUser.set(socket.id, authedUser.id);

    const friendSocketId = vc.userSockets.get(Number(friendUserId));
    if (!friendSocketId || !vc.waiting.has(friendSocketId) || vc.partner.has(friendSocketId)) {
      return socket.emit("vc_friend_offline");
    }

    pairPeers(socket.id, friendSocketId);
  });

  // Client reports its RTCPeerConnection reached "connected" — clears the
  // match countdown for both sides of the pair.
  socket.on("vc_connected", () => {
    clearVcCountdown(socket.id);
  });

  // Post-call "Add Friend": auto-accepts if the partner already sent one.
  socket.on("vc_friend_request", ({ toUserId }) => {
    if (!authedUser) return;
    const partnerSocketId = vc.partner.get(socket.id);
    const partnerUserId = partnerSocketId ? vc.socketUser.get(partnerSocketId) : null;
    if (!partnerUserId || Number(toUserId) !== partnerUserId) return;
    if (partnerUserId === authedUser.id) return; // self-match guard (never friend yourself)

    let result;
    try {
      result = friends.upsertFriendRequest(authedUser.id, partnerUserId);
    } catch (e) {
      return; // upsert can throw — a socket handler must never crash the server
    }
    socket.emit("vc_friend_request_sent", result);
    if (vc.userSockets.get(partnerUserId) === partnerSocketId) {
      io.to(partnerSocketId).emit("vc_friend_request_received", {
        fromUserId: authedUser.id,
        fromName: authedUser.name,
        status: result.status,
      });
    }
  });

  socket.on("vc_disconnect_request", () => {
    clearVcPair(socket.id, "vc_friend_left");
    vc.waiting.delete(socket.id);
    vc.waitingSince.delete(socket.id);
    forgetVcIdentity();
    socket.emit("vc_idle");
    emitVcCounts();
  });

  const VC_RELAY_EVENTS = ["vc_offer", "vc_answer", "vc_ice_candidate", "vc_end"];
  VC_RELAY_EVENTS.forEach((event) => {
    socket.on(event, (payload) => {
      const b = vc.partner.get(socket.id);
      if (!b) return;
      io.to(b).emit(event, payload || {});
    });
  });

  // --- Random Video Chat: text side-channel alongside the video call.
  socket.on("vc_typing", ({ typing }) => {
    const b = vc.partner.get(socket.id);
    if (!b) return;
    io.to(b).emit("vc_partner_typing", { typing: !!typing });
  });

  socket.on("vc_message", ({ msgId, text }) => {
    const b = vc.partner.get(socket.id);
    if (!b) return;

    io.to(b).emit("vc_message", {
      msgId,
      text: String(text || "").slice(0, 2000),
      fromId: socket.id,
      ts: Date.now(),
    });
    socket.emit("vc_msg_sent", { msgId });
  });

  socket.on("vc_delivered", ({ msgId }) => {
    const b = vc.partner.get(socket.id);
    if (!b) return;
    io.to(b).emit("vc_msg_delivered", { msgId });
  });

  // --- Circles: authenticated group cohort rooms (separate from random chat) ---
  socket.on("cohort_join", ({ cohortId }) => {
    if (!authedUser) return socket.emit("cohort_error", { error: "Not authenticated" });
    if (!circles.cohortMembership(cohortId, authedUser.id)) {
      return socket.emit("cohort_error", { error: "Not a member of this cohort" });
    }
    socket.join(`cohort_${cohortId}`);
    socket.emit("cohort_ready", { cohortId });
    io.to(`cohort_${cohortId}`).emit("cohort_presence", {
      cohortId,
      userId: authedUser.id,
      name: authedUser.name,
      event: "join",
    });
  });

  socket.on("cohort_message", ({ cohortId, text }) => {
    if (!authedUser) return socket.emit("cohort_error", { error: "Not authenticated" });
    if (!circles.cohortMembership(cohortId, authedUser.id)) return;
    const clean = String(text || "").trim().slice(0, 2000);
    if (!clean) return;
    const saved = circles.saveMessage(cohortId, authedUser.id, clean);
    io.to(`cohort_${cohortId}`).emit("cohort_message", { cohortId, ...saved });
  });

  socket.on("cohort_typing", ({ cohortId, typing }) => {
    if (!authedUser) return;
    if (!circles.cohortMembership(cohortId, authedUser.id)) return;
    socket.to(`cohort_${cohortId}`).emit("cohort_typing", {
      cohortId,
      userId: authedUser.id,
      name: authedUser.name,
      typing: !!typing,
    });
  });

  // --- Direct messages between accepted friends (persistent, Instagram-style).
  // Persistence + the friends-only guard live in dm.js; this just relays.
  socket.on("dm_send", ({ toUserId, msgId, text } = {}) => {
    if (!authedUser) return socket.emit("dm_error", { msgId, error: "Not authenticated" });
    const recipientId = Number(toUserId);
    let saved;
    try {
      saved = dm.saveDm(authedUser.id, recipientId, text);
    } catch (e) {
      return socket.emit("dm_error", { msgId, error: e.message || "Could not send" });
    }
    // Ack the sender (maps their optimistic msgId → the stored row).
    socket.emit("dm_sent", { msgId, id: saved.id, ts: saved.created_at });
    // Deliver to the recipient's live sockets; their inbox + open thread both
    // listen for dm_message.
    emitToUser(recipientId, "dm_message", {
      id: saved.id,
      fromUserId: authedUser.id,
      fromName: authedUser.name,
      text: saved.text,
      ts: saved.created_at,
    });
  });

  socket.on("dm_typing", ({ toUserId, typing } = {}) => {
    if (!authedUser) return;
    const recipientId = Number(toUserId);
    if (!friends.areFriends(authedUser.id, recipientId)) return;
    emitToUser(recipientId, "dm_typing", { fromUserId: authedUser.id, typing: !!typing });
  });

  socket.on("dm_read", ({ fromUserId } = {}) => {
    if (!authedUser) return;
    const otherId = Number(fromUserId);
    if (!friends.areFriends(authedUser.id, otherId)) return;
    dm.markRead(authedUser.id, otherId);
    emitToUser(otherId, "dm_read", { byUserId: authedUser.id });
  });

  socket.on("disconnect", () => {
    clearPair(socket.id, "friend_left");
    state.waiting.delete(socket.id);
    state.waitingSince.delete(socket.id);
    state.partner.delete(socket.id);
    state.username.delete(socket.id);
    state.topics.delete(socket.id);
    state.gender.delete(socket.id);
    state.genderPref.delete(socket.id);
    state.country.delete(socket.id);
    state.online.delete(socket.id);
    state.blocked.delete(socket.id);
    emitCounts();

    clearVcPair(socket.id, "vc_friend_left");
    vc.waiting.delete(socket.id);
    vc.waitingSince.delete(socket.id);
    forgetVcIdentity();

    // Presence: if this was the user's last socket, mark them offline (stamps
    // last_seen) and tell their online friends.
    if (authedUser) {
      const wentOffline = presence.markOffline(authedUser.id, socket.id);
      if (wentOffline) broadcastPresence(authedUser.id, false);
    }
    emitVcCounts();
  });
});

server.listen(PORT, () => {
  console.log(`API running on :${PORT}`);
  console.log(`Allowed origin: ${FRONTEND_ORIGIN}`);
});
