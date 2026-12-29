import Link from 'next/link';
import { Icon, type IconName } from '@/components/ui/Icon';
import type { Content } from '@/lib/content';
import { getCopy } from '@/lib/copy';
import { externalUrl, formatDate } from '@/lib/format';
import { localePath } from '@/lib/i18n';
import type { Lang } from '@/lib/types';
import { Mark } from './Mark';
import { PageEnd } from './PageEnd';
import { PaletteButton } from './Palette';
import styles from './SiteFooter.module.css';

const SOCIAL_ICONS: Record<string, IconName> = { github: 'github', linkedIn: 'linkedin', whatsapp: 'whatsapp', facebook: 'facebook', instagram: 'instagram' };

export function socialLinks(content: Content, labels: Record<string, string>) {
  return Object.keys(labels)
    .map((key) => ({
      key,
      label: labels[key],
      href: externalUrl(content.contact[key] as string | undefined),
      icon: SOCIAL_ICONS[key] || ('globe' as IconName),
    }))
    .filter((link) => link.href);
}

/** "Adjoussou Roméo Kouamé" -> ["Roméo", "Kouamé"]: the name the footer sets large. */
function bigName(name: string): [string, string] {
  const words = name.trim().split(/\s+/);
  if (words.length === 1) return [words[0], ''];
  return [words[words.length - 2], words[words.length - 1]];
}

export function SiteFooter({ lang, content }: { lang: Lang; content: Content }) {
  const copy = getCopy(lang);
  const socials = socialLinks(content, copy.socials);
  const year = new Date().getFullYear();
  const [first, last] = bigName(content.header.name);
  const pages = [
    { href: '/projets', label: copy.nav.projects },
    { href: '/methode', label: copy.methodPage.title },
    { href: '/parcours', label: copy.nav.career },
    { href: '/a-propos', label: copy.nav.about },
    { href: '/contact', label: copy.nav.contact },
    ...(content.uses.length > 0 ? [{ href: '/outils', label: copy.uses.title }] : []),
    { href: '/cv', label: copy.cvPage.title },
    { href: '/accessibilite', label: copy.accessibility.title },
    { href: '/confidentialite', label: copy.privacyPage.title },
  ];

  return (
    <footer className={styles.footer} data-print="hide">
      <div className={styles.inner}>
        <div className={styles.links}>
          <nav aria-label={copy.nav.label}>
            <ul className={styles.pages}>
              {pages.map((page) => (
                <li key={page.href}>
                  <Link href={localePath(lang, page.href)}>{page.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className={styles.tools}>
            <PaletteButton label={copy.palette.label} className={`${styles.settings} ${styles.find}`} />
            {/* The settings of the rail, also from here (wide screens, where the rail is). */}
            <button type="button" className={styles.settings} popoverTarget="settings">
              <Icon name="gear" size={16} />
              {copy.folio.settings}
            </button>
          </div>
          {socials.length > 0 ? (
            <ul className={styles.socials} aria-label={copy.contact.channels}>
              {socials.map((social) => (
                <li key={social.key}>
                  <a href={social.href} target="_blank" rel="noopener noreferrer" aria-label={social.label} title={social.label}>
                    <Icon name={social.icon} size={18} />
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <div className={styles.end}>
          <p>{copy.footer.end}</p>
          <a className={styles.top} href="#top">
            {copy.footer.top}
            <Icon name="arrowUp" size={16} />
          </a>
        </div>

        <div className={styles.word} aria-hidden="true">
          <span className={styles.solid}>{first}</span>
          {last ? <span className={styles.hollow}>{last}</span> : null}
          <span className={styles.seal}>
            <Mark size={34} />
          </span>
        </div>

        <div className={styles.bottom}>
          <p>
            {copy.folio.rights}
            <br />© {year} {content.header.name}
          </p>
          {content.updatedAt ? (
            <p className={styles.updated}>
              {copy.footer.updated} <time dateTime={content.updatedAt}>{formatDate(content.updatedAt, lang)}</time>
            </p>
          ) : null}
        </div>
      </div>
      <PageEnd />
    </footer>
  );
}
