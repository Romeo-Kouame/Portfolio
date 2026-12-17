/**
 * The geometry of the build-instruction drawings, shared by the page (React)
 * and the share image (an SVG string). Positions are in studs: x to the
 * right-front, y to the left-front, z up, in brick heights.
 */

export type BrickColor = 'red' | 'blue' | 'yellow' | 'white' | 'plate';

export interface BrickSpec {
  x: number;
  y: number;
  z: number;
  w: number;
  d: number;
  /** Height in bricks; a plate is a third. */
  h?: number;
  color: BrickColor;
  /** Already built (ghosted), placed, the new piece of this step, or a gap where a piece should be. */
  state?: 'ghost' | 'placed' | 'new' | 'missing';
}

const COS = Math.cos(Math.PI / 6);
const SIN = 0.5;
// A brick is a little taller than a stud is wide.
export const HEIGHT = 1.05;
const STUD_R = 0.3;
const STUD_H = 0.2;

type Point = [number, number];

function project(x: number, y: number, z: number, u: number): Point {
  return [(x - y) * COS * u, (x + y) * SIN * u - z * HEIGHT * u];
}

// Path numbers are written to a tenth, without the zeros a reader would skip:
// a tenth of a unit is under a pixel at every size these drawings ship at,
// and every byte here is sent twice (the markup and React's payload).
const tenths = (v: number) => Math.round(v * 10);
function num(k: number): string {
  const sign = k < 0 ? '-' : '';
  const a = Math.abs(k);
  const whole = Math.floor(a / 10);
  const tenth = a % 10;
  return sign + (whole ? String(whole) : tenth ? '' : '0') + (tenth ? `.${tenth}` : '');
}
/** Numbers for a path, the space dropped where a minus sign already separates them. */
const nums = (...values: number[]) =>
  values
    .map((v) => num(tenths(v)))
    .join(' ')
    .replace(/ -/g, '-');

const path = (points: Point[]) => `M${points.map(([px, py]) => nums(px, py)).join('L')}Z`;

/** Back to front, bottom to top: the order a painter draws them in. */
export function sortBricks(bricks: BrickSpec[]): BrickSpec[] {
  return bricks
    .map((b, index) => ({ b, index }))
    .sort((a, c) => a.b.z - c.b.z || a.b.x + a.b.y - (c.b.x + c.b.y) || a.index - c.index)
    .map(({ b }) => b);
}

export function viewBox(bricks: BrickSpec[], u: number, lift: number): string {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const b of bricks) {
    const h = b.h ?? 1;
    const top = b.z + h + (b.state === 'new' ? lift : 0) + STUD_H;
    for (const [cx, cy, cz] of [
      [b.x, b.y, b.z],
      [b.x + b.w, b.y, b.z],
      [b.x, b.y + b.d, b.z],
      [b.x + b.w, b.y + b.d, b.z],
      [b.x, b.y, top],
      [b.x + b.w, b.y, top],
      [b.x, b.y + b.d, top],
      [b.x + b.w, b.y + b.d, top],
    ]) {
      const [px, py] = project(cx, cy, cz, u);
      minX = Math.min(minX, px);
      maxX = Math.max(maxX, px);
      minY = Math.min(minY, py);
      maxY = Math.max(maxY, py);
    }
  }
  const pad = u * 0.35;
  return `${(minX - pad).toFixed(1)} ${(minY - pad).toFixed(1)} ${(maxX - minX + pad * 2).toFixed(1)} ${(maxY - minY + pad * 2).toFixed(1)}`;
}

export interface BrickShape {
  left: string;
  right: string;
  top: string;
  /** Every stud's side in one path, then every stud's top: studs never overlap, so two paths draw them all. */
  studSides: string;
  studTops: string;
}

export function brickShape(b: BrickSpec, u: number): BrickShape {
  const h = b.h ?? 1;
  const z1 = b.z + h;
  const p = (x: number, y: number, z: number) => project(x, y, z, u);
  const top = [p(b.x, b.y, z1), p(b.x + b.w, b.y, z1), p(b.x + b.w, b.y + b.d, z1), p(b.x, b.y + b.d, z1)];
  const right = [p(b.x + b.w, b.y, b.z), p(b.x + b.w, b.y + b.d, b.z), p(b.x + b.w, b.y + b.d, z1), p(b.x + b.w, b.y, z1)];
  const left = [p(b.x, b.y + b.d, b.z), p(b.x + b.w, b.y + b.d, b.z), p(b.x + b.w, b.y + b.d, z1), p(b.x, b.y + b.d, z1)];

  // Every stud is the same shape: the first starts at its own corner, each next
  // one moves from the last start (rounded starts, so no drift), the rest is relative.
  const rx = tenths(Math.SQRT2 * STUD_R * COS * u);
  const ry = tenths(Math.SQRT2 * STUD_R * SIN * u);
  const sh = tenths(STUD_H * HEIGHT * u);
  const r = `${num(rx)} ${num(ry)}`;
  const side = `v${num(sh)}a${r} 0 0 0 ${num(rx * 2)} 0v${num(-sh)}z`;
  const cap = `a${r} 0 1 0 ${num(rx * 2)} 0a${r} 0 1 0 ${num(-rx * 2)} 0z`;
  let studSides = '';
  let studTops = '';
  let last: [number, number] | null = null;
  for (let i = 0; i < b.w; i += 1) {
    for (let j = 0; j < b.d; j += 1) {
      const [cx, cy] = p(b.x + i + 0.5, b.y + j + 0.5, z1);
      const start: [number, number] = [tenths(cx) - rx, tenths(cy) - sh];
      const move = last ? `m${num(start[0] - last[0])} ${num(start[1] - last[1])}` : `M${num(start[0])} ${num(start[1])}`;
      const at = move.replace(/ -/g, '-');
      studSides += at + side;
      studTops += at + cap;
      last = start;
    }
  }
  return { left: path(left), right: path(right), top: path(top), studSides, studTops };
}

