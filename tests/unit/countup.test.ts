import { describe, expect, it } from 'vitest';
import { formatCount, parseCount } from '@/components/motion/CountUp';

describe('counting figures', () => {
  it('counts the number and keeps the words', () => {
    const parsed = parseCount('3 jours');
    expect(parsed?.target).toBe(3);
    expect(formatCount(2, parsed!)).toBe('2 jours');
  });

  it('keeps the thousands separator as typed', () => {
    const parsed = parseCount('6 300');
    expect(parsed?.target).toBe(6300);
    expect(formatCount(1250, parsed!)).toBe('1 250');
  });

  it('leaves decimals and words alone', () => {
    expect(parseCount('1,5 Mo')).toBeNull();
    expect(parseCount('Livré')).toBeNull();
  });
});
