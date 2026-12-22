import { lookup } from 'node:dns/promises';
import { isIP } from 'node:net';

// Asks each address whether it still answers. The addresses are typed by the
// owner, but the server must never be sent to knock on a private network.

export interface LinkResult {
  url: string;
  ok: boolean;
  detail: string;
}

const TIMEOUT_MS = 7000;
const MAX_HOPS = 4;
const REFUSED = 'adresse refusée';

export function isPrivateAddress(ip: string): boolean {
  const v4 = /^(?:::ffff:)?(\d+)\.(\d+)\.\d+\.\d+$/i.exec(ip);
  if (v4) {
    const [a, b] = [Number(v4[1]), Number(v4[2])];
    return (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      a >= 224 ||
      (a === 100 && b >= 64 && b < 128) ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b < 32) ||
      (a === 192 && b === 168)
    );
  }
  const v6 = ip.toLowerCase();
  return v6 === '::' || v6 === '::1' || /^(f[cd]|fe[89ab]|::ffff:)/.test(v6);
}

async function assertPublic(url: URL): Promise<void> {
  if (!/^https?:$/.test(url.protocol)) throw new Error(REFUSED);
  const host = url.hostname.replace(/^\[|\]$/g, '');
  const addresses = isIP(host) ? [host] : (await lookup(host, { all: true })).map((entry) => entry.address);
  if (addresses.length === 0 || addresses.some(isPrivateAddress)) throw new Error(REFUSED);
}

async function checkLink(raw: string): Promise<LinkResult> {
  try {
    let url = new URL(raw);
    for (let hop = 0; hop <= MAX_HOPS; hop += 1) {
      await assertPublic(url);
      const res = await fetch(url, {
        redirect: 'manual',
        signal: AbortSignal.timeout(TIMEOUT_MS),
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; link-check)' },
      });
      await res.body?.cancel();
      const next = res.headers.get('location');
      if (res.status >= 300 && res.status < 400 && next) {
        url = new URL(next, url);
        continue;
      }
      // Some sites refuse robots (LinkedIn answers 999): the page still exists.
      const shy = [401, 403, 405, 429, 999].includes(res.status);
      return { url: raw, ok: res.ok || shy, detail: shy ? `${res.status}, refuse les robots` : String(res.status) };
    }
    return { url: raw, ok: false, detail: 'trop de redirections' };
  } catch (error) {
    return { url: raw, ok: false, detail: error instanceof Error && error.message === REFUSED ? REFUSED : 'ne répond pas' };
  }
}

export async function checkLinks(urls: string[]): Promise<LinkResult[]> {
  return Promise.all([...new Set(urls)].slice(0, 40).map(checkLink));
}

export interface Fetched {
  /** Where the content was found, after redirections. */
  url: string;
  contentType: string;
  body: Buffer;
}

/**
 * Reads a public page or picture, at most `maxBytes`, checking every redirection
 * like checkLinks does. Null when it does not answer, is refused or is too big.
 */
export async function fetchPublic(raw: string, { accept, maxBytes, timeoutMs = 10_000 }: { accept: string; maxBytes: number; timeoutMs?: number }) {
  try {
    let url = new URL(raw);
    for (let hop = 0; hop <= MAX_HOPS; hop += 1) {
      await assertPublic(url);
      const res = await fetch(url, {
        redirect: 'manual',
        signal: AbortSignal.timeout(timeoutMs),
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; portfolio)', Accept: accept },
      });
      const next = res.headers.get('location');
      if (res.status >= 300 && res.status < 400 && next) {
        await res.body?.cancel();
        url = new URL(next, url);
        continue;
      }
      if (!res.ok || !res.body || Number(res.headers.get('content-length') || 0) > maxBytes) {
        await res.body?.cancel();
        return null;
      }
      const chunks: Buffer[] = [];
      let size = 0;
      for await (const chunk of res.body as unknown as AsyncIterable<Uint8Array>) {
        size += chunk.byteLength;
        if (size > maxBytes) return null;
        chunks.push(Buffer.from(chunk));
      }
      return { url: url.href, contentType: (res.headers.get('content-type') || '').split(';')[0].trim().toLowerCase(), body: Buffer.concat(chunks) } as Fetched;
    }
    return null;
  } catch {
    return null;
  }
}
