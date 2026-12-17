import { hex, mixColor, type SkyColors } from './engine';

export type Hour = 'dusk' | 'night' | 'dawn' | 'sunrise';

type Row = [low: string, mid: string, top: string, sun: string, bats: string, ember: string, stars: number];

const toSky = ([low, mid, top, sun, bats, ember, stars]: Row): SkyColors => ({
  low: hex(low),
  mid: hex(mid),
  top: hex(top),
  sun: hex(sun),
  bats: hex(bats),
  ember: hex(ember),
  stars,
});

// The same four hours as the CSS tokens, in both themes.
const LIGHT: Record<Hour, SkyColors> = {
  dusk: toSky(['#ffd9a6', '#f6b582', '#ee9f75', '#ff5a2a', '#1a1c28', '#a8320f', 0]),
  night: toSky(['#3d4d68', '#1c2f4a', '#0f1a2b', '#ff7a4a', '#fbe9d7', '#ff7a4a', 1]),
  dawn: toSky(['#f4d3bd', '#d5d9d6', '#b4c8cf', '#ff9a6c', '#22303e', '#a8320f', 0]),
  sunrise: toSky(['#ffc487', '#ff9d64', '#ff8150', '#fff0d8', '#2a1518', '#7d1f08', 0]),
};

const DARK: Record<Hour, SkyColors> = {
  dusk: toSky(['#9c4630', '#3f2741', '#171427', '#ff7a4a', '#ffe3c8', '#ffb08a', 0.45]),
  night: toSky(['#2b3b55', '#132238', '#0b1220', '#ff7a4a', '#fbe9d7', '#ff7a4a', 1]),
  dawn: toSky(['#5e4a5a', '#1f3444', '#0f1b26', '#ff9a6c', '#eef3f2', '#ffb392', 0.4]),
  sunrise: toSky(['#c2552c', '#5a2a26', '#1f1418', '#ffd9a6', '#ffeede', '#ffc487', 0.15]),
};

// Orange fading straight into navy turns grey; the real sky goes through plum.
const AFTERGLOW = toSky(['#f07a48', '#a4525a', '#3a2f52', '#ff4a1f', '#1c1424', '#ff9a6c', 0.2]);

export function skyAt(hour: Hour): SkyColors {
  const dark = document.documentElement.dataset.theme === 'dark';
  return (dark ? DARK : LIGHT)[hour];
}

function blend(a: SkyColors, b: SkyColors, t: number): SkyColors {
  return {
    low: mixColor(a.low, b.low, t),
    mid: mixColor(a.mid, b.mid, t),
    top: mixColor(a.top, b.top, t),
    sun: mixColor(a.sun, b.sun, t),
    bats: mixColor(a.bats, b.bats, t),
    ember: mixColor(a.ember, b.ember, t),
    stars: a.stars + (b.stars - a.stars) * t,
  };
}

/** The sky as the evening falls: 0 is dusk, 1 is night. */
export function eveningSky(t: number): SkyColors {
  if (t <= 0) return skyAt('dusk');
  if (t >= 1) return skyAt('night');
  return t < 0.45 ? blend(skyAt('dusk'), AFTERGLOW, t / 0.45) : blend(AFTERGLOW, skyAt('night'), (t - 0.45) / 0.55);
}
