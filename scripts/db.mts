// Shared by the maintenance scripts: the database connection from the
// environment (.env.local after `vercel env pull`, or CI secrets).
import { neon } from '@neondatabase/serverless';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local', quiet: true });
dotenv.config({ quiet: true });

export function connect() {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.POSTGRES_URL_NON_POOLING;
  if (!url) {
    console.error('DATABASE_URL manquant : lancez `vercel env pull .env.local` ou définissez la variable.');
    process.exit(1);
  }
  return neon(url);
}
