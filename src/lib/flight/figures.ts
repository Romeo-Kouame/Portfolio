import { random } from './formations';

// Small still flights drawn as plain SVG paths, for projects without a
// picture and for the 404 page. Every bat is one six-point shape.

type Point = [number, number];
type Line = Point[];

const circle = (cx: number, cy: number, rx: number, ry = rx): Line =>
  Array.from({ length: 41 }, (_, i) => [cx + Math.cos((i / 40) * Math.PI * 2) * rx, cy + Math.sin((i / 40) * Math.PI * 2) * ry]);
const box = (x: number, y: number, w: number, h: number): Line => [
  [x, y],
  [x + w, y],
  [x + w, y + h],
  [x, y + h],
  [x, y],
];

const FIGURES = {
  ring: [circle(200, 130, 128, 62), circle(200, 130, 70, 32)],
  cross: [
    [
      [172, 30],
      [228, 30],
      [228, 102],
      [300, 102],
      [300, 158],
      [228, 158],
      [228, 230],
      [172, 230],
      [172, 158],
      [100, 158],
      [100, 102],
      [172, 102],
      [172, 30],
    ],
  ],
  book: [
    [
      [200, 70],
      [170, 52],
      [130, 46],
      [84, 52],
      [84, 206],
      [130, 200],
      [170, 206],
      [200, 224],
      [230, 206],
      [270, 200],
      [316, 206],
      [316, 52],
      [270, 46],
      [230, 52],
      [200, 70],
      [200, 224],
    ],
  ],
  play: [
    [
      [140, 36],
      [290, 130],
      [140, 224],
      [140, 36],
    ],
  ],
  page: [
    [
      [130, 28],
      [226, 28],
      [274, 78],
      [274, 232],
      [130, 232],
      [130, 28],
    ],
    [
      [226, 28],
      [226, 78],
      [274, 78],
    ],
    [
      [156, 120],
      [246, 120],
    ],
    [
      [156, 156],
      [246, 156],
    ],
    [
      [156, 192],
      [214, 192],
    ],
  ],
  bag: [
    [
      [118, 92],
      [282, 92],
      [300, 232],
      [100, 232],
      [118, 92],
    ],
    [
      [160, 92],
      [162, 58],
      [180, 36],
      [200, 30],
      [220, 36],
      [238, 58],
      [240, 92],
    ],
  ],
  card: [
    box(84, 56, 232, 148),
    [
      [84, 100],
      [316, 100],
    ],
    [
      [110, 168],
      [176, 168],
    ],
  ],
  window: [
    box(84, 40, 232, 180),
    [
      [84, 80],
      [316, 80],
    ],
    [
      [112, 116],
      [112, 196],
      [186, 196],
      [186, 116],
      [112, 116],
    ],
    [
      [214, 122],
      [290, 122],
    ],
    [
      [214, 156],
      [290, 156],
    ],
    [
      [214, 190],
      [262, 190],
    ],
  ],
  lost: [
    [
      [106, 46],
      [40, 168],
      [122, 168],
    ],
    [
      [100, 120],
      [100, 214],
    ],
    circle(200, 130, 44, 84),
    [
      [334, 46],
      [268, 168],
      [350, 168],
    ],
    [
      [328, 120],
      [328, 214],
    ],
  ],
} satisfies Record<string, Line[]>;

export type FigureName = keyof typeof FIGURES;

const MATCH: [RegExp, FigureName][] = [
  [/sant|health|médic|medic/i, 'cross'],
  [/éduc|educ|école|school|formation/i, 'book'],
  [/cin[ée]|vid[ée]o|m[ée]dia|film/i, 'play'],
  [/document|archiv/i, 'page'],
  [/market|commerc|vente|sale/i, 'bag'],
  [/paie|pay|bancaire|financ/i, 'card'],
  [/portfolio|site|web/i, 'window'],
];

/** The shape that says what a project is about; a ring when nothing matches. */
export function figureFor(text: string): FigureName {
  return MATCH.find(([pattern]) => pattern.test(text))?.[1] ?? 'ring';
}

function bat(x: number, y: number, size: number, angle: number, flap: number): string {
  const cos = Math.cos(angle) * size;
  const sin = Math.sin(angle) * size;
  const at = (px: number, py: number) => `${(x + px * cos - py * sin).toFixed(1)} ${(y + px * sin + py * cos).toFixed(1)}`;
  return `M${at(-1, flap)}L${at(-0.45, -0.35)}L${at(0, 0)}L${at(0.45, -0.35)}L${at(1, flap)}L${at(0.4, 0.15)}L${at(0, 0.5)}L${at(-0.4, 0.15)}Z`;
}

export const CLUSTERS = 8;

/** The figure as a few paths, so groups of bats can scatter on their own. Drawn in a 400 × 260 box. */
export function drawFigure(name: FigureName, count = 190): string[] {
  const rnd = random(name.length * 97 + count);
  const segments = (FIGURES[name] as Line[]).flatMap((line) =>
    line.slice(1).map((end, i) => {
      const start = line[i];
      return { start, end, length: Math.hypot(end[0] - start[0], end[1] - start[1]) };
    }),
  );
  const total = segments.reduce((sum, s) => sum + s.length, 0);
  const paths = Array.from({ length: CLUSTERS }, () => '');
  for (let i = 0; i < count; i += 1) {
    const stray = rnd() < 0.12;
    let at = ((i + rnd()) / count) * total;
    const segment = segments.find((s) => (at -= s.length) <= 0) || segments[segments.length - 1];
    const t = Math.min(1, Math.max(0, 1 + at / segment.length));
    const spread = stray ? 70 : 5;
    const x = segment.start[0] + (segment.end[0] - segment.start[0]) * t + (rnd() - 0.5) * spread;
    const y = segment.start[1] + (segment.end[1] - segment.start[1]) * t + (rnd() - 0.5) * spread;
    paths[Math.floor(rnd() * CLUSTERS)] += bat(x, y, 3.2 + rnd() * rnd() * 6, (rnd() - 0.5) * 1.5, rnd() * 0.9 - 0.65);
  }
  return paths;
}
