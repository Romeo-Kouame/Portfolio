import { describe, expect, it } from 'vitest';
import { projectsData } from '@/data/defaults';
import { validateSection } from '@/server/schemas';

describe('content validation', () => {
  it('accepts the default projects', () => {
    expect(validateSection('projects', projectsData).ok).toBe(true);
  });

  it('refuses a project without a name', () => {
    const result = validateSection('projects', [{ id: 1, projectName: ' ' }]);
    expect(result.ok).toBe(false);
  });

  it('refuses links that would run code', () => {
    const result = validateSection('projects', [{ id: 1, projectName: 'X', demo: 'javascript:alert(1)' }]);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(/Lien invalide/);
  });

  it('accepts web addresses, site paths and bare domains', () => {
    for (const demo of ['https://example.com', '/files/cv.pdf', 'esatic-polo.vercel.app', '']) {
      expect(validateSection('projects', [{ id: 1, projectName: 'X', demo }]).ok).toBe(true);
    }
  });

  it('expects a list for list sections', () => {
    expect(validateSection('skills', { id: 1 }).ok).toBe(false);
  });
});