/** The footprint of a piece on the layer below it. */
export function seatPath(b: BrickSpec, u: number): string {
  const p = (x: number, y: number) => project(x, y, b.z, u);
  return path([p(b.x, b.y), p(b.x + b.w, b.y), p(b.x + b.w, b.y + b.d), p(b.x, b.y + b.d)]);
}

/** The arrow from a hovering piece down to its seat, or nothing when the gap is too short. */
export function arrowPaths(b: BrickSpec, u: number, lift: number): { line: string; head: string } | null {
  const [x, from] = project(b.x + b.w / 2, b.y + b.d / 2, b.z + lift - 0.15, u);
  const [, to] = project(b.x + b.w / 2, b.y + b.d / 2, b.z + (b.h ?? 1) + STUD_H + 0.2, u);
  if (from >= to - u * 0.6) return null;
  const head = u * 0.32;
  return {
    line: `M${nums(x, from)}V${nums(to - head)}`,
    head: `M${nums(x - head, to - head * 1.4)}L${nums(x, to)}L${nums(x + head, to - head * 1.4)}Z`,
  };
}

/** Literal colours, for drawings rendered outside the page (the share image). */
export const HEX: Record<BrickColor, [top: string, left: string, right: string]> = {
  red: ['#f25c51', '#e53935', '#b3221d'],
  blue: ['#3f97e2', '#147bd1', '#0c5a9e'],
  yellow: ['#ffdc45', '#ffcd00', '#cf9f00'],
  white: ['#ffffff', '#eef2f5', '#d3dbe2'],
  plate: ['#e8e8e8', '#d9d9d9', '#b0b0b0'],
};

/** A whole drawing as a standalone SVG document, the new piece hovering over its seat. */
export function modelSvg(bricks: BrickSpec[], { unit = 20, lift = 2.2, width }: { unit?: number; lift?: number; width?: number } = {}): string {
  const ink = 'stroke="#111" stroke-width="2" stroke-linejoin="round"';
  const draw = (b: BrickSpec) => {
    const [top, left, right] = HEX[b.color];
    const s = brickShape(b, unit);
    return (
      `<path d="${s.left}" fill="${left}" ${ink}/><path d="${s.right}" fill="${right}" ${ink}/><path d="${s.top}" fill="${top}" ${ink}/>` +
      `<path d="${s.studSides}" fill="${left}" ${ink}/><path d="${s.studTops}" fill="${top}" ${ink}/>`
    );
  };
  const ordered = sortBricks(bricks);
  const settled = ordered.filter((b) => b.state !== 'new');
  const fresh = ordered.filter((b) => b.state === 'new');
  const body =
    settled
      .map((b) =>
        b.state === 'missing'
          ? `<path d="${seatPath(b, unit)}" fill="rgba(229,57,53,.14)" stroke="#d32f2f" stroke-width="2.5" stroke-dasharray="6 4"/>`
          : draw(b),
      )
      .join('') +
    fresh
      .map((b) => {
        const arrow = arrowPaths(b, unit, lift);
        return (
          `<path d="${seatPath(b, unit)}" fill="rgba(20,123,209,.12)" stroke="#147bd1" stroke-width="2" stroke-dasharray="5 4"/>` +
          (arrow
            ? `<path d="${arrow.line}" stroke="#147bd1" stroke-width="3" stroke-dasharray="6 5" fill="none"/><path d="${arrow.head}" fill="#147bd1"/>`
            : '') +
          draw({ ...b, z: b.z + lift })
        );
      })
      .join('');
  const size = width ? ` width="${width}"` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox(bricks, unit, lift)}"${size}>${body}</svg>`;
}

const COLORS: BrickColor[] = ['blue', 'yellow', 'white', 'red'];

/** A small model that always looks the same for the same name: the cover of a set without a screenshot. */
export function modelFor(key: string): BrickSpec[] {
  let hash = 2166136261;
  for (const char of key.toLowerCase()) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619) >>> 0;
  const next = () => {
    hash = Math.imul(hash ^ (hash >>> 15), 2246822507) >>> 0;
    hash = Math.imul(hash ^ (hash >>> 13), 3266489909) >>> 0;
    return (hash ^= hash >>> 16) >>> 0;
  };
  const color = () => COLORS[next() % COLORS.length];
  const bricks: BrickSpec[] = [{ x: 0, y: 0, z: 0, w: 6, d: 6, h: 1 / 3, color: 'plate' }];
  const wide = next() % 2 === 0;
  bricks.push({ x: 1, y: 1, z: 1 / 3, w: wide ? 4 : 2, d: wide ? 2 : 4, color: color() });
  bricks.push({ x: wide ? 1 : 3, y: wide ? 3 : 1, z: 1 / 3, w: 2, d: 2, color: color() });
  bricks.push({ x: wide ? 2 : 1, y: wide ? 1 : 2, z: 4 / 3, w: 2, d: 2, color: color(), state: 'new' });
  return bricks;
}

/**
 * A set's model in three steps, for a case study: the plate, then the walls
 * on it, then the finished model with its last piece coming down.
 */
export function stagesFor(key: string): BrickSpec[][] {
  const [plate, first, second, top] = modelFor(key);
  return [
    [{ ...plate, state: 'new' }],
    [
      { ...plate, state: 'ghost' },
      { ...first, state: 'new' },
      { ...second, state: 'new' },
    ],
    [plate, first, second, top],
  ];
}
