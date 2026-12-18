// Shapes shared by the admin editors.

import type { ReactNode } from 'react';

export type FieldType = 'text' | 'textarea' | 'bilingual-text' | 'bilingual-textarea' | 'image' | 'file' | 'tags' | 'select' | 'month' | 'checkbox' | 'gallery';

export interface FieldOption {
  value: string;
  label: string;
}

export interface FieldConfig {
  key: string;
  label: string;
  type: FieldType;
  hint?: string;
  options?: FieldOption[];
  accept?: string;
  allowPresent?: boolean;
  placeholder?: string;
}

export type Bilingual = { fr?: string; en?: string };

/** One entry of a list section, or the single object of an object section. */
export type Entry = Record<string, unknown> & { id?: number };

export interface SectionConfig {
  kind: 'object' | 'list';
  title: string;
  /** A sentence shown under the title. */
  intro?: string;
  fallback: unknown;
  fields: FieldConfig[];
  summarize?: (item: Entry) => string;
  /** Offer to import entries added to the code defaults. */
  importDefaults?: boolean;
  /** Shown above the form while an entry is edited. */
  preview?: (item: Entry) => ReactNode;
  /** The public page the preview opens. */
  previewPath?: string | ((item?: Entry) => string);
}

export interface GalleryImage {
  url: string;
  blur?: string;
  alt?: Bilingual;
  caption?: Bilingual;
}
