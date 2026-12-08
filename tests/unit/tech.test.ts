import { describe, expect, it } from 'vitest';
import { normalizeTags, usesSkill } from '@/lib/tech';

describe('technology names', () => {
  it('writes each technology one way and removes duplicates', () => {
    expect(normalizeTags(['React JS', 'react', 'Render.com', ' Django ', ''])).toEqual(['React', 'Render', 'Django']);
  });

  it('matches tags to skills, frameworks counting for their language', () => {
    expect(usesSkill(['Django REST Framework'], 'Django')).toBe(true);
    expect(usesSkill(['Django'], 'Python')).toBe(true);
    expect(usesSkill(['GitHub Actions'], 'Git')).toBe(false);
  });
});
