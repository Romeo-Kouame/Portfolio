// Where each bat goes when the flight settles: first on the lines of a ground
// plan, then on the city built on that same plan. Both share their footprint,
// so going from one to the other is literally raising the walls.

/** Small deterministic generator, so the server, tests and browser agree. */
export function random(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Block {
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
  /** 1 keeps straight walls, 0 ends in a point (the Pyramide). */
  taper: number;
}

const HEIGHTS = [
  [0.22, 0.5, 0.3, 0.74],
  [0.4, 0.66, 0.92, 0.34],
  [0.6, 0.3, 0.46, 0.76],
  [0.26, 0.9, 0.38, 0.2],
];

function blocks(): Block[] {
  const list: Block[] = [];
  const size = 0.34;
  const step = 0.46;
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 4; col += 1) {
      // One large lot holds the pyramid; its neighbours make room.
      const pyramid = row === 2 && col === 1;
      list.push({
        x: (col - 1.5) * step,
        z: (row - 1.5) * step,
        w: size,
        d: size * (pyramid ? 1 : 0.7 + 0.3 * ((col + row) % 2)),
        h: pyramid ? 0.62 : HEIGHTS[row][col],
        taper: pyramid ? 0 : 1,
      });
    }
  }
  return list;
}

export interface Formations {
  seed: Float32Array;
  plan: Float32Array;
  city: Float32Array;
}

export function buildFormations(count: number): Formations {
  const rnd = random(7);
  const seed = new Float32Array(count * 4);
  const plan = new Float32Array(count * 3);
  const city = new Float32Array(count * 3);
  const list = blocks();
  const weights = list.map((b) => (b.w + b.d) * (0.35 + b.h));
  const total = weights.reduce((sum, w) => sum + w, 0);

  for (let i = 0; i < count; i += 1) {
    seed.set([rnd(), rnd(), rnd(), rnd()], i * 4);

    // A tenth of the flight draws the streets and stays on the ground.
    if (rnd() < 0.12) {
      const line = (Math.floor(rnd() * 5) - 2) * 0.46;
      const along = (rnd() * 2 - 1) * 1.12;
      const point = rnd() < 0.5 ? [line, 0, along] : [along, 0, line];
      plan.set(point, i * 3);
      city.set(point, i * 3);
      continue;
    }

    let pick = rnd() * total;
    let index = 0;
    while (index < list.length - 1 && pick > weights[index]) {
      pick -= weights[index];
      index += 1;
    }
    const b = list[index];
    const floors = Math.max(2, Math.round(b.h / 0.09));
    const corner = rnd() < 0.34;
    const level = corner ? rnd() : Math.ceil(rnd() * floors) / floors;
    const shrink = b.taper + (1 - b.taper) * (1 - level);

    // A point on the outline of the lot: a corner, or anywhere on a side.
    const side = Math.floor(rnd() * 4);
    const t = corner ? (rnd() < 0.5 ? -1 : 1) : rnd() * 2 - 1;
    const ex = side < 2 ? t : side === 2 ? -1 : 1;
    const ez = side < 2 ? (side === 0 ? -1 : 1) : t;
    const hx = (b.w / 2) * ex;
    const hz = (b.d / 2) * ez;
    plan.set([b.x + hx, 0, b.z + hz], i * 3);
    city.set([b.x + hx * shrink, b.h * level, b.z + hz * shrink], i * 3);
  }
  return { seed, plan, city };
}
