'use client';

import { useEffect } from 'react';
import { writeLocalDraft } from './localDraft';

/**
 * While `work` holds something, it is kept in this browser and leaving the page
 * asks first. `onDirty` tells the dashboard, which asks before changing tabs.
 */
export function useUnsaved(section: string, work: unknown, onDirty: (dirty: boolean) => void): void {
  const dirty = work !== null && work !== undefined;

  useEffect(() => {
    onDirty(dirty);
    return () => onDirty(false);
  }, [dirty, onDirty]);

  useEffect(() => {
    if (!dirty) return undefined;
    const id = window.setTimeout(() => writeLocalDraft(section, work), 400);
    return () => window.clearTimeout(id);
  }, [section, work, dirty]);

  useEffect(() => {
    if (!dirty) return undefined;
    const ask = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', ask);
    return () => window.removeEventListener('beforeunload', ask);
  }, [dirty]);
}
