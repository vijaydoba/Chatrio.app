import React from "react";

// A small, consistent inline-SVG icon set (24×24, stroke-based) so the UI chrome
// reads as a crafted product instead of OS emoji. Icons inherit `currentColor`.

type P = React.SVGProps<SVGSVGElement>;
const S = (props: P) => (
  <svg
    viewBox="0 0 24 24"
    width="1em"
    height="1em"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    {...props}
  />
);

export const IconGamepad = (p: P) => (
  <S {...p}>
    <rect x="2.5" y="7" width="19" height="10" rx="4" />
    <path d="M7 11v2M6 12h2" />
    <circle cx="15.5" cy="11" r="0.6" fill="currentColor" stroke="none" />
    <circle cx="17.5" cy="13" r="0.6" fill="currentColor" stroke="none" />
  </S>
);

export const IconStar = (p: P) => (
  <svg viewBox="0 0 24 24" width="1em" height="1em" fill="#f59e0b" aria-hidden="true" {...p}>
    <path d="M12 2.6l2.9 5.9 6.5.95-4.7 4.58 1.1 6.47L12 17.95 6.2 20.5l1.1-6.47-4.7-4.58 6.5-.95z" />
  </svg>
);

export const IconGlobe = (p: P) => (
  <S {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M3.5 12h17" />
    <path d="M12 3.5c2.7 2.4 2.7 14.6 0 17M12 3.5c-2.7 2.4-2.7 14.6 0 17" />
  </S>
);

export const IconSliders = (p: P) => (
  <S {...p}>
    <path d="M4 7h8M16 7h4M4 12h4M12 12h8M4 17h12M20 17h0" />
    <circle cx="14" cy="7" r="2" />
    <circle cx="10" cy="12" r="2" />
    <circle cx="18" cy="17" r="2" />
  </S>
);

// ── per-game icons ───────────────────────────────────────────────────────────
const TicTacToe = (p: P) => (<S {...p}><path d="M9 3.5v17M15 3.5v17M3.5 9h17M3.5 15h17" /></S>);
const ConnectFour = (p: P) => (
  <S {...p}>
    <rect x="4" y="4" width="16" height="16" rx="2.5" />
    {[8.5, 12, 15.5].map((cx) => [9, 14].map((cy) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="1.2" />))}
  </S>
);
const Rps = (p: P) => (
  <S {...p}>
    <circle cx="7" cy="8" r="3" />
    <rect x="13.5" y="5" width="6" height="6" rx="1.2" />
    <path d="M8 14l4 6 4-6z" />
  </S>
);
const Pebbles = (p: P) => (<S {...p}><circle cx="5.5" cy="12" r="2.2" /><circle cx="12" cy="12" r="2.2" /><circle cx="18.5" cy="12" r="2.2" /></S>);
const Magnifier = (p: P) => (<S {...p}><circle cx="10.5" cy="10.5" r="6" /><path d="M20 20l-5.2-5.2" /><path d="M10.5 8v2.5h2" /></S>);
const Cards = (p: P) => (
  <S {...p}>
    <rect x="3.5" y="7" width="9" height="12.5" rx="1.5" />
    <rect x="11" y="4.5" width="9" height="12.5" rx="1.5" transform="rotate(9 15.5 10.7)" />
  </S>
);
const Target = (p: P) => (<S {...p}><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="4" /><circle cx="12" cy="12" r="0.9" fill="currentColor" stroke="none" /></S>);
const Fork = (p: P) => (<S {...p}><path d="M12 21v-9M12 12L6.5 4.5M12 12l5.5-7.5" /><circle cx="6.5" cy="4.5" r="1.3" /><circle cx="17.5" cy="4.5" r="1.3" /></S>);
const Slider = (p: P) => (
  <S {...p}>
    <path d="M4 8.5h16M4 15.5h16" />
    <circle cx="9" cy="8.5" r="2.4" />
    <circle cx="15" cy="15.5" r="2.4" />
  </S>
);
const Ship = (p: P) => (
  <S {...p}>
    <path d="M3 14l1.6 4.2a1 1 0 0 0 .95.8h12.9a1 1 0 0 0 .95-.8L21 14z" />
    <path d="M6.5 14V8.5h5l4.2 5.5" />
    <path d="M9 8.5V4.5" />
  </S>
);

const GAME_ICONS: Record<string, (p: P) => React.ReactElement> = {
  ttt: TicTacToe, c4: ConnectFour, rps: Rps, nim: Pebbles,
  nh: Magnifier, memory: Cards, darts: Target, wyr: Fork, scale: Slider, hf: Ship,
};

export function GameIcon({ id, className }: { id: string; className?: string }) {
  const Ico = GAME_ICONS[id] || Target;
  return <Ico className={className} />;
}
