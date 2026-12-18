import type { Copy } from './copy';
import { localePath } from './i18n';
import type { Lang } from './types';

/** "Home › This page": the way back, on every inner page, phones included. */
export function homeTrail(copy: Copy, lang: Lang, title: string) {
  return {
    label: copy.project.breadcrumb,
    items: [{ href: localePath(lang, '/'), label: copy.folio.sections.home }, { label: title }],
  };
}
