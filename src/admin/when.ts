/** "17 déc. 2026, 14:05" */
export const when = (iso: string) => new Date(iso).toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' });

export const errorText = (error: unknown, fallback: string) => (error instanceof Error && error.message ? error.message : fallback);
