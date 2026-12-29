import type { BrickSpec } from './geometry';

/*
 * The drawings of the book. One model is built across the method, step by
 * step: the plate (the need), two blue towers (the architecture), the red
 * floors (the development), the yellow top (production). Each step shows what
 * is already built in ghost and its new pieces bright.
 */

const PLATE: BrickSpec = { x: 0, y: 0, z: 0, w: 8, d: 6, h: 1 / 3, color: 'plate' };
const TOWERS: BrickSpec[] = [
  { x: 1, y: 1, z: 1 / 3, w: 2, d: 4, color: 'blue' },
  { x: 5, y: 1, z: 1 / 3, w: 2, d: 4, color: 'blue' },
];
const FLOORS: BrickSpec[] = [
  { x: 1, y: 1, z: 4 / 3, w: 6, d: 2, color: 'red' },
  { x: 1, y: 3, z: 4 / 3, w: 6, d: 2, color: 'red' },
];
const TOP: BrickSpec[] = [{ x: 2, y: 2, z: 7 / 3, w: 4, d: 2, color: 'yellow' }];

const as = (bricks: BrickSpec[], state: BrickSpec['state']) => bricks.map((b) => ({ ...b, state }));

/** The model as it grows; the last stage opens the page « Ma façon de travailler ». */
export const METHOD_STAGES: BrickSpec[][] = [
  as([PLATE], 'new'),
  [...as([PLATE], 'ghost'), ...as(TOWERS, 'new')],
  [...as([PLATE, ...TOWERS], 'ghost'), ...as(FLOORS, 'new')],
  [...as([PLATE, ...TOWERS, ...FLOORS], 'ghost'), ...as(TOP, 'new')],
];

/** The opening: the plate and its towers placed, the red piece coming down. */
// The new piece's seat is at the back of the plate, so nothing stands between
// it and the piece hovering above: the drop reads at a glance.
export const HERO_SCENE: BrickSpec[] = [
  { x: 0, y: 0, z: 0, w: 10, d: 8, h: 1 / 3, color: 'plate' },
  { x: 1, y: 4, z: 1 / 3, w: 2, d: 4, color: 'blue' },
  { x: 5, y: 5, z: 1 / 3, w: 4, d: 2, color: 'white' },
  { x: 6, y: 1, z: 1 / 3, w: 2, d: 2, color: 'yellow' },
  { x: 8, y: 3, z: 1 / 3, w: 2, d: 2, color: 'blue' },
  { x: 2, y: 1, z: 1 / 3, w: 2, d: 2, color: 'red', state: 'new' },
];

/** The finished model, for the last step. */
export const FINISHED: BrickSpec[] = [PLATE, ...TOWERS, ...FLOORS, ...TOP];

/** Small drawings for the head of each page. */
export const HEAD_SCENES: Record<string, BrickSpec[]> = {
  projects: [
    { x: 0, y: 0, z: 0, w: 6, d: 6, h: 1 / 3, color: 'plate' },
    { x: 0, y: 0, z: 1 / 3, w: 2, d: 2, color: 'blue' },
    { x: 2, y: 0, z: 1 / 3, w: 4, d: 2, color: 'yellow' },
    { x: 0, y: 2, z: 1 / 3, w: 2, d: 4, color: 'white' },
    { x: 2, y: 3, z: 1 / 3, w: 4, d: 2, color: 'blue' },
    { x: 3, y: 3, z: 4 / 3, w: 2, d: 2, color: 'red', state: 'new' },
  ],
  career: [
    { x: 0, y: 0, z: 0, w: 4, d: 4, h: 1 / 3, color: 'plate' },
    { x: 1, y: 1, z: 1 / 3, w: 2, d: 2, color: 'white' },
    { x: 1, y: 1, z: 4 / 3, w: 2, d: 2, color: 'yellow' },
    { x: 1, y: 1, z: 7 / 3, w: 2, d: 2, color: 'blue' },
    { x: 1, y: 1, z: 10 / 3, w: 2, d: 2, color: 'red', state: 'new' },
  ],
  about: [
    { x: 0, y: 0, z: 0, w: 4, d: 4, h: 1 / 3, color: 'plate' },
    { x: 1, y: 0, z: 1 / 3, w: 2, d: 4, color: 'blue' },
    { x: 1, y: 1, z: 4 / 3, w: 2, d: 2, color: 'red', state: 'new' },
  ],
  contact: [
    { x: 0, y: 0, z: 0, w: 6, d: 4, h: 1 / 3, color: 'plate' },
    { x: 0, y: 0, z: 1 / 3, w: 2, d: 4, color: 'blue' },
    { x: 4, y: 0, z: 1 / 3, w: 2, d: 4, color: 'white' },
    { x: 2, y: 1, z: 1 / 3, w: 2, d: 2, color: 'red', state: 'new' },
  ],
  tools: [
    { x: 0, y: 0, z: 0, w: 6, d: 4, h: 1 / 3, color: 'plate' },
    { x: 0, y: 0, z: 1 / 3, w: 2, d: 2, color: 'yellow' },
    { x: 2, y: 0, z: 1 / 3, w: 2, d: 2, color: 'white' },
    { x: 4, y: 0, z: 1 / 3, w: 2, d: 2, color: 'blue' },
    { x: 2, y: 2, z: 1 / 3, w: 2, d: 2, color: 'red', state: 'new' },
  ],
  missing: [
    { x: 0, y: 0, z: 0, w: 6, d: 4, h: 1 / 3, color: 'plate' },
    { x: 0, y: 0, z: 1 / 3, w: 2, d: 4, color: 'blue' },
    { x: 2, y: 0, z: 1 / 3, w: 2, d: 4, color: 'red', state: 'missing' },
    { x: 4, y: 0, z: 1 / 3, w: 2, d: 4, color: 'yellow' },
  ],
};
