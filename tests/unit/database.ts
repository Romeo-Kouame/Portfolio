import { PGlite } from '@electric-sql/pglite';
import { vi } from 'vitest';

// A real Postgres in memory behind the Neon driver's tagged template, so the
// queries are tested as they are written and no online database is touched.
export function useMemoryDatabase(): PGlite {
  const db = new PGlite();
  vi.stubEnv('DATABASE_URL', 'postgres://memory');
  vi.doMock('server-only', () => ({}));
  vi.doMock('@neondatabase/serverless', () => ({
    neon:
      () =>
      async (strings: TemplateStringsArray, ...values: unknown[]) => {
        const text = strings.reduce((sql, part, i) => sql + (i ? `$${i}` : '') + part, '');
        return (await db.query(text, values)).rows;
      },
  }));
  return db;
}
