import type { Instrumentation } from 'next';

// Every error thrown while rendering or in a route handler is reported once.
export const onRequestError: Instrumentation.onRequestError = async (error, request) => {
  const { reportError } = await import('./server/report');
  const err = error as Error & { digest?: string };
  await reportError({ message: err.message || String(error), stack: err.stack, digest: err.digest, url: request.path, source: 'server' });
};
