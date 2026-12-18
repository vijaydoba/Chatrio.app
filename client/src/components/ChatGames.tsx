import React, { useEffect, useRef, useState } from "react";
import type { Socket } from "socket.io-client";
import { recordGamePlayed } from "../passport";
import { GameIcon } from "./icons";
import "./chat-games.css";

// ─── Real two-player games ───────────────────────────────────────────────────
// Every game runs client-side in lockstep: the host (inviter) is player 1 and
// moves first; each move is relayed to the partner via the server's dumb
// `game_event` channel and replayed locally. Board marks are derived from move
// parity (not a separate turn flag) so the two clients can't desync.

type Remote = { move: any; seq: number } | null;

type GameComponentProps = {
  role: "host" | "guest";
  sendMove: (move: any) => void;
  remoteMove: Remote;
};

// ── Tic-Tac-Toe ──────────────────────────────────────────────────────────────
const TTT_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];
function tttWinner(b: (string | null)[]): string | null {
  for (const [a, c, d] of TTT_LINES) {
    if (b[a] && b[a] === b[c] && b[a] === b[d]) return b[a] as string;
  }
  return null;
}

function TicTacToe({ role, sendMove, remoteMove }: GameComponentProps) {
  const myMark = role === "host" ? "X" : "O";
  const [board, setBoard] = useState<(string | null)[]>(() => Array(9).fill(null));
  const filled = board.filter(Boolean).length;
  const nextMark = filled % 2 === 0 ? "X" : "O"; // X (host) starts
  const winner = tttWinner(board);
  const over = !!winner || filled === 9;
  const myTurn = !over && nextMark === myMark;

  useEffect(() => {
    if (!remoteMove) return;
    if (remoteMove.move?.restart) { setBoard(Array(9).fill(null)); return; }
    const cell = remoteMove.move?.cell;
    if (typeof cell !== "number") return;
    setBoard((b) => {
      if (b[cell]) return b;
      const mark = b.filter(Boolean).length % 2 === 0 ? "X" : "O";
      const n = [...b]; n[cell] = mark; return n;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remoteMove?.seq]);

  const play = (i: number) => {
    if (over || board[i] || nextMark !== myMark) return;
    setBoard((b) => { const n = [...b]; n[i] = myMark; return n; });
    sendMove({ cell: i });
  };
  const restart = () => { setBoard(Array(9).fill(null)); sendMove({ restart: true }); };

  return (
    <div className="g-wrap">
      <div className="g-status">
        {over
          ? winner
            ? winner === myMark ? "You won! 🎉" : "You lost 😅"
            : "It's a draw 🤝"
          : myTurn ? `Your turn (${myMark})` : "Their turn…"}
      </div>
      <div className="ttt-board">
        {board.map((c, i) => (
          <button
            key={i}
            className={`ttt-cell${c ? " filled" : ""}${!c && myTurn ? " live" : ""}`}
            onClick={() => play(i)}
            disabled={!!c || !myTurn}
          >
            {c === "X" ? <span className="mk-x">✕</span> : c === "O" ? <span className="mk-o">◯</span> : ""}
          </button>
        ))}
      </div>
      {over && <button className="g-again" onClick={restart}>Play again</button>}
    </div>
  );
}

// ── Rock Paper Scissors (best of 5) ──────────────────────────────────────────
const RPS = [
  { id: "rock", emoji: "✊", label: "Rock" },
  { id: "paper", emoji: "✋", label: "Paper" },
  { id: "scissors", emoji: "✌️", label: "Scissors" },
];
function rpsBeats(a: string, b: string) {
  return (a === "rock" && b === "scissors") || (a === "paper" && b === "rock") || (a === "scissors" && b === "paper");
}

function RockPaperScissors({ sendMove, remoteMove }: GameComponentProps) {
  const [mine, setMine] = useState<string | null>(null);
  const [theirs, setTheirs] = useState<string | null>(null);
  const [myScore, setMyScore] = useState(0);
  const [oppScore, setOppScore] = useState(0);
  const reveal = !!mine && !!theirs;
  const matchOver = myScore >= 3 || oppScore >= 3;

  useEffect(() => {
    if (!remoteMove) return;
    if (remoteMove.move?.restart) {
      setMine(null); setTheirs(null); setMyScore(0); setOppScore(0); return;
    }
    if (remoteMove.move?.choice) setTheirs(remoteMove.move.choice);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remoteMove?.seq]);

  // Score the round once both have chosen, then auto-advance.
  useEffect(() => {
    if (!mine || !theirs) return;
    let won = false, lost = false;
    if (mine !== theirs) { if (rpsBeats(mine, theirs)) won = true; else lost = true; }
    if (won) setMyScore((s) => s + 1);
    if (lost) setOppScore((s) => s + 1);
    const t = setTimeout(() => { setMine(null); setTheirs(null); }, 1700);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mine, theirs]);

  const pick = (id: string) => {
    if (mine || reveal || matchOver) return;
    setMine(id);
    sendMove({ choice: id });
  };
  const restart = () => { setMine(null); setTheirs(null); setMyScore(0); setOppScore(0); sendMove({ restart: true }); };
  const em = (id: string | null) => RPS.find((r) => r.id === id)?.emoji || "❔";

  return (
    <div className="g-wrap">
      <div className="rps-score">
        <span>You <b>{myScore}</b></span>
        <span className="rps-dash">—</span>
        <span><b>{oppScore}</b> Them</span>
      </div>
      <div className="rps-arena">
        <div className={`rps-hand${reveal ? " show" : ""}`}>{reveal || mine ? em(mine) : "❔"}</div>
        <div className="rps-vs">vs</div>
        <div className={`rps-hand${reveal ? " show" : ""}`}>{reveal ? em(theirs) : mine ? "⏳" : "❔"}</div>
      </div>
      <div className="g-status">
        {matchOver
          ? myScore > oppScore ? "You won the match! 🏆" : "You lost the match 😅"
          : reveal
            ? mine === theirs ? "Tie round" : rpsBeats(mine!, theirs!) ? "You win the round!" : "They win the round"
            : mine ? "Waiting for them…" : "Pick one"}
      </div>
      {!matchOver ? (
        <div className="rps-picks">
          {RPS.map((r) => (
            <button key={r.id} className="rps-btn" onClick={() => pick(r.id)} disabled={!!mine || reveal}>
              <span className="rps-emoji">{r.emoji}</span>
              {r.label}
            </button>
          ))}
        </div>
      ) : (
        <button className="g-again" onClick={restart}>Play again</button>
      )}
    </div>
  );
}

// ── Connect Four ─────────────────────────────────────────────────────────────
const C4_COLS = 7, C4_ROWS = 6;
function c4Lowest(b: (string | null)[], col: number): number {
  for (let r = C4_ROWS - 1; r >= 0; r--) if (!b[r * C4_COLS + col]) return r;
  return -1;
}
function c4Winner(b: (string | null)[]): string | null {
  const at = (r: number, c: number) => (r >= 0 && r < C4_ROWS && c >= 0 && c < C4_COLS ? b[r * C4_COLS + c] : null);
  const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
  for (let r = 0; r < C4_ROWS; r++) {
    for (let c = 0; c < C4_COLS; c++) {
      const v = at(r, c);
      if (!v) continue;
      for (const [dr, dc] of dirs) {
        if (at(r + dr, c + dc) === v && at(r + 2 * dr, c + 2 * dc) === v && at(r + 3 * dr, c + 3 * dc) === v) return v;
      }
    }
  }
  return null;
}

function ConnectFour({ role, sendMove, remoteMove }: GameComponentProps) {
  const myDisc = role === "host" ? "R" : "Y";
  const [board, setBoard] = useState<(string | null)[]>(() => Array(C4_COLS * C4_ROWS).fill(null));
  const filled = board.filter(Boolean).length;
  const nextDisc = filled % 2 === 0 ? "R" : "Y"; // R (host) starts
  const winner = c4Winner(board);
  const over = !!winner || filled === C4_COLS * C4_ROWS;
  const myTurn = !over && nextDisc === myDisc;

  const place = (col: number) =>
    setBoard((b) => {
      const row = c4Lowest(b, col);
      if (row < 0) return b;
      const disc = b.filter(Boolean).length % 2 === 0 ? "R" : "Y";
      const n = [...b]; n[row * C4_COLS + col] = disc; return n;
    });

  useEffect(() => {
    if (!remoteMove) return;
    if (remoteMove.move?.restart) { setBoard(Array(C4_COLS * C4_ROWS).fill(null)); return; }
    if (typeof remoteMove.move?.col === "number") place(remoteMove.move.col);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remoteMove?.seq]);

  const drop = (col: number) => {
    if (over || nextDisc !== myDisc || c4Lowest(board, col) < 0) return;
    place(col);
    sendMove({ col });
  };
  const restart = () => { setBoard(Array(C4_COLS * C4_ROWS).fill(null)); sendMove({ restart: true }); };

  return (
    <div className="g-wrap">
      <div className="g-status">
        {over
          ? winner
            ? winner === myDisc ? "You won! 🎉" : "You lost 😅"
            : "Board full — draw 🤝"
          : myTurn ? "Your turn" : "Their turn…"}
        {!over && <span className={`c4-you c4-${myDisc}`}>you</span>}
      </div>
      <div className="c4-board">
        {Array.from({ length: C4_COLS }).map((_, col) => (
          <button key={col} className="c4-col" onClick={() => drop(col)} disabled={!myTurn || c4Lowest(board, col) < 0}>
            {Array.from({ length: C4_ROWS }).map((__, row) => {
              const v = board[row * C4_COLS + col];
              return <span key={row} className={`c4-cell${v ? ` c4-${v}` : ""}`} />;
            })}
          </button>
        ))}
      </div>
      {over && <button className="g-again" onClick={restart}>Play again</button>}
    </div>
  );
}

// ── Last Pebble (Nim) ────────────────────────────────────────────────────────
function LastPebble({ role, sendMove, remoteMove }: GameComponentProps) {
  const START = 21;
  const [pile, setPile] = useState(START);
  const [moves, setMoves] = useState(0); // host plays on even move indices
  const over = pile <= 0;
  const myTurn = !over && ((moves % 2 === 0) === (role === "host"));
  const lastMoverWasHost = (moves - 1) % 2 === 0;
  const iTookLast = over && lastMoverWasHost === (role === "host");

  useEffect(() => {
    if (!remoteMove) return;
    if (remoteMove.move?.restart) { setPile(START); setMoves(0); return; }
    const take = remoteMove.move?.take;
    if (typeof take === "number") { setPile((p) => Math.max(0, p - take)); setMoves((m) => m + 1); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remoteMove?.seq]);

  const take = (n: number) => {
    if (over || !myTurn || n > pile) return;
    setPile((p) => Math.max(0, p - n));
    setMoves((m) => m + 1);
    sendMove({ take: n });
  };
  const restart = () => { setPile(START); setMoves(0); sendMove({ restart: true }); };

  return (
    <div className="g-wrap">
      <div className="g-status">
        {over ? (iTookLast ? "You took the last — you lose 😅" : "They took the last — you win! 🎉")
          : myTurn ? "Your turn — take 1 to 3" : "Their turn…"}
      </div>
      <div className="nim-pile">
        {Array.from({ length: START }).map((_, i) => (
          <span key={i} className={`nim-pebble${i >= pile ? " gone" : ""}`} />
        ))}
      </div>
      {!over ? (
        <div className="nim-actions">
          {[1, 2, 3].map((n) => (
            <button key={n} className="nim-btn" onClick={() => take(n)} disabled={!myTurn || n > pile}>Take {n}</button>
          ))}
        </div>
      ) : (
        <button className="g-again" onClick={restart}>Play again</button>
      )}
    </div>
  );
}

// ── Fork in the Road (Would You Rather) ──────────────────────────────────────
const WYR: [string, string][] = [
  ["Read minds", "See the future"],
  ["Always be 10 min late", "Always be 20 min early"],
  ["Live by the beach", "Live in the mountains"],
  ["Never use social media again", "Never watch films again"],
  ["Be able to fly", "Be invisible"],
  ["Unlimited money", "Unlimited time"],
  ["Explore space", "Explore the ocean"],
  ["Only summer forever", "Only winter forever"],
];
function ForkInTheRoad({ role, sendMove, remoteMove }: GameComponentProps) {
  const [idx, setIdx] = useState<number | null>(null);
  const [mine, setMine] = useState<0 | 1 | null>(null);
  const [theirs, setTheirs] = useState<0 | 1 | null>(null);
  const reveal = mine !== null && theirs !== null;

  useEffect(() => {
    if (role === "host" && idx === null) {
      const i = Math.floor(Math.random() * WYR.length);
      setIdx(i); sendMove({ prompt: i });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role, idx]);
  useEffect(() => {
    if (!remoteMove) return;
    const m = remoteMove.move;
    if (m?.restart) { setIdx(null); setMine(null); setTheirs(null); return; }
    if (typeof m?.prompt === "number") { setIdx(m.prompt); setMine(null); setTheirs(null); }
    if (m?.choice === 0 || m?.choice === 1) setTheirs(m.choice);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remoteMove?.seq]);

  const pick = (c: 0 | 1) => { if (mine !== null || idx === null) return; setMine(c); sendMove({ choice: c }); };
  const next = () => { sendMove({ restart: true }); setIdx(null); setMine(null); setTheirs(null); };
  const prompt = idx !== null ? WYR[idx] : null;

  return (
    <div className="g-wrap">
      <div className="g-status">
        {!prompt ? "Setting up…"
          : reveal ? (mine === theirs ? "You agree! 🙌" : "You disagreed 😄")
          : mine !== null ? "Waiting for them…" : "Would you rather…"}
      </div>
      {prompt && (
        <div className="wyr-opts">
          {[0, 1].map((c) => (
            <button
              key={c}
              className={`wyr-opt${mine === c ? " mine" : ""}${reveal && theirs === c ? " theirs" : ""}`}
              onClick={() => pick(c as 0 | 1)}
              disabled={mine !== null}
            >
              {prompt[c]}
              {reveal && (mine === c || theirs === c) && (
                <span className="wyr-tags">{mine === c ? "you" : ""}{mine === c && theirs === c ? " · " : ""}{theirs === c ? "them" : ""}</span>
              )}
            </button>
          ))}
        </div>
      )}
      {reveal && <button className="g-again" onClick={next}>Next question</button>}
    </div>
  );
}

// ── Scale It (rate 1–5, compare) ─────────────────────────────────────────────
const SCALE = [
  "Pineapple belongs on pizza.",
  "Mornings are better than nights.",
  "Texting beats calling.",
  "Money can buy happiness.",
  "Cats are better than dogs.",
  "Social media does more harm than good.",
];
function ScaleIt({ role, sendMove, remoteMove }: GameComponentProps) {
  const [idx, setIdx] = useState<number | null>(null);
  const [mine, setMine] = useState<number | null>(null);
  const [theirs, setTheirs] = useState<number | null>(null);
  const reveal = mine !== null && theirs !== null;

  useEffect(() => {
    if (role === "host" && idx === null) {
      const i = Math.floor(Math.random() * SCALE.length);
      setIdx(i); sendMove({ prompt: i });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role, idx]);
  useEffect(() => {
    if (!remoteMove) return;
    const m = remoteMove.move;
    if (m?.restart) { setIdx(null); setMine(null); setTheirs(null); return; }
    if (typeof m?.prompt === "number") { setIdx(m.prompt); setMine(null); setTheirs(null); }
    if (typeof m?.rate === "number") setTheirs(m.rate);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remoteMove?.seq]);

  const pick = (n: number) => { if (mine !== null || idx === null) return; setMine(n); sendMove({ rate: n }); };
  const next = () => { sendMove({ restart: true }); setIdx(null); setMine(null); setTheirs(null); };
  const gap = reveal ? Math.abs((mine as number) - (theirs as number)) : null;

  return (
    <div className="g-wrap">
      <div className="g-status">
        {idx === null ? "Setting up…"
          : reveal ? (gap === 0 ? "Same wavelength! 🎯" : `You're ${gap} apart`)
          : mine !== null ? "Waiting for them…" : "How much do you agree?"}
      </div>
      {idx !== null && <div className="scale-stmt">“{SCALE[idx]}”</div>}
      {idx !== null && (
        <div className="scale-row">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              className={`scale-dot${mine === n ? " mine" : ""}${reveal && theirs === n ? " theirs" : ""}`}
              onClick={() => pick(n)}
              disabled={mine !== null}
            >
              {n}
            </button>
          ))}
        </div>
      )}
      {reveal && <div className="scale-legend"><span className="sl-mine">you</span><span className="sl-theirs">them</span></div>}
      {reveal && <button className="g-again" onClick={next}>Next</button>}
    </div>
  );
}

// ── Number Hunt (guess the stranger's secret) ───────────────────────────────
function NumberHunt({ sendMove, remoteMove }: GameComponentProps) {
  const [mySecret, setMySecret] = useState(() => Math.floor(Math.random() * 50) + 1);
  const [guess, setGuess] = useState(25);
  const [hint, setHint] = useState("");
  const [tries, setTries] = useState(0);
  const [over, setOver] = useState<null | "win" | "lose">(null);

  useEffect(() => {
    if (!remoteMove) return;
    const m = remoteMove.move;
    if (m?.restart) { setMySecret(Math.floor(Math.random() * 50) + 1); setHint(""); setTries(0); setOver(null); setGuess(25); return; }
    if (typeof m?.guess === "number") {
      if (m.guess === mySecret) { sendMove({ verdict: "correct" }); setOver("lose"); }
      else sendMove({ verdict: m.guess < mySecret ? "higher" : "lower" });
    }
    if (m?.verdict === "correct") setOver("win");
    else if (m?.verdict) setHint(m.verdict);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remoteMove?.seq]);

  const submit = () => { if (over) return; setTries((t) => t + 1); setHint("wait"); sendMove({ guess }); };
  const restart = () => { setMySecret(Math.floor(Math.random() * 50) + 1); setHint(""); setTries(0); setOver(null); setGuess(25); sendMove({ restart: true }); };

  return (
    <div className="g-wrap">
      <div className="g-status">
        {over === "win" ? `You found it in ${tries}! 🎉`
          : over === "lose" ? "They guessed yours first 😅"
          : hint === "higher" ? "Go higher! ⬆️"
          : hint === "lower" ? "Go lower! ⬇️"
          : "Guess their secret (1–50)"}
      </div>
      {!over ? (
        <>
          <div className="nh-value">{guess}</div>
          <input className="nh-range" type="range" min={1} max={50} value={guess} onChange={(e) => setGuess(Number(e.target.value))} />
          <button className="g-again" onClick={submit}>Guess</button>
          <div className="nh-tries">Your tries: {tries}</div>
        </>
      ) : (
        <button className="g-again" onClick={restart}>Play again</button>
      )}
    </div>
  );
}

// ── Pair Hunt (memory match) ─────────────────────────────────────────────────
function shuffle<T>(a: T[]): T[] {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
}
const MEMO = ["🍕", "🎮", "🎵", "⚽", "🌙", "🧠"];
function PairHunt({ role, sendMove, remoteMove }: GameComponentProps) {
  const [deck, setDeck] = useState<string[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [turnHost, setTurnHost] = useState(true);
  const [sc, setSc] = useState({ h: 0, g: 0 });
  const myTurn = deck.length > 0 && turnHost === (role === "host") && flipped.length < 2;
  const done = deck.length > 0 && matched.length === deck.length;

  useEffect(() => {
    if (role === "host" && deck.length === 0) {
      const d = shuffle([...MEMO, ...MEMO]);
      setDeck(d); sendMove({ deck: d });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role, deck.length]);

  useEffect(() => {
    if (!remoteMove) return;
    const m = remoteMove.move;
    if (Array.isArray(m?.deck)) { setDeck(m.deck); setMatched([]); setFlipped([]); setTurnHost(true); setSc({ h: 0, g: 0 }); return; }
    if (m?.restart) { if (role === "host") setDeck([]); return; }
    if (typeof m?.flip === "number") setFlipped((f) => (f.length < 2 && !f.includes(m.flip) ? [...f, m.flip] : f));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remoteMove?.seq]);

  useEffect(() => {
    if (flipped.length !== 2) return;
    const [a, b] = flipped;
    if (deck[a] && deck[a] === deck[b]) {
      const t = setTimeout(() => { setMatched((m) => [...m, a, b]); setSc((s) => (turnHost ? { ...s, h: s.h + 1 } : { ...s, g: s.g + 1 })); setFlipped([]); }, 650);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => { setFlipped([]); setTurnHost((x) => !x); }, 1000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flipped]);

  const flip = (i: number) => {
    if (!myTurn || flipped.includes(i) || matched.includes(i)) return;
    setFlipped((f) => [...f, i]);
    sendMove({ flip: i });
  };
  const restart = () => { sendMove({ restart: true }); if (role === "host") setDeck([]); };
  const myScore = role === "host" ? sc.h : sc.g;
  const oppScore = role === "host" ? sc.g : sc.h;

  return (
    <div className="g-wrap">
      <div className="g-status">
        {done ? (myScore > oppScore ? "You win! 🎉" : myScore < oppScore ? "You lose 😅" : "Draw 🤝")
          : myTurn ? "Your turn — flip two" : "Their turn…"}
      </div>
      <div className="memo-score">You {myScore} · {oppScore} Them</div>
      <div className="memo-grid">
        {deck.map((em, i) => {
          const up = flipped.includes(i) || matched.includes(i);
          return (
            <button key={i} className={`memo-card${up ? " up" : ""}${matched.includes(i) ? " done" : ""}`} onClick={() => flip(i)} disabled={!myTurn || up}>
              {up ? em : "?"}
            </button>
          );
        })}
      </div>
      {done && <button className="g-again" onClick={restart}>Play again</button>}
    </div>
  );
}

// ── Darts (time your throw) ──────────────────────────────────────────────────
function Darts({ sendMove, remoteMove }: GameComponentProps) {
  const ROUNDS = 3;
  const [mine, setMine] = useState<number[]>([]);
  const [opp, setOpp] = useState<number[]>([]);
  const [pos, setPos] = useState(50);
  const [throwing, setThrowing] = useState(false);
  const dir = useRef(1);
  const raf = useRef<number | undefined>(undefined);
  const canThrow = mine.length < ROUNDS && !throwing;
  const done = mine.length >= ROUNDS && opp.length >= ROUNDS;

  useEffect(() => {
    if (!throwing) return;
    const tick = () => {
      setPos((p) => { let n = p + dir.current * 2; if (n >= 100) { n = 100; dir.current = -1; } else if (n <= 0) { n = 0; dir.current = 1; } return n; });
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => { if (raf.current) cancelAnimationFrame(raf.current); };
  }, [throwing]);

  useEffect(() => {
    if (!remoteMove) return;
    const m = remoteMove.move;
    if (m?.restart) { setMine([]); setOpp([]); setPos(50); setThrowing(false); return; }
    if (typeof m?.score === "number") setOpp((s) => [...s, m.score]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remoteMove?.seq]);

  const start = () => { if (!canThrow) return; dir.current = 1; setPos(0); setThrowing(true); };
  const stop = () => {
    if (!throwing) return;
    setThrowing(false);
    const score = Math.max(0, Math.round(100 - Math.abs(50 - pos) * 2));
    setMine((s) => [...s, score]); sendMove({ score });
  };
  const restart = () => { setMine([]); setOpp([]); setPos(50); setThrowing(false); sendMove({ restart: true }); };
  const myTot = mine.reduce((a, b) => a + b, 0), oppTot = opp.reduce((a, b) => a + b, 0);

  return (
    <div className="g-wrap">
      <div className="g-status">
        {done ? (myTot > oppTot ? "Bullseye! You win 🎯" : myTot < oppTot ? "You lose 😅" : "Dead heat 🤝")
          : throwing ? "Tap Stop over the center!" : canThrow ? `Throw ${mine.length + 1} of ${ROUNDS}` : "Waiting for them…"}
      </div>
      <div className="darts-score">You {myTot} · {oppTot} Them</div>
      <div className="darts-bar">
        <span className="darts-bull" />
        <span className="darts-marker" style={{ left: `${pos}%` }} />
      </div>
      {!done ? (
        throwing ? <button className="g-again" onClick={stop}>Stop</button>
          : canThrow ? <button className="g-again" onClick={start}>Throw</button>
          : <div className="nh-tries">Round {mine.length} / {ROUNDS} thrown</div>
      ) : (
        <button className="g-again" onClick={restart}>Play again</button>
      )}
    </div>
  );
}

// ── Hidden Fleet (Battleship) ────────────────────────────────────────────────
const BS_N = 7;
const FLEET = [3, 2, 2];
const FLEET_CELLS = FLEET.reduce((a, b) => a + b, 0);
function randomBoard(): number[] {
  const board = new Array(BS_N * BS_N).fill(0);
  FLEET.forEach((size, si) => {
    for (let tries = 0; tries < 500; tries++) {
      const horiz = Math.random() < 0.5;
      const r = Math.floor(Math.random() * BS_N);
      const c = Math.floor(Math.random() * BS_N);
      const cells: number[] = [];
      let ok = true;
      for (let k = 0; k < size; k++) {
        const rr = horiz ? r : r + k;
        const cc = horiz ? c + k : c;
        if (rr >= BS_N || cc >= BS_N) { ok = false; break; }
        cells.push(rr * BS_N + cc);
      }
      if (ok && cells.every((i) => board[i] === 0)) { cells.forEach((i) => (board[i] = si + 1)); break; }
    }
  });
  return board;
}

function HiddenFleet({ role, sendMove, remoteMove }: GameComponentProps) {
  const [myBoard, setMyBoard] = useState<number[]>(() => randomBoard());
  const [myReady, setMyReady] = useState(false);
  const [oppReady, setOppReady] = useState(false);
  const [phase, setPhase] = useState<"place" | "battle" | "over">("place");
  const [turnHost, setTurnHost] = useState(true);
  const [myShots, setMyShots] = useState<Record<number, "hit" | "miss">>({});
  const [shotsAtMe, setShotsAtMe] = useState<Record<number, "hit" | "miss">>({});
  const [outcome, setOutcome] = useState<"" | "win" | "lose">("");
  const myTurn = phase === "battle" && !outcome && turnHost === (role === "host");

  const reset = () => { setMyBoard(randomBoard()); setMyReady(false); setOppReady(false); setPhase("place"); setTurnHost(true); setMyShots({}); setShotsAtMe({}); setOutcome(""); };

  useEffect(() => { if (myReady && oppReady && phase === "place") setPhase("battle"); }, [myReady, oppReady, phase]);

  useEffect(() => {
    if (!remoteMove) return;
    const m = remoteMove.move;
    if (m?.restart) { reset(); return; }
    if (m?.ready) setOppReady(true);
    if (typeof m?.shot === "number") {
      const idx = m.shot;
      const hit = myBoard[idx] > 0;
      const next = { ...shotsAtMe, [idx]: (hit ? "hit" : "miss") as "hit" | "miss" };
      setShotsAtMe(next);
      const allSunk = Object.values(next).filter((v) => v === "hit").length >= FLEET_CELLS;
      sendMove({ result: idx, hit, allSunk });
      if (allSunk) { setOutcome("lose"); setPhase("over"); }
      setTurnHost((x) => !x);
    }
    if (typeof m?.result === "number") {
      setMyShots((s) => ({ ...s, [m.result]: m.hit ? "hit" : "miss" }));
      if (m.allSunk) { setOutcome("win"); setPhase("over"); }
      setTurnHost((x) => !x);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remoteMove?.seq]);

  const shoot = (idx: number) => { if (!myTurn || myShots[idx]) return; sendMove({ shot: idx }); };
  const ready = () => { setMyReady(true); sendMove({ ready: true }); };
  const restart = () => { reset(); sendMove({ restart: true }); };
  const myFleetHit = Object.values(shotsAtMe).filter((v) => v === "hit").length;
  const theirFleetHit = Object.values(myShots).filter((v) => v === "hit").length;

  return (
    <div className="g-wrap">
      <div className="g-status">
        {outcome === "win" ? "You sank their fleet! 🎉"
          : outcome === "lose" ? "Your fleet was sunk 😓"
          : phase === "place" ? (myReady ? "Waiting for them…" : "Position your fleet")
          : myTurn ? "Your turn — fire!" : "Their turn…"}
      </div>

      {phase === "place" ? (
        <>
          <div className="bs-board">
            {myBoard.map((v, i) => <span key={i} className={`bs-cell${v > 0 ? " ship" : ""}`} />)}
          </div>
          <div className="bs-actions">
            {!myReady && <button className="nim-btn" onClick={() => setMyBoard(randomBoard())}>Shuffle</button>}
            {!myReady && <button className="g-again" onClick={ready}>Ready</button>}
          </div>
        </>
      ) : (
        <>
          <div className="bs-fleets">Them {theirFleetHit}/{FLEET_CELLS} · You {myFleetHit}/{FLEET_CELLS}</div>
          <div className="bs-board">
            {Array.from({ length: BS_N * BS_N }).map((_, i) => {
              const s = myShots[i];
              return (
                <button
                  key={i}
                  className={`bs-cell shootable${s ? ` ${s}` : ""}`}
                  onClick={() => shoot(i)}
                  disabled={!myTurn || !!s}
                />
              );
            })}
          </div>
          {outcome && <button className="g-again" onClick={restart}>Play again</button>}
        </>
      )}
    </div>
  );
}

// ── Registry ─────────────────────────────────────────────────────────────────
type GameDef = { id: string; name: string; emoji: string; desc: string; Comp: React.FC<GameComponentProps> };
const GAMES: GameDef[] = [
  { id: "ttt", name: "Tic-Tac-Toe", emoji: "⭕", desc: "Three in a row wins.", Comp: TicTacToe },
  { id: "c4", name: "Connect Four", emoji: "🔴", desc: "Line up four to win.", Comp: ConnectFour },
  { id: "rps", name: "Rock Paper Scissors", emoji: "✊", desc: "Best of five rounds.", Comp: RockPaperScissors },
  { id: "nim", name: "Last Pebble", emoji: "⚫", desc: "Don't take the last one.", Comp: LastPebble },
  { id: "nh", name: "Number Hunt", emoji: "🔢", desc: "Guess the secret number.", Comp: NumberHunt },
  { id: "memory", name: "Pair Hunt", emoji: "🃏", desc: "Find matching pairs.", Comp: PairHunt },
  { id: "darts", name: "Darts", emoji: "🎯", desc: "Time your throw.", Comp: Darts },
  { id: "hf", name: "Hidden Fleet", emoji: "🚢", desc: "Sink their fleet.", Comp: HiddenFleet },
  { id: "wyr", name: "Fork in the Road", emoji: "🔀", desc: "Would you rather…", Comp: ForkInTheRoad },
  { id: "scale", name: "Scale It", emoji: "🎚️", desc: "Rate it, compare views.", Comp: ScaleIt },
];
const gameById = (id: string | null) => GAMES.find((g) => g.id === id) || null;

// ── Controller: picker + invite flow + active board ──────────────────────────
type Phase = "idle" | "inviting" | "playing";

export default function ChatGames({
  socketRef,
  partnerId,
  partnerName,
  pickerOpen,
  onPickerClose,
}: {
  socketRef: React.MutableRefObject<Socket | null>;
  partnerId: string;
  partnerName: string;
  pickerOpen: boolean;
  onPickerClose: () => void;
}) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [gameId, setGameId] = useState<string | null>(null);
  const [role, setRole] = useState<"host" | "guest">("host");
  const [invite, setInvite] = useState<string | null>(null); // incoming invite game id
  const [remoteMove, setRemoteMove] = useState<Remote>(null);
  const [notice, setNotice] = useState<string>("");
  const seqRef = useRef(0);

  const send = (payload: any) => socketRef.current?.emit("game_event", payload);
  const reset = () => { setPhase("idle"); setGameId(null); setInvite(null); setRemoteMove(null); };

  // Relay listener, re-armed per pairing. A new/lost partner ends any game.
  useEffect(() => {
    reset();
    const socket = socketRef.current;
    if (!socket || !partnerId) return;
    const handler = (p: any = {}) => {
      switch (p.type) {
        case "invite":
          setInvite(p.game);
          break;
        case "accept":
          setPhase((cur) => (cur === "inviting" ? "playing" : cur));
          break;
        case "decline":
          setNotice("They declined the game.");
          setTimeout(() => setNotice(""), 2500);
          reset();
          break;
        case "move":
          seqRef.current += 1;
          setRemoteMove({ move: p.move, seq: seqRef.current });
          break;
        case "end":
          setNotice("Game ended.");
          setTimeout(() => setNotice(""), 2000);
          reset();
          break;
        default:
          break;
      }
    };
    socket.on("game_event", handler);
    return () => { socket.off("game_event", handler); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [partnerId]);

  // Count a distinct game toward the "Five games" Passport achievement.
  useEffect(() => {
    if (phase === "playing" && gameId) recordGamePlayed(gameId);
  }, [phase, gameId]);

  const startInvite = (id: string) => {
    onPickerClose();
    setGameId(id);
    setRole("host");
    setRemoteMove(null);
    setPhase("inviting");
    send({ type: "invite", game: id });
  };
  const acceptInvite = () => {
    if (!invite) return;
    setGameId(invite);
    setRole("guest");
    setRemoteMove(null);
    setInvite(null);
    setPhase("playing");
    send({ type: "accept", game: invite });
  };
  const declineInvite = () => { send({ type: "decline" }); setInvite(null); };
  const quitGame = () => { send({ type: "end" }); reset(); };

  const active = gameById(gameId);

  return (
    <>
      {/* Picker */}
      {pickerOpen && (
        <div className="plus-overlay" onClick={onPickerClose}>
          <div className="games-sheet" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Games">
            <div className="region-sheet-head">
              <h3>🎮 Games</h3>
              <button className="plus-close" onClick={onPickerClose} aria-label="Close">×</button>
            </div>
            <p className="region-sheet-sub">Pick a game — {partnerName || "your partner"} gets an invite.</p>
            <div className="games-grid">
              {GAMES.map((g) => (
                <button key={g.id} className="game-card" onClick={() => startInvite(g.id)}>
                  <span className="game-card-ico"><GameIcon id={g.id} /></span>
                  <span className="game-card-txt"><b>{g.name}</b><span>{g.desc}</span></span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Incoming invite banner */}
      {invite && phase === "idle" && (
        <div className="game-invite">
          <span className="game-invite-txt">
            {partnerName || "Stranger"} wants to play <b>{gameById(invite)?.name}</b>
          </span>
          <div className="game-invite-actions">
            <button className="gi-decline" onClick={declineInvite}>Decline</button>
            <button className="gi-accept" onClick={acceptInvite}>Play</button>
          </div>
        </div>
      )}

      {/* Waiting for accept — non-blocking dock so you can keep chatting */}
      {phase === "inviting" && (
        <div className="game-dock">
          <div className="game-board-modal" role="dialog">
            <div className="region-sheet-head">
              <h3><span className="g-head-ico">{active && <GameIcon id={active.id} />}</span> {active?.name}</h3>
              <button className="plus-close" onClick={quitGame} aria-label="Cancel">×</button>
            </div>
            <div className="game-waiting">
              <div className="gw-spinner" />
              Waiting for {partnerName || "them"} to accept…
            </div>
          </div>
        </div>
      )}

      {/* Active board — floats over the chat; messages + composer stay usable */}
      {phase === "playing" && active && (
        <div className="game-dock">
          <div className="game-board-modal" role="dialog" aria-label={active.name}>
            <div className="region-sheet-head">
              <h3><span className="g-head-ico"><GameIcon id={active.id} /></span> {active.name}</h3>
              <button className="plus-close" onClick={quitGame} aria-label="End game">×</button>
            </div>
            <active.Comp role={role} sendMove={(move) => send({ type: "move", move })} remoteMove={remoteMove} />
          </div>
        </div>
      )}

      {notice && <div className="banner">{notice}</div>}
    </>
  );
}
