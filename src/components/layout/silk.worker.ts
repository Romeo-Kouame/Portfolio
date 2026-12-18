import { SILK_FRAGMENT, SILK_VERTEX, type FromSilk, type ToSilk } from './silkShader';

// The silk's own thread: it compiles and draws, and only hears from the page when the size,
// the theme or the motion setting change. The page's thread makes no drawing call at all.
const scope = self as unknown as {
  postMessage: (message: FromSilk) => void;
  onmessage: ((event: MessageEvent<ToSilk>) => void) | null;
};

let gl: WebGLRenderingContext | null = null;
let canvas: OffscreenCanvas | null = null;
let timeAt: WebGLUniformLocation | null = null;
let resAt: WebGLUniformLocation | null = null;
let lightAt: WebGLUniformLocation | null = null;
let mouseAt: WebGLUniformLocation | null = null;
let still = false;
let running = true;
let frameGap = 1000 / 30;
let last = 0;
let loop = 0;
// Where the folds stand when they are held still: a moment that looks good.
const STILL_TIME = 12;
// The cloth's own clock: it runs faster for a moment when the page is scrolled.
let clock = 0;
let boost = 0;
// The mouse, eased in and out so the swell never jumps.
const mouse = { x: 0.5, y: 0.5, toX: 0.5, toY: 0.5, want: 0, now: 0 };
// Frames that came late: past a few, fewer frames; past many more, the folds hold still.
let late = 0;
const slowest = 1000 / 15;

function compile(context: WebGLRenderingContext, kind: number, source: string): WebGLShader | null {
  const shader = context.createShader(kind);
  if (!shader) return null;
  context.shaderSource(shader, source);
  context.compileShader(shader);
  return context.getShaderParameter(shader, context.COMPILE_STATUS) ? shader : null;
}

function setup(target: OffscreenCanvas): boolean {
  const context = target.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: 'low-power' });
  if (!context) return false;
  const vertex = compile(context, context.VERTEX_SHADER, SILK_VERTEX);
  const fragment = compile(context, context.FRAGMENT_SHADER, SILK_FRAGMENT);
  const program = context.createProgram();
  if (!vertex || !fragment || !program) return false;
  context.attachShader(program, vertex);
  context.attachShader(program, fragment);
  context.bindAttribLocation(program, 0, 'a');
  context.linkProgram(program);
  if (!context.getProgramParameter(program, context.LINK_STATUS)) return false;
  context.useProgram(program);
  // One triangle that covers the screen.
  const buffer = context.createBuffer();
  context.bindBuffer(context.ARRAY_BUFFER, buffer);
  context.bufferData(context.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), context.STATIC_DRAW);
  context.enableVertexAttribArray(0);
  context.vertexAttribPointer(0, 2, context.FLOAT, false, 0, 0);
  timeAt = context.getUniformLocation(program, 'u_time');
  resAt = context.getUniformLocation(program, 'u_res');
  lightAt = context.getUniformLocation(program, 'u_light');
  mouseAt = context.getUniformLocation(program, 'u_mouse');
  gl = context;
  return true;
}

function draw(time: number) {
  if (!gl || !canvas) return;
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.uniform2f(resAt, canvas.width, canvas.height);
  gl.uniform1f(timeAt, time);
  gl.uniform3f(mouseAt, mouse.x, mouse.y, mouse.now);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

function tick(now: number) {
  loop = 0;
  if (!running || still) return;
  const gap = now - last;
  if (gap >= frameGap) {
    // A frame far later than asked, again and again: the device is struggling.
    if (last && gap > frameGap * 2.2) late += 1;
    else late = Math.max(0, late - 0.25);
    if (late > 40) {
      late = 0;
      if (frameGap >= slowest) {
        still = true;
        draw(STILL_TIME + clock);
        return;
      }
      frameGap = Math.min(slowest, frameGap * 2);
    }
    const seconds = last ? Math.min(gap, 100) / 1000 : 0;
    last = now;
    clock += seconds * (1 + boost);
    boost *= 0.9;
    mouse.now += (mouse.want - mouse.now) * 0.08;
    mouse.x += (mouse.toX - mouse.x) * 0.12;
    mouse.y += (mouse.toY - mouse.y) * 0.12;
    draw(STILL_TIME + clock);
  }
  loop = requestAnimationFrame(tick);
}

function resume() {
  if (still) draw(STILL_TIME + clock);
  else if (running && !loop) loop = requestAnimationFrame(tick);
}

scope.onmessage = (event) => {
  const message = event.data;
  if (message.type === 'init') {
    canvas = message.canvas;
    canvas.width = message.width;
    canvas.height = message.height;
    still = message.still;
    frameGap = 1000 / message.fps;
    if (!setup(canvas)) {
      scope.postMessage({ type: 'failed' });
      return;
    }
    gl?.uniform1f(lightAt, message.light ? 1 : 0);
    draw(STILL_TIME);
    scope.postMessage({ type: 'ready' });
    resume();
  } else if (message.type === 'size' && canvas) {
    canvas.width = message.width;
    canvas.height = message.height;
    draw(STILL_TIME + clock);
  } else if (message.type === 'theme' && gl) {
    gl.uniform1f(lightAt, message.light ? 1 : 0);
    draw(STILL_TIME + clock);
  } else if (message.type === 'still') {
    still = message.still;
    resume();
  } else if (message.type === 'run') {
    running = message.run;
    last = 0;
    resume();
  } else if (message.type === 'pointer') {
    mouse.want = message.x < 0 ? 0 : 1;
    if (message.x >= 0) {
      mouse.toX = message.x;
      mouse.toY = message.y;
      // Coming in from outside: the swell starts where the mouse is, not where it left.
      if (mouse.now < 0.05) {
        mouse.x = message.x;
        mouse.y = message.y;
      }
    }
  } else if (message.type === 'pace') {
    boost = Math.max(boost, Math.min(3, message.boost));
  }
};
