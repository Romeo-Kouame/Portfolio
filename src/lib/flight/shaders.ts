export const SKY_VERTEX = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() { vUv = aPos * .5 + .5; gl_Position = vec4(aPos, 0., 1.); }`;

// Harmattan haze: three stops of colour, a disc of sun that the dust eats from
// below, long flat veils of haze, and stars once it is dark enough.
export const SKY_FRAGMENT = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;
uniform float uTime, uAspect, uStars;
uniform vec3 uLow, uMid, uTop, uSunColor;
uniform vec3 uSun; // x, y, radius
uniform vec2 uRes;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y);
}

void main() {
  vec2 p = (vUv * 2. - 1.) * vec2(uAspect, 1.);
  float y = vUv.y;
  float veil = noise(vec2(p.x * .7 + uTime * .012, p.y * 3.4)) * .6 + noise(vec2(p.x * 1.7 - uTime * .02, p.y * 8.)) * .4;
  float h = clamp(y + (veil - .5) * .1, 0., 1.);
  vec3 col = mix(uLow, uMid, smoothstep(.12, .52, h));
  col = mix(col, uTop, smoothstep(.45, 1., h));

  float d = length(p - uSun.xy);
  float edge = 2.5 / uRes.y;
  float disc = smoothstep(uSun.z + edge, uSun.z - edge, d);
  float eaten = smoothstep(-1., .55, (p.y - uSun.y) / uSun.z + (veil - .5) * .4);
  // Light scattered by the dust around the disc, wider than tall.
  float haze = exp(-pow(length((p - uSun.xy) * vec2(.8, 1.25)) / (uSun.z * 1.9), 2.));
  col = mix(col, mix(uLow, uSunColor, .35), haze * .5);
  col = mix(col, mix(mix(uLow, uSunColor, .55), uSunColor, eaten), disc);

  if (uStars > .01) {
    vec2 g = vUv * uRes / 46.;
    vec2 cell = floor(g);
    float r = hash(cell);
    vec2 at = vec2(hash(cell + 3.1), hash(cell + 7.7)) * .7 + .15;
    float s = smoothstep(.055, .0, length(fract(g) - at)) * step(.72, r);
    col += vec3(1., .91, .8) * s * uStars * (.35 + .65 * fract(r * 91.)) * (.7 + .3 * sin(uTime * (1. + r * 2.) + r * 40.)) * smoothstep(.35, .7, y);
  }
  col += (hash(gl_FragCoord.xy + fract(uTime)) - .5) * .012;
  outColor = vec4(col, 1.);
}`;

