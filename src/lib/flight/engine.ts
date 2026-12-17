import { buildFormations } from './formations';
import { BAT_FRAGMENT, BAT_VERTEX, SKY_FRAGMENT, SKY_VERTEX } from './shaders';

type RGB = [number, number, number];

export interface SkyColors {
  low: RGB;
  mid: RGB;
  top: RGB;
  sun: RGB;
  /** Colour of the flight, and of the one bat in ten that catches the light. */
  bats: RGB;
  ember: RGB;
  stars: number;
}

export interface FlightState extends SkyColors {
  /** 0 flight, 1 scattered, 2 plan, 3 city, 4 ring; fractions are on the way. */
  morph: number;
  /** Sun centre and radius. y goes from -1 (bottom) to 1; x from -aspect to aspect. */
  sun3: (aspect: number) => [number, number, number];
}

export interface Flight {
  resize: () => void;
  pointer: (x: number, y: number) => void;
  leave: () => void;
  startle: (x: number, y: number) => void;
  /** Runs while visible; `still` draws a single frame. */
  setRunning: (running: boolean) => void;
  draw: () => void;
  destroy: () => void;
  /** No graphics card behind it: the caller should keep it still. */
  software: boolean;
}

export function hex(value: string): RGB {
  const n = parseInt(value.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export function mixColor(a: RGB, b: RGB, t: number): RGB {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

// x, y, beat (how much the point follows the wing). The membrane hangs between
// the arm, the wrist and three fingers, which gives the scalloped edge.
const SHOULDER = [0.08, 0.16, 0.05];
const WRIST = [0.46, 0.3, 0.5];
const TIP = [1, 0.06, 1];
const FINGER_1 = [0.72, -0.2, 0.72];
const FINGER_2 = [0.4, -0.26, 0.4];
const HIP = [0.08, -0.2, 0.05];
const NOTCH_1 = [0.76, 0, 0.75];
const NOTCH_2 = [0.52, -0.1, 0.5];
const NOTCH_3 = [0.22, -0.12, 0.2];

const FAN = [
  [WRIST, TIP, NOTCH_1],
  [WRIST, NOTCH_1, FINGER_1],
  [WRIST, FINGER_1, NOTCH_2],
  [WRIST, NOTCH_2, FINGER_2],
  [WRIST, FINGER_2, NOTCH_3],
  [WRIST, NOTCH_3, SHOULDER],
  [SHOULDER, NOTCH_3, HIP],
];
const wing = (side: number) => FAN.flat().flatMap(([x, y, beat]) => [x * side, y, beat]);
const BODY = [-0.1, 0.18, 0, 0.1, 0.18, 0, 0, -0.34, 0, -0.1, 0.16, 0, -0.07, 0.34, 0, 0, 0.18, 0, 0.1, 0.16, 0, 0.07, 0.34, 0, 0, 0.18, 0];
const BAT = new Float32Array([...BODY, ...wing(1), ...wing(-1)]);

/** Starts compiling and linking; the driver may finish later, see `linked`. */
function program(gl: WebGL2RenderingContext, vertex: string, fragment: string): WebGLProgram | null {
  const prog = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(prog, shader);
  }
  gl.linkProgram(prog);
  return prog;
}

/** A pause long enough for the page to paint a frame or answer a tap. */
const breathe = () => new Promise<void>((resolve) => setTimeout(resolve, 16));

/**
 * Waits until the driver has finished a program. Asking for the result
 * straight away freezes the page while the graphics driver compiles (a third
 * of a second on a modest phone), so where the browser can say when it is
 * done, ask that instead, between frames.
 */
async function linked(gl: WebGL2RenderingContext, prog: WebGLProgram, parallel: { COMPLETION_STATUS_KHR: number } | null): Promise<boolean> {
  if (parallel) {
    while (!gl.getProgramParameter(prog, parallel.COMPLETION_STATUS_KHR)) {
      if (gl.isContextLost()) return false;
      await breathe();
    }
  }
  if (gl.getProgramParameter(prog, gl.LINK_STATUS)) return true;
  if (process.env.NODE_ENV !== 'production') {
    for (const shader of gl.getAttachedShaders(prog) || []) console.error(gl.getShaderInfoLog(shader));
  }
  return false;
}

function uniforms(gl: WebGL2RenderingContext, prog: WebGLProgram) {
  const cache = new Map<string, WebGLUniformLocation | null>();
  const at = (name: string) => {
    if (!cache.has(name)) cache.set(name, gl.getUniformLocation(prog, name));
    return cache.get(name) ?? null;
  };
  return (name: string, ...v: number[]) => {
    const loc = at(name);
    if (v.length === 1) gl.uniform1f(loc, v[0]);
    else if (v.length === 2) gl.uniform2f(loc, v[0], v[1]);
    else gl.uniform3f(loc, v[0], v[1], v[2]);
  };
}

/** Frames watched before each decision on quality. */
const SAMPLE = 30;

interface Options {
  count: number;
  /** A shallow page header: the flight crosses from side to side. */
  band?: boolean;
  /** Frames per second to aim for; the screen's own rate when left out. */
  fps?: number;
  /** A phone or a modest computer: no antialiasing and fewer pixels from the start. */
  lowPower?: boolean;
  /** Read every frame, so scroll and theme never need a re-render. */
  state: () => FlightState;
  /** Size on screen in CSS pixels and the screen's density; read from the canvas when left out. */
  measure?: () => { width: number; height: number; dpr: number };
  /** The machine can't follow even at the lowest quality: a still picture is kinder. */
  onGiveUp?: () => void;
}

/** WebGL drawn by the processor, not by a graphics card: fine for one picture, not for sixty a second. */
export function isSoftwareRenderer(name: string): boolean {
  return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(name);
}

/** Draws the sky and the flight. Returns null when WebGL 2 is missing; the CSS sky stays. */
export async function createFlight(
  canvas: HTMLCanvasElement | OffscreenCanvas,
  { count, band = false, fps, lowPower = false, state, measure, onGiveUp }: Options,
): Promise<Flight | null> {
  const gl = canvas.getContext('webgl2', {
    antialias: !lowPower,
    alpha: false,
    powerPreference: 'low-power',
    failIfMajorPerformanceCaveat: false,
  }) as WebGL2RenderingContext | null;
  if (!gl) return null;
  // On the page or in a worker: both have frames, a worker may lack them.
  const nextFrame: (run: FrameRequestCallback) => number =
    typeof requestAnimationFrame === 'function'
      ? (run) => requestAnimationFrame(run)
      : (run) => setTimeout(() => run(performance.now()), 16) as unknown as number;
  const cancelFrame = (id: number) => (typeof cancelAnimationFrame === 'function' ? cancelAnimationFrame(id) : clearTimeout(id));
  const size =
    measure ??
    (() => {
      const box = (canvas as HTMLCanvasElement).getBoundingClientRect();
      return { width: box.width, height: box.height, dpr: window.devicePixelRatio || 1 };
    });
  // Both programs compile side by side while the page goes on.
  const parallel = gl.getExtension('KHR_parallel_shader_compile');
  const sky = program(gl, SKY_VERTEX, SKY_FRAGMENT);
  const bats = program(gl, BAT_VERTEX, BAT_FRAGMENT);
  if (!sky || !bats) return null;
  if (!(await linked(gl, sky, parallel)) || !(await linked(gl, bats, parallel))) return null;
  await breathe();
  if (gl.isContextLost()) return null;

  const skyVao = gl.createVertexArray();
  gl.bindVertexArray(skyVao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(sky, 'aPos');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const batVao = gl.createVertexArray();
  gl.bindVertexArray(batVao);
  const attribute = (name: string, data: Float32Array, size: number, divisor: number) => {
    const loc = gl.getAttribLocation(bats, name);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    if (loc < 0) return;
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
    gl.vertexAttribDivisor(loc, divisor);
  };
  const { seed, plan, city } = buildFormations(count);
  attribute('aVert', BAT, 3, 0);
  attribute('aSeed', seed, 4, 1);
  attribute('aPlan', plan, 3, 1);
  attribute('aCity', city, 3, 1);
  gl.bindVertexArray(null);

  const setSky = uniforms(gl, sky);
  const setBats = uniforms(gl, bats);

  let shown = count;
  let density = Math.min(size().dpr || 1, lowPower ? 1.25 : 1.75);
  let width = 1;
  let height = 1;
  let frame = 0;
  let running = false;
  let last = 0;
  let time = 24; // the flight is already under way when the page opens
  let slow = 0;
  let measured = 0;
  // The pointer has mass: it is followed, never copied.
  const target = { x: 0, y: 0, on: 0 };
  const eased = { x: 0, y: 0, on: 0 };
  const shock = { x: 0, y: 0, at: -100 };

  const resize = () => {
    const box = size();
    width = Math.max(1, Math.round(box.width * density));
    height = Math.max(1, Math.round(box.height * density));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
  };

  const draw = () => {
    const s = state();
    const aspect = width / height;
    gl.viewport(0, 0, width, height);
    gl.disable(gl.BLEND);
    gl.useProgram(sky);
    setSky('uTime', time);
    setSky('uAspect', aspect);
    setSky('uStars', s.stars);
    setSky('uLow', ...s.low);
    setSky('uMid', ...s.mid);
    setSky('uTop', ...s.top);
    setSky('uSunColor', ...s.sun);
    setSky('uSun', ...s.sun3(aspect));
    setSky('uRes', width / density, height / density);
    gl.bindVertexArray(skyVao);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(bats);
    const wide = aspect > 1;
    setBats('uTime', time);
    setBats('uAspect', aspect);
    setBats('uMorph', Math.min(3.9999, Math.max(0, s.morph)));
    setBats('uHeight', height / density);
    setBats('uScale', wide ? Math.min(0.72, aspect * 0.46) : aspect * 1.02);
    setBats('uCenter', wide ? aspect * 0.46 : 0, wide ? 0.16 : 0.4);
    setBats('uBand', band ? 1 : 0);
    setBats('uInk', ...s.bats);
    setBats('uEmber', ...s.ember);
    setBats('uPointer', eased.x * aspect, eased.y, eased.on);
    setBats('uShock', shock.x * aspect, shock.y, time - shock.at);
    setBats('uDisc', ...s.sun3(aspect));
    setBats('uLook', eased.x * eased.on, eased.y * eased.on);
    gl.bindVertexArray(batVao);
    gl.drawArraysInstanced(gl.TRIANGLES, 0, BAT.length / 3, shown);
  };

  const tick = (now: number) => {
    if (!running) return;
    const gap = last ? now - last : 0;
    // A small screen draws one frame in two: smooth enough, and half the battery.
    if (fps && last && gap < 1000 / fps - 4) {
      frame = nextFrame(tick);
      return;
    }
    const dt = Math.min(0.05, last ? gap / 1000 : 0.016);
    // A machine that can't keep up gets fewer bats and fewer pixels, then a
    // still picture. Judged on short runs, so nobody waits for the relief.
    if (last && measured < SAMPLE) {
      measured += 1;
      if (gap > (fps ? 1500 / fps : 30)) slow += 1;
      if (measured === SAMPLE && slow > SAMPLE * 0.4) {
        if (density <= 0.75 && shown <= Math.round(count / 3)) {
          running = false;
          draw();
          onGiveUp?.();
          return;
        }
        density = Math.max(0.75, density * 0.65);
        shown = Math.max(Math.round(count / 3), Math.round(shown * 0.55));
        resize();
        measured = 0;
        slow = 0;
      }
    }
    last = now;
    time += dt;
    const k = 1 - Math.exp(-dt * 7);
    eased.x += (target.x - eased.x) * k;
    eased.y += (target.y - eased.y) * k;
    eased.on += (target.on - eased.on) * (1 - Math.exp(-dt * 3));
    draw();
    frame = nextFrame(tick);
  };

  const info = gl.getExtension('WEBGL_debug_renderer_info');
  const renderer = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || '');

  resize();
  return {
    software: isSoftwareRenderer(renderer),
    resize: () => {
      resize();
      if (!running) draw();
    },
    pointer: (x, y) => {
      if (target.on === 0 && eased.on < 0.05) {
        eased.x = x;
        eased.y = y;
      }
      Object.assign(target, { x, y, on: 1 });
    },
    leave: () => {
      target.on = 0;
    },
    startle: (x, y) => {
      Object.assign(shock, { x, y, at: time });
    },
    setRunning: (next) => {
      if (next === running) return;
      running = next;
      last = 0;
      cancelFrame(frame);
      if (running) frame = nextFrame(tick);
    },
    draw,
    destroy: () => {
      running = false;
      cancelFrame(frame);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
