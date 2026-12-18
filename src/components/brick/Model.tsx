'use client';

import type { CSSProperties } from 'react';
import { arrowPaths, brickShape, HEIGHT, seatPath, sortBricks, viewBox, type BrickColor, type BrickSpec } from './geometry';
import styles from './Model.module.css';

/**
 * Bricks drawn the way a build-instruction book draws them: isometric, three
 * shaded faces, studs on top, an ink keyline around every face.
 */

export type { BrickColor, BrickSpec };

interface Props {
  bricks: BrickSpec[];
  /** Pixels per stud in the drawing's own units. */
  unit?: number;
  /** How far above its seat the new piece hovers, in brick heights. */
  lift?: number;
  className?: string;
  /** Accessible description; without one the drawing is decorative. */
  label?: string;
  style?: CSSProperties;
  /** When the new piece comes down: on arrival, or as the drawing scrolls into view. */
  play?: 'load' | 'scroll';
}

const SHADES: Record<BrickColor, [top: string, left: string, right: string]> = {
  red: ['var(--brick-top)', 'var(--brick)', 'var(--brick-side)'],
  blue: ['var(--blue-top)', 'var(--blue)', 'var(--blue-side)'],
  yellow: ['var(--yellow-top)', 'var(--yellow)', 'var(--yellow-side)'],
  white: ['var(--white-top)', 'var(--white)', 'var(--white-side)'],
  plate: ['var(--plate-top)', 'var(--plate)', 'var(--plate-side)'],
};

/*
 * The drawing is written as markup, not as React elements: hundreds of faces
 * and studs would otherwise be hydrated one by one for a picture that never
 * changes. Every value comes from the geometry, never from content.
 *
 * It is a client component on purpose. The server still sends the finished
 * drawing in the HTML, but React's payload then carries only the few bricks it
 * is made of, not a second copy of the markup: the browser redraws the same
 * string from them in a fraction of a millisecond instead of decoding ~100 KB.
 */
function brick(b: BrickSpec, u: number): string {
  const [top, left, right] = SHADES[b.color];
  const shape = brickShape(b, u);
  return (
    `<g class="${styles.brick}" data-state="${b.state || 'placed'}">` +
    `<path d="${shape.left}" fill="${left}"/><path d="${shape.right}" fill="${right}"/><path d="${shape.top}" fill="${top}"/>` +
    `<path d="${shape.studSides}" fill="${left}"/><path d="${shape.studTops}" fill="${top}"/></g>`
  );
}

function drawing(bricks: BrickSpec[], u: number, lift: number): string {
  const ordered = sortBricks(bricks);
  const ghosts = ordered.filter((b) => b.state === 'ghost');
  const settled = ordered.filter((b) => b.state !== 'new' && b.state !== 'ghost');
  const fresh = ordered.filter((b) => b.state === 'new');
  // What earlier steps built, in plate grey and stepped back as one layer: the new piece is the only colour.
  const back = ghosts.length > 0 ? `<g class="${styles.ghosts}">${ghosts.map((b) => brick({ ...b, color: 'plate' }, u)).join('')}</g>` : '';
  // A gap where a piece should be is drawn as its dashed footprint.
  const middle = settled.map((b) => (b.state === 'missing' ? `<path class="${styles.gap}" d="${seatPath(b, u)}"/>` : brick(b, u))).join('');
  // The new piece: its seat, the arrow, and the piece itself above them.
  const front = fresh
    .map((b) => {
      const arrow = arrowPaths(b, u, lift);
      return (
        `<g class="${styles.step}"><path class="${styles.seat}" d="${seatPath(b, u)}"/>` +
        (arrow ? `<g class="${styles.arrow}"><path d="${arrow.line}"/><path class="${styles.head}" d="${arrow.head}"/></g>` : '') +
        `<g class="${styles.lift}"><g class="${styles.fall}">${brick({ ...b, z: b.z + lift }, u)}</g></g></g>`
      );
    })
    .join('');
  return back + middle + front;
}

export function Model({ bricks, unit = 20, lift = 2.4, className, label, style, play }: Props) {
  const drop = lift * HEIGHT * unit;
  return (
    <svg
      className={[styles.model, className].filter(Boolean).join(' ')}
      viewBox={viewBox(bricks, unit, lift)}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
      data-play={play}
      style={{ ...style, '--drop': `${drop.toFixed(1)}px` } as CSSProperties}
      dangerouslySetInnerHTML={{ __html: drawing(bricks, unit, lift) }}
    />
  );
}

/** One brick on its own, for inventories and call-outs. */
export function Piece({ color, w = 2, d = 2, h = 1, className }: { color: BrickColor; w?: number; d?: number; h?: number; className?: string }) {
  return <Model bricks={[{ x: 0, y: 0, z: 0, w, d, h, color }]} unit={10} lift={0} className={className} />;
}