// Every bat is five triangles: two wings that beat and a body. Its place is
// computed from its seed and the time, so nothing is sent per frame.
export const BAT_VERTEX = `#version 300 es
in vec3 aVert;  // x, y, how much this corner follows the wing beat
in vec4 aSeed;
in vec3 aPlan;
in vec3 aCity;
out vec4 vColor;
uniform float uTime, uAspect, uMorph, uHeight, uScale, uBand;
uniform vec2 uCenter;
uniform vec3 uInk, uEmber;
uniform vec3 uPointer; // x, y, strength
uniform vec3 uShock;   // x, y, age
uniform vec2 uLook;
uniform vec3 uDisc;    // the sun or moon, to pass behind it

const float TAU = 6.2831853;

float bell(float a, float b) { return (a + b - 1.); }

mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }

// 0. The evening departure: one long ribbon that folds on itself.
vec3 flightAt(vec4 s, float t) {
  float u = fract(s.x + t * (.011 + .007 * s.y));
  float A = max(uAspect, .75);
  vec2 a = vec2(-.62 * A, -.86), b = vec2(.06 * A, -.62), c = vec2(.22 * A, .42), d = vec2(1.22 * A, .52);
  if (uAspect < 1.) { c = vec2(.26, -.06); d = vec2(1.15, .08); }
  if (uBand > .5) { a = vec2(-.1 * A, -1.25); b = vec2(.35 * A, -.9); c = vec2(.25 * A, .55); d = vec2(1.25 * A, .5); }
  if (uBand > .5 && uAspect < 1.) { a = vec2(.95, -.12); b = vec2(.3, .22); c = vec2(.12, .6); d = vec2(1.1, .66); }
  float v = 1. - u;
  vec2 p = v*v*v*a + 3.*v*v*u*b + 3.*v*u*u*c + u*u*u*d;
  vec2 tan_ = normalize(3.*v*v*(b - a) + 6.*v*u*(c - b) + 3.*u*u*(d - c));
  vec2 nor = vec2(-tan_.y, tan_.x);
  float g = bell(s.y, s.z), k = bell(fract(s.z * 7.3), fract(s.y * 5.1));
  float w = mix(.05, .34, smoothstep(0., .7, u)) * (1. + .55 * sin(u * 10. - t * .45));
  p += nor * (g * w + .07 * sin(u * 15. + t * .8 + g * 4.)) + tan_ * k * w * .9;
  return vec3(p, (s.w - .5) * 1.2);
}

// 1. The need: everyone somewhere, nobody together.
vec3 scatterAt(vec4 s, float t) {
  vec2 half_ = uAspect > 1. ? vec2(uAspect * .5, .8) : vec2(uAspect * 1.1, .56);
  vec2 home = vec2(bell(s.x, fract(s.z * 5.7)), bell(s.y, fract(s.w * 8.3)));
  vec2 clump = floor(s.zw * 4.) / 4. - .375;
  vec2 p = uCenter + (home * 1. + clump * .85) * half_;
  p += .16 * vec2(sin(t * (.3 + s.z * .5) + s.y * 40.), cos(t * (.25 + s.w * .55) + s.x * 37.));
  return vec3(p, (s.z - .5) * 1.9);
}

// 2 and 3. The plan, then the city, turning slowly in front of you.
vec3 modelAt(vec3 m, float t, float lift) {
  m.y -= lift;
  m.xz = rot(.62 + t * .07 + uLook.x * .35) * m.xz;
  m.yz = rot(-.56 + uLook.y * .16) * m.yz;
  return vec3(uCenter + m.xy * uScale, m.z * uScale);
}

// 4. In production: a ring that keeps turning at the same pace.
vec3 ringAt(vec4 s, float t) {
  bool inner = s.w > .8;
  float a = s.x * TAU + t * (inner ? -.2 : .3);
  float r = (inner ? .52 : .86) + bell(s.y, s.z) * (inner ? .05 : .13);
  vec3 m = vec3(cos(a) * r, bell(s.z, fract(s.y * 9.7)) * .09, sin(a) * r);
  m.yz = rot(-.5 + uLook.y * .2) * m.yz;
  m.xy = rot(.32 + uLook.x * .2) * m.xy;
  return vec3(uCenter + m.xy * uScale, m.z * uScale);
}

vec3 formation(float k, float t) {
  if (k < .5) return flightAt(aSeed, t);
  if (k < 1.5) return scatterAt(aSeed, t);
  if (k < 2.5) return modelAt(aPlan, t, 0.);
  if (k < 3.5) return modelAt(aCity, t, .54);
  return ringAt(aSeed, t);
}

vec3 placeAt(float t, float k, float e) {
  vec3 p = formation(k, t);
  if (e > 0.) {
    p = mix(p, formation(k + 1., t), e);
    float away = sin(e * 3.14159);
    p += away * .26 * vec3(sin(aSeed.x * 50. + t * .9), cos(aSeed.y * 50. + t * .7), aSeed.z - .5);
  }
  // Fear: the flight opens around the pointer, and a click sends a wave.
  vec2 d = p.xy - uPointer.xy;
  float q = dot(d, d);
  p.xy += d / (sqrt(q) + .04) * exp(-q / .055) * .2 * uPointer.z;
  vec2 e2 = p.xy - uShock.xy;
  float l = length(e2);
  float front = (l - uShock.z * 1.15) / .24;
  p.xy += e2 / (l + .05) * exp(-front * front) * .3 * exp(-uShock.z * 1.3) * step(0., uShock.z);
  return p;
}

void main() {
  float k = floor(uMorph);
  float e = smoothstep(0., 1., clamp(fract(uMorph) * 1.7 - aSeed.w * .7, 0., 1.));
  vec3 p = placeAt(uTime, k, e);
  vec3 q = placeAt(uTime + .06, k, e);
  vec2 dir = q.xy - p.xy;

  float stage = k + e;
  float built = smoothstep(1.6, 2., stage) * (1. - smoothstep(3., 3.4, stage));
  float angle = length(dir) > 1e-5 ? atan(dir.y, dir.x) - 1.5708 : 0.;
  angle = mix(angle, 0., built);

  float persp = 1. / (1.25 - p.z * .32);
  float px = mix(3.4, 8.2, aSeed.w * aSeed.w);
  px *= mix(1., mix(.5, 1.35, smoothstep(-.9, .9, p.z)), 1. - smoothstep(.0, .9, abs(stage - 1.)));
  px *= mix(1., .78, smoothstep(3.4, 4., stage));
  // A few fly close to us, only while the flight is free.
  float near = step(.9972, aSeed.w) * (1. - smoothstep(0., .6, stage)) * (1. - uBand);
  px = mix(px, 3.9, built * .9) * (1. + near * 3.4);
  float size = px * persp * (2. / uHeight) * 1.25;

  float beat = sin(uTime * (8. + aSeed.y * 6.) * (1. - near * .45) + aSeed.x * 60.);
  vec2 v = vec2(aVert.x, aVert.y + aVert.z * beat * mix(.5, .4, built));
  v = rot(angle) * v * size;

  vec2 at = p.xy * mix(1., persp * 1.25, built);
  at = mix(at, uCenter + (p.xy - uCenter) * persp * 1.25, built);
  gl_Position = vec4((at.x + v.x) / uAspect, at.y + v.y, 0., 1.);
  // The far half of the ring goes round the back of the moon.
  if (stage > 3.6 && p.z < 0. && length(at - uDisc.xy) < uDisc.z) gl_Position = vec4(2., 2., 0., 1.);

  vec3 col = mix(uInk, uEmber, step(.9, fract(aSeed.z * 13.7)));
  float fog = mix(.5, 1., smoothstep(-.7, .5, p.z));
  vColor = vec4(col, fog);
}`;

export const BAT_FRAGMENT = `#version 300 es
precision mediump float;
in vec4 vColor;
out vec4 outColor;
void main() { outColor = vec4(vColor.rgb * vColor.a, vColor.a); }`;
