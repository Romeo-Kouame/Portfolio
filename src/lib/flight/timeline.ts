/** Piecewise linear interpolation; holds the end values outside the range. */
export function track(at: number, stops: readonly number[], values: readonly number[]): number {
  if (at <= stops[0]) return values[0];
  for (let i = 1; i < stops.length; i += 1) {
    if (at <= stops[i]) {
      const t = (at - stops[i - 1]) / (stops[i] - stops[i - 1]);
      return values[i - 1] + (values[i] - values[i - 1]) * t;
    }
  }
  return values[values.length - 1];
}

/**
 * The opening scene, over one pinned scroll from 0 to 1. Each of the four
 * steps owns a stretch; between two of them the flight changes shape.
 */
export const STEP_RANGES: readonly (readonly [number, number])[] = [
  [0.14, 0.33],
  [0.37, 0.54],
  [0.58, 0.75],
  [0.79, 1],
];

export const morphAt = (p: number) => track(p, [0.02, 0.13, 0.28, 0.4, 0.5, 0.61, 0.71, 0.82], [0, 1, 1, 2, 2, 3, 3, 4]);
export const eveningAt = (p: number) => track(p, [0.015, 0.13], [0, 1]);

/** The sky is already too dark for dark text, before the first step is up. */
export const isDark = (p: number) => p >= 0.065;

/** The step being told at `p`, or -1 while the opening title is up. */
export function stepAt(p: number): number {
  if (p < 0.11) return -1;
  return STEP_RANGES.findIndex(([, end], i) => i === STEP_RANGES.length - 1 || p < (end + STEP_RANGES[i + 1][0]) / 2);
}

/** Scroll progress that shows step `i` settled. */
export const stepCentre = (i: number) => (STEP_RANGES[i][0] + STEP_RANGES[i][1]) / 2;

type Disc = [x: number, y: number, radius: number];

/** The sun sets behind the Plateau; for the last step the moon comes up inside the ring. */
export function discAt(p: number, aspect: number): Disc {
  const wide = aspect > 1;
  if (p < 0.5) {
    const y = track(p, [0, 0.14], [wide ? -0.1 : 0.02, -1.75]);
    return wide ? [aspect * 0.46, y, 0.42] : [aspect * 0.3, y, aspect * 0.62];
  }
  const centre = wide ? 0.16 : 0.4;
  const y = track(p, [0.72, 0.86], [-1.6, centre]);
  return wide ? [aspect * 0.46, y, 0.27] : [0, y, aspect * 0.4];
}
