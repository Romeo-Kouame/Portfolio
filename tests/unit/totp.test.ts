import { describe, expect, it } from 'vitest';
import { base32Decode, base32Encode, totp, verifyTotp } from '@/server/totp';

// RFC 6238 test secret: the ASCII string "12345678901234567890".
const SECRET = base32Encode(Buffer.from('12345678901234567890'));

describe('two-factor codes', () => {
  it('matches the RFC 6238 test vectors (6 digits)', () => {
    expect(totp(SECRET, 59_000)).toBe('287082');
    expect(totp(SECRET, 1_111_111_109_000)).toBe('081804');
    expect(totp(SECRET, 1_234_567_890_000)).toBe('005924');
  });

  it('accepts the codes around now, refuses the rest', () => {
    const now = 1_700_000_000_000;
    expect(verifyTotp(SECRET, totp(SECRET, now), now)).toBe(true);
    expect(verifyTotp(SECRET, totp(SECRET, now - 30_000), now)).toBe(true);
    expect(verifyTotp(SECRET, totp(SECRET, now - 120_000), now)).toBe(false);
    expect(verifyTotp(SECRET, '12345', now)).toBe(false);
    expect(verifyTotp(SECRET, undefined, now)).toBe(false);
  });

  it('round-trips base32', () => {
    const bytes = Buffer.from([0, 1, 2, 250, 251, 252]);
    expect(base32Decode(base32Encode(bytes))).toEqual(bytes);
  });
});
