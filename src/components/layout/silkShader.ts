/** Messages between the page and the thread that draws the silk behind the site. */
export type ToSilk =
  | { type: 'init'; canvas: OffscreenCanvas; width: number; height: number; light: boolean; still: boolean; fps: number }
  | { type: 'size'; width: number; height: number }
  | { type: 'theme'; light: boolean }
  | { type: 'still'; still: boolean }
  | { type: 'run'; run: boolean }
  /** Where the mouse is, as a share of the screen from the bottom left; x below 0 when it has left. */
  | { type: 'pointer'; x: number; y: number }
  /** How fast the page is scrolled: the folds hurry a little, then settle. */
  | { type: 'pace'; boost: number };

export type FromSilk = { type: 'ready' } | { type: 'failed' };

/**
 * Slow folds of grey silk, like smoke caught in fabric: two layers of noise bend a third,
 * the creases catch the light. Drawn small and stretched by the browser, it stays soft and cheap.
 * The colour is transparent: the page's own background shows through, so the theme only
 * changes the ink (white on the night theme, a green-tinted graphite on the light one) and
 * its strength. The folds are sized on the short side of the screen, so a phone held upright
 * sees as many of them across as a laptop does.
 */
export const SILK_FRAGMENT = `
precision mediump float;
uniform vec2 u_res;
uniform float u_time;
uniform float u_light;
uniform vec3 u_mouse;
vec2 hash(vec2 p) {
  p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
  return -1.0 + 2.0 * fract(sin(p) * 43758.5453123);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(dot(hash(i), f), dot(hash(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0)), u.x),
    mix(dot(hash(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0)), dot(hash(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0)), u.x),
    u.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = m * p;
    a *= 0.5;
  }
  return v;
}
void main() {
  vec2 uv = gl_FragCoord.xy / min(u_res.x, u_res.y);
  // Near the mouse the cloth swells a little, as if breathed on.
  vec2 aspect = u_res / min(u_res.x, u_res.y);
  vec2 toMouse = (gl_FragCoord.xy / u_res - u_mouse.xy) * aspect;
  uv -= toMouse * u_mouse.z * 0.32 * exp(-dot(toMouse, toMouse) * 9.0);
  float t = u_time * 0.04;
  vec2 q = vec2(fbm(uv * 0.7 + vec2(0.0, t)), fbm(uv * 0.7 + vec2(5.2, -t * 0.8)));
  vec2 r = vec2(fbm(uv * 0.85 + 1.8 * q + vec2(1.7, 9.2) + t * 0.5), fbm(uv * 0.85 + 1.8 * q + vec2(8.3, 2.8) - t * 0.4));
  float f = fbm(uv * 0.6 + 2.2 * r);
  float fold = pow(clamp(1.0 - abs(f * 2.0), 0.0, 1.0), 2.0);
  float sheen = smoothstep(0.0, 0.6, f + 0.15) * 0.55;
  float lum = clamp(fold * 0.7 + sheen * length(q) * 1.9, 0.0, 1.0);
  lum = lum * lum * (3.0 - 2.0 * lum);
  vec2 c = gl_FragCoord.xy / u_res - 0.5;
  lum *= 1.0 - dot(c, c) * 0.8;
  float a = lum * mix(0.3, 0.22, u_light);
  vec3 ink = mix(vec3(0.93, 1.0, 0.95), vec3(0.05, 0.11, 0.08), u_light);
  gl_FragColor = vec4(ink * a, a);
}`;

export const SILK_VERTEX = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.0,1.0);}';

/** One pixel of silk for this many pixels of screen: the folds are soft, the browser smooths the rest. */
export const SILK_SCALE = 3;
