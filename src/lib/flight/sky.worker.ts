import { createFlight, type Flight } from './engine';
import type { FromWorker, SkyFrame, Size, ToWorker } from './remote';

// The sky's own thread: it compiles, animates and draws, and only hears from
// the page when the scroll, the theme, the size or the pointer change.
const scope = self as unknown as {
  postMessage: (message: FromWorker) => void;
  onmessage: ((event: MessageEvent<ToWorker>) => void) | null;
  close: () => void;
};

let flight: Flight | null = null;
let size: Size = { width: 1, height: 1, dpr: 1 };
let frame: SkyFrame | null = null;
let setup: Extract<ToWorker, { type: 'init' }> | null = null;

const send = (message: FromWorker) => scope.postMessage(message);

async function open() {
  if (!setup || !frame) return;
  const { canvas, count, band, fps, lowPower } = setup;
  const first = frame;
  flight = await createFlight(canvas, {
    count,
    band,
    fps,
    lowPower,
    measure: () => size,
    state: () => {
      const now = frame ?? first;
      return { ...now, sun3: () => now.disc };
    },
    onGiveUp: () => send({ type: 'giveup' }),
  });
  send(flight ? { type: 'ready', software: flight.software } : { type: 'failed' });
}

scope.onmessage = (event) => {
  const message = event.data;
  switch (message.type) {
    case 'init':
      setup = message;
      size = message.size;
      frame = message.state;
      message.canvas.addEventListener('webglcontextlost', (lost) => {
        lost.preventDefault();
        flight?.setRunning(false);
        flight = null;
        send({ type: 'lost' });
      });
      message.canvas.addEventListener('webglcontextrestored', () => void open());
      void open();
      break;
    case 'size':
      size = message.size;
      frame = message.state;
      flight?.resize();
      break;
    case 'state':
      frame = message.state;
      break;
    case 'run':
      flight?.setRunning(message.run);
      break;
    case 'draw':
      frame = message.state;
      flight?.draw();
      break;
    case 'pointer':
      flight?.pointer(message.x, message.y);
      break;
    case 'leave':
      flight?.leave();
      break;
    case 'startle':
      flight?.startle(message.x, message.y);
      break;
    case 'destroy':
      flight?.setRunning(false);
      flight = null;
      scope.close();
      break;
  }
};
