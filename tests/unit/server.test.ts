import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useMemoryDatabase } from './database';

beforeEach(() => {
  vi.resetModules();
  vi.unstubAllEnvs();
  vi.stubEnv('SESSION_SECRET', 'x'.repeat(48));
  vi.stubEnv('ADMIN_PASSWORD', 'un-mot-de-passe');
  for (const key of ['ADMIN_TOTP_SECRET', 'RESEND_API_KEY', 'GMAIL_USER', 'TURNSTILE_SECRET_KEY', 'SENTRY_DSN']) vi.stubEnv(key, '');
  vi.doUnmock('@/server/mailer');
  vi.doMock('next/server', () => ({ after: (task: () => unknown) => void task() }));
  vi.doMock('next/cache', () => ({ revalidateTag: vi.fn() }));
  useMemoryDatabase();
});

const from = (ip: string, body?: unknown, headers: Record<string, string> = {}) =>
  new Request('http://localhost/api', {
    method: 'POST',
    headers: { 'x-forwarded-for': ip, 'Content-Type': 'application/json', ...headers },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

describe('saving a section', () => {
  it('keeps the replaced version and refuses a save made from an old one', async () => {
    const { setSection, getSection, getHistory, ConflictError } = await import('@/server/db');
    const first = await setSection('header', { name: 'A' }, { base: '' });
    const second = await setSection('header', { name: 'B' }, { base: first });
    expect(second).not.toBe(first);
    await expect(setSection('header', { name: 'C' }, { base: first })).rejects.toBeInstanceOf(ConflictError);
    await expect(setSection('header', { name: 'C' }, { base: '' })).rejects.toBeInstanceOf(ConflictError);
    expect(await getSection('header')).toEqual({ name: 'B' });
    expect(await getHistory('header')).toHaveLength(1);
  });

  it('gives the admin the version it must send back', async () => {
    const { setSection, getAllSections } = await import('@/server/db');
    const version = await setSection('skills', []);
    expect((await getAllSections()).versions.skills).toBe(version);
  });

  it('counts visits and CV downloads apart', async () => {
    const { incrementStat, getSection } = await import('@/server/db');
    await incrementStat('visitCount');
    await incrementStat('cvCount');
    await incrementStat('cvCount');
    expect(await getSection('stats')).toEqual({ visitCount: 1, cvCount: 2 });
  });
});

describe('signing in', () => {
  it('opens a session, and "sign out everywhere" closes it', async () => {
    const { POST } = await import('@/app/api/auth/login/route');
    const { isAuthenticated } = await import('@/server/auth');
    const { endAllSessions } = await import('@/server/password');
    const res = await POST(from('1.1.1.1', { password: 'un-mot-de-passe' }));
    expect(res.status).toBe(200);
    const cookie = (res.headers.get('set-cookie') || '').split(';')[0];
    const session = () => isAuthenticated(from('1.1.1.1', undefined, { cookie }));
    expect(await session()).toBe(true);
    await endAllSessions();
    expect(await session()).toBe(false);
  });

  it('refuses a wrong password, then stops answering', async () => {
    const { POST } = await import('@/app/api/auth/login/route');
    const codes = [];
    for (let i = 0; i < 6; i += 1) codes.push((await POST(from('2.2.2.2', { password: 'non' }))).status);
    expect(codes).toEqual([401, 401, 401, 401, 401, 429]);
  });

  it('announces a sign-in under the name of the portfolio, sent the usual way if the inbox refuses', async () => {
    const pending: Promise<unknown>[] = [];
    vi.doMock('next/server', () => ({ after: (task: () => Promise<unknown>) => pending.push(task()) }));
    const sendMail = vi.fn().mockResolvedValue(undefined);
    const placeInInbox = vi.fn().mockResolvedValueOnce(true).mockRejectedValueOnce(new Error('imap down'));
    vi.doMock('@/server/mailer', () => ({ mailerConfigured: () => true, ownerAddress: () => 'moi@example.com', placeInInbox, sendMail }));
    const { POST } = await import('@/app/api/auth/login/route');
    expect((await POST(from('4.4.4.4', { password: 'un-mot-de-passe' }))).status).toBe(200);
    await Promise.all(pending);
    expect(placeInInbox.mock.calls[0][0]).toMatchObject({ to: 'moi@example.com', from: { name: 'Portfolio Roméo' } });
    expect(placeInInbox.mock.calls[0][0].from.address).not.toBe('moi@example.com');
    expect(sendMail).not.toHaveBeenCalled();
    await POST(from('4.4.4.4', { password: 'un-mot-de-passe' }));
    await Promise.all(pending);
    expect(sendMail).toHaveBeenCalledTimes(1);
  });

  it('buzzes the phone on a sign-in without saying from which device', async () => {
    vi.stubEnv('NTFY_TOPIC', 'sujet');
    const pending: Promise<unknown>[] = [];
    vi.doMock('next/server', () => ({ after: (task: () => Promise<unknown>) => pending.push(task()) }));
    const fetchMock = vi.fn().mockRejectedValue(new Error('ntfy down'));
    vi.stubGlobal('fetch', fetchMock);
    try {
      const { POST } = await import('@/app/api/auth/login/route');
      expect((await POST(from('5.5.5.5', { password: 'un-mot-de-passe' }, { 'user-agent': 'Chrome secret' }))).status).toBe(200);
      await Promise.all(pending);
      expect(fetchMock).toHaveBeenCalledTimes(1);
      const [url, init] = fetchMock.mock.calls[0];
      expect(url).toBe('https://ntfy.sh/sujet');
      expect(init.headers.Click).toBe('http://localhost/admin');
      expect(JSON.stringify(init)).not.toContain('Chrome');
      expect(() => new Headers(init.headers)).not.toThrow();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('also limits guesses spread over many addresses', async () => {
    const { hitAll } = await import('@/server/rateLimit');
    for (let i = 0; i < 60; i += 1) await hitAll('login', 60, 900);
    const { POST } = await import('@/app/api/auth/login/route');
    expect((await POST(from('3.3.3.3', { password: 'non' }))).status).toBe(429);
  });

  it('never stores an address in clear', async () => {
    const { hit } = await import('@/server/rateLimit');
    const { getSql } = await import('@/server/db');
    await hit(from('9.8.7.6'), 'visit', 1, 60);
    const rows = await getSql()`SELECT bucket FROM rate_limits`;
    expect(rows[0].bucket).toMatch(/^visit:[0-9a-f]{32}$/);
  });

  it('keeps a journal', async () => {
    const { note, readJournal } = await import('@/server/journal');
    await note('login', 'Chrome');
    await note('publish', 'projects');
    expect((await readJournal()).map((entry) => entry.event)).toEqual(['publish', 'login']);
  });
});

describe('the contact form', () => {
  const message = { name: 'Awa', email: 'awa@example.com', message: 'Bonjour', topic: 'mission', lang: 'fr' };

  it('keeps the message when no mailer is set up', async () => {
    const { POST } = await import('@/app/api/contact/route');
    const { listMessages } = await import('@/server/messages');
    expect((await POST(from('1.1.1.1', message))).status).toBe(200);
    expect(await listMessages()).toMatchObject([{ name: 'Awa', topic: 'mission', mailed: false, read: false }]);
  });

  it('puts it in the inbox under the name of who wrote it', async () => {
    const sendMail = vi.fn().mockResolvedValue(undefined);
    const placeInInbox = vi.fn().mockResolvedValue(true);
    vi.doMock('@/server/mailer', () => ({ mailerConfigured: () => true, ownerAddress: () => 'moi@example.com', placeInInbox, sendMail }));
    const { POST } = await import('@/app/api/contact/route');
    const { listMessages } = await import('@/server/messages');
    expect((await POST(from('1.1.1.1', message))).status).toBe(200);
    expect(placeInInbox.mock.calls[0][0]).toMatchObject({
      to: 'moi@example.com',
      from: { name: 'Awa · portfolio', address: 'awa@example.com' },
      subject: 'Une mission',
      replyTo: { address: 'awa@example.com' },
    });
    // Only the acknowledgement is sent.
    expect(sendMail).toHaveBeenCalledTimes(1);
    expect(sendMail.mock.calls[0][0]).toMatchObject({ to: 'awa@example.com' });
    expect((await listMessages())[0].mailed).toBe(true);
  });

  it('sends it the usual way when the inbox cannot take it', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const sendMail = vi.fn().mockResolvedValue(undefined);
    const placeInInbox = vi.fn().mockRejectedValue(new Error('imap down'));
    vi.doMock('@/server/mailer', () => ({ mailerConfigured: () => true, ownerAddress: () => 'moi@example.com', placeInInbox, sendMail }));
    const { POST } = await import('@/app/api/contact/route');
    expect((await POST(from('1.1.1.1', message))).status).toBe(200);
    expect(sendMail.mock.calls[0][0]).toMatchObject({ to: 'moi@example.com', subject: 'Une mission : message de Awa' });
  });

  it('sends it with its reason, and marks it as sent', async () => {
    const sendMail = vi.fn().mockResolvedValue(undefined);
    const placeInInbox = vi.fn().mockResolvedValue(false);
    vi.doMock('@/server/mailer', () => ({ mailerConfigured: () => true, ownerAddress: () => 'moi@example.com', placeInInbox, sendMail }));
    const { POST } = await import('@/app/api/contact/route');
    const { listMessages } = await import('@/server/messages');
    expect((await POST(from('1.1.1.1', message))).status).toBe(200);
    expect(sendMail.mock.calls[0][0]).toMatchObject({
      to: 'moi@example.com',
      subject: 'Une mission : message de Awa',
      replyTo: { address: 'awa@example.com' },
    });
    expect(sendMail.mock.calls[1][0]).toMatchObject({ to: 'awa@example.com' });
    // The acknowledgement never repeats what was typed.
    expect(sendMail.mock.calls[1][0].html).not.toContain('Awa');
    expect((await listMessages())[0].mailed).toBe(true);
  });

  it('keeps the message when the mailer fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    vi.doMock('@/server/mailer', () => ({
      mailerConfigured: () => true,
      ownerAddress: () => '',
      placeInInbox: vi.fn().mockResolvedValue(false),
      sendMail: vi.fn().mockRejectedValue(new Error('down')),
    }));
    const { POST } = await import('@/app/api/contact/route');
    const { listMessages } = await import('@/server/messages');
    expect((await POST(from('1.1.1.1', message))).status).toBe(200);
    expect((await listMessages())[0].mailed).toBe(false);
  });

  it('answers in the language of the page', async () => {
    const { POST } = await import('@/app/api/contact/route');
    const res = await POST(from('1.1.1.1', { ...message, email: 'non', lang: 'en' }));
    expect(res.status).toBe(400);
    expect((await res.json()).error).toBe('This email address is not valid.');
  });

  it('takes a full-length message with its details, and refuses beyond', async () => {
    const { POST } = await import('@/app/api/contact/route');
    expect((await POST(from('1.1.1.1', { ...message, message: 'a'.repeat(5400) }))).status).toBe(200);
    expect((await POST(from('1.1.1.1', { ...message, message: 'a'.repeat(5501) }))).status).toBe(400);
  });

  it('checks for robots only once both keys are set', async () => {
    const { verifyTurnstile } = await import('@/server/turnstile');
    vi.stubEnv('NEXT_PUBLIC_TURNSTILE_SITE_KEY', '');
    vi.stubEnv('TURNSTILE_SECRET_KEY', 'secret');
    expect(await verifyTurnstile('', null)).toBe(true);
    vi.stubEnv('NEXT_PUBLIC_TURNSTILE_SITE_KEY', 'site');
    expect(await verifyTurnstile('', null)).toBe(false);
  });

  it('rings once for a message left a day without an answer, never for an answered one', async () => {
    vi.stubEnv('NTFY_TOPIC', '');
    const { storeMessage, setReplied, listMessages } = await import('@/server/messages');
    const { getSql } = await import('@/server/db');
    const { GET } = await import('@/app/api/relance/route');
    const call = () => GET(new Request('http://localhost/api/relance'));
    const note = { name: 'Awa', email: 'a@b.co', phone: '', topic: '', message: 'x', lang: 'fr' };
    const [waiting, answered, old] = [await storeMessage(note), await storeMessage(note), await storeMessage(note)];
    await storeMessage(note); // Just arrived.
    await setReplied(answered, true);
    await getSql()`UPDATE contact_messages SET created_at = now() - interval '30 hours' WHERE id = ${waiting} OR id = ${answered}`;
    await getSql()`UPDATE contact_messages SET created_at = now() - interval '20 days' WHERE id = ${old}`;
    expect((await listMessages()).find((m) => m.id === answered)).toMatchObject({ replied: true, read: true });

    const fetchMock = vi.fn().mockResolvedValue(new Response());
    vi.stubGlobal('fetch', fetchMock);
    try {
      // Without a phone to ring, nothing is used up.
      await call();
      expect(fetchMock).not.toHaveBeenCalled();
      vi.stubEnv('NTFY_TOPIC', 'sujet');
      expect((await call()).status).toBe(200);
      await call();
      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock.mock.calls[0][1].body).toMatch(/^Un message/);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('ignores what a bot sends', async () => {
    const { POST } = await import('@/app/api/contact/route');
    const { listMessages } = await import('@/server/messages');
    expect((await POST(from('1.1.1.1', { ...message, website: 'http://spam' }))).status).toBe(200);
    expect(await listMessages()).toHaveLength(0);
  });
});

describe('publishing', () => {
  it('needs a session, then publishes and refuses a stale tab', async () => {
    const { POST: login } = await import('@/app/api/auth/login/route');
    const { PUT } = await import('@/app/api/content/[section]/route');
    const ctx = { params: Promise.resolve({ section: 'languages' }) };
    const put = (body: unknown, cookie = '') =>
      PUT(new Request('http://localhost/api/content/languages', { method: 'PUT', headers: { cookie }, body: JSON.stringify(body) }), ctx);
    expect((await put({ data: [] })).status).toBe(401);
    const cookie = ((await login(from('1.1.1.1', { password: 'un-mot-de-passe' }))).headers.get('set-cookie') || '').split(';')[0];
    const saved = await put({ data: [{ id: 1, name: { fr: 'Français' } }], base: '' }, cookie);
    expect(saved.status).toBe(200);
    expect((await put({ data: [], base: '' }, cookie)).status).toBe(409);
    expect((await put({ data: [], base: (await saved.json()).version }, cookie)).status).toBe(200);
  });
});
