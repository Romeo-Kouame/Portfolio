import type { Flight, FlightState } from './engine';

/** Size on screen in CSS pixels, and the screen's density. */
export interface Size {
  width: number;
  height: number;
  dpr: number;
}

/** A frame's worth of sky, with the sun already placed: functions can't cross to a worker. */
export type SkyFrame = Omit<FlightState, 'sun3'> & { disc: [number, number, number] };

export type ToWorker =
  | { type: 'init'; canvas: OffscreenCanvas; count: number; band: boolean; fps?: number; lowPower: boolean; size: Size; state: SkyFrame }
  | { type: 'size'; size: Size; state: SkyFrame }
  | { type: 'state'; state: SkyFrame }
  | { type: 'run'; run: boolean }
  | { type: 'draw'; state: SkyFrame }
  | { type: 'pointer'; x: number; y: number }
  | { type: 'leave' }
  | { type: 'startle'; x: number; y: number }
  | { type: 'destroy' };

export type FromWorker = { type: 'ready'; software: boolean } | { type: 'failed' } | { type: 'giveup' } | { type: 'lost' };

/** A flight drawn by a worker; `sync` sends it where the scroll and the theme stand now. */
export interface RemoteFlight extends Flight {
  sync: () => void;
}

interface Options {
  count: number;
  band: boolean;
  fps?: number;
  lowPower: boolean;
  state: () => FlightState;
  onGiveUp?: () => void;
  /** The graphics card was taken back; the CSS sky covers the gap. */
  onLost?: () => void;
  /** The worker drew again after a loss. */
  onRestored?: () => void;
}

/** Whether this browser can draw the sky away from the page's own thread. */
export function canDrawAside(canvas: HTMLCanvasElement): boolean {
  return typeof Worker === 'function' && typeof canvas.transferControlToOffscreen === 'function';
}

/**
 * Hands the canvas to a worker, which compiles, animates and draws the sky
 * there: the page's own thread stays free for reading, scrolling and taps.
 * Resolves to null when the worker can't draw; the CSS sky then stays.
 */
export function remoteFlight(canvas: HTMLCanvasElement, { state, onGiveUp, onLost, onRestored, ...options }: Options): Promise<RemoteFlight | null> {
  const measure = (): Size => {
    const box = canvas.getBoundingClientRect();
    return { width: box.width, height: box.height, dpr: window.devicePixelRatio || 1 };
  };
  const frame = (at: Size): SkyFrame => {
    const { sun3, ...rest } = state();
    return { ...rest, disc: sun3(at.width / Math.max(1, at.height)) };
  };
  let size = measure();
  const worker = new Worker(new URL('./sky.worker.ts', import.meta.url), { type: 'module' });
  const post = (message: ToWorker, transfer: Transferable[] = []) => worker.postMessage(message, transfer);
  const offscreen = canvas.transferControlToOffscreen();
  post({ type: 'init', canvas: offscreen, ...options, size, state: frame(size) }, [offscreen]);

  return new Promise((resolve) => {
    let settled = false;
    const fail = () => {
      if (settled) return;
      settled = true;
      worker.terminate();
      resolve(null);
    };
    worker.onerror = fail;
    worker.onmessage = (event: MessageEvent<FromWorker>) => {
      const message = event.data;
      if (message.type === 'failed') fail();
      else if (message.type === 'giveup') onGiveUp?.();
      else if (message.type === 'lost') onLost?.();
      else if (settled) onRestored?.();
      else {
        settled = true;
        const sync = () => post({ type: 'state', state: frame(size) });
        resolve({
          software: message.software,
          sync,
          resize: () => {
            size = measure();
            post({ type: 'size', size, state: frame(size) });
          },
          pointer: (x, y) => post({ type: 'pointer', x, y }),
          leave: () => post({ type: 'leave' }),
          startle: (x, y) => post({ type: 'startle', x, y }),
          setRunning: (run) => {
            sync();
            post({ type: 'run', run });
          },
          draw: () => post({ type: 'draw', state: frame(size) }),
          destroy: () => {
            post({ type: 'destroy' });
            worker.terminate();
          },
        });
      }
    };
  });
}
