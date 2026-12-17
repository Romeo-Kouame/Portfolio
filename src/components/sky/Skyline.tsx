import type { CSSProperties } from 'react';
import { random } from '@/lib/flight/formations';
import styles from './Skyline.module.css';

// The Plateau seen from the lagoon, left to right: Cathédrale Saint-Paul, the
// Cité administrative, La Pyramide, the Tour F, and the cable bridge.
const GROUND = 320;

interface Slab {
  x: number;
  w: number;
  h: number;
  /** Corner radius of the roof. */
  r?: number;
}

const SLABS: Slab[] = [
  { x: 118, w: 46, h: 74 },
  { x: 430, w: 42, h: 188, r: 10 },
  { x: 484, w: 42, h: 206, r: 10 },
  { x: 538, w: 42, h: 176, r: 10 },
  { x: 586, w: 36, h: 92 },
  { x: 826, w: 52, h: 132 },
  { x: 980, w: 48, h: 158, r: 4 },
  { x: 1036, w: 40, h: 118 },
  { x: 1084, w: 58, h: 176, r: 6 },
  { x: 1154, w: 34, h: 84 },
  { x: 1200, w: 38, h: 148, r: 18 },
  { x: 1244, w: 70, h: 62 },
];

const slabPath = ({ x, w, h, r = 0 }: Slab) => `M${x} ${GROUND}V${GROUND - h + r}q0-${r} ${r}-${r}h${w - 2 * r}q${r} 0 ${r} ${r}V${GROUND}Z`;

// La Pyramide: receding floors around a core that rises above them.
const pyramid = Array.from({ length: 9 }, (_, i) => {
  const half = 94 - i * 9;
  return `M${716 - half} ${GROUND - i * 16}h${half * 2}v-13h-${half * 2}Z`;
}).join('');

const palm = (x: number, h: number) => {
  const top = GROUND - h;
  return [
    `M${x - 2} ${GROUND}Q${x + 5} ${GROUND - h / 2} ${x} ${top}h3Q${x + 9} ${GROUND - h / 2} ${x + 4} ${GROUND}Z`,
    `M${x} ${top}q-20-12-30 8 14-9 30-5q-16 2-20 18 10-13 21-15q4 4 2 20 8-12 2-20q14 3 20 17 0-17-18-20q15-5 29 4-12-19-30-7Z`,
  ].join('');
};

const cables = Array.from({ length: 9 }, (_, i) => {
  const reach = 22 + i * 15;
  const y = 134 + i * 9;
  return `M1456 ${y}L${1456 - reach} 284M1456 ${y}L${1456 + reach} 284`;
}).join('');

/** The silhouette as one path, 1600 × 320. Also drawn on the share images. */
export const LANDMARKS = [
  ...SLABS.map(slabPath),
  pyramid,
  `M703 ${GROUND}V150h26V${GROUND}Z`,
  // Cathédrale Saint-Paul: the leaning cross and the roof stretched from it
  `M232 ${GROUND}L262 96h12l16 ${GROUND - 96}ZM236 158h66v10h-68ZM268 112Q316 232 404 282V${GROUND}H268Z`,
  // Tour F and its faceted crown
  `M900 ${GROUND}V96l9-34 22-34 22 34 9 34V${GROUND}ZM930 30V4h2v26Z`,
  // The bridge: deck and pylon
  `M1290 284H1600v7H1290ZM1440 ${GROUND}l14-200h4l14 200h-9l-7-120-7 120Z`,
  palm(44, 76),
  palm(82, 58),
  palm(1340, 52),
  palm(1566, 70),
].join('');

const WINDOW_GROUPS = 7;

// Lit windows, sorted into a few groups that come on one after another.
const windows = (() => {
  const rnd = random(21);
  const groups = Array.from({ length: WINDOW_GROUPS }, () => '');
  const light = (x: number, y: number) => {
    groups[Math.floor(rnd() * WINDOW_GROUPS)] += `M${x} ${y}h4v5h-4Z`;
  };
  const grid = (x: number, w: number, top: number, odds: number) => {
    for (let y = top; y < GROUND - 8; y += 11) {
      for (let wx = x + 6; wx < x + w - 6; wx += 8) if (rnd() < odds) light(wx, y);
    }
  };
  SLABS.forEach((slab) => grid(slab.x, slab.w, GROUND - slab.h + 12, 0.34));
  grid(900, 62, 104, 0.42);
  for (let i = 1; i < 8; i += 1) {
    const half = 88 - i * 9;
    for (let x = 716 - half; x < 716 + half; x += 9) if (rnd() < 0.3) light(x, GROUND - i * 16 - 9);
  }
  return groups;
})();

const far = (() => {
  const rnd = random(5);
  let d = `M0 ${GROUND}`;
  for (let x = 0; x < 1600;) {
    const w = 18 + rnd() * 46;
    const h = 40 + rnd() * rnd() * 150;
    d += `V${Math.round(GROUND - h)}H${Math.round(x + w)}`;
    x += w;
  }
  return `${d}V${GROUND}Z`;
})();

/** Decorative silhouette; its colour is the `--mass` of the parent. */
export function Skyline({ className }: { className?: string }) {
  return (
    <svg
      className={[styles.skyline, className].filter(Boolean).join(' ')}
      viewBox="0 0 1600 320"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      focusable="false"
    >
      <path className={styles.far} d={far} />
      <path className={styles.near} d={LANDMARKS} />
      <path className={styles.cables} d={cables} />
      <g className={styles.windows}>
        {windows.map((d, i) => (
          <path key={i} d={d} style={{ '--i': i } as CSSProperties} />
        ))}
      </g>
    </svg>
  );
}
