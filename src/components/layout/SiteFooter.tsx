import Link from 'next/link';
import { Icon, type IconName } from '@/components/ui/Icon';
import type { Content } from '@/lib/content';
import { getCopy } from '@/lib/copy';
import { externalUrl, formatDate } from '@/lib/format';
import { localePath, pick } from '@/lib/i18n';
import type { Lang } from '@/lib/types';
import { CopyButton } from '@/components/contact/CopyButton';
import { Mark } from './Mark';
import { Preferences } from './Preferences';
import { ShortcutsButton } from './ShortcutsButton';
import styles from './SiteFooter.module.css';

const SOCIAL_ICONS: Record<string, IconName> = { github: 'github', linkedIn: 'linkedin', whatsapp: 'whatsapp' };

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

export function SiteFooter({ lang, content }: { lang: Lang; content: Content }) {
  const copy = getCopy(lang);
  const socials = socialLinks(content, copy.socials);
  const year = new Date().getFullYear();

  return (
    <footer className={styles.footer} data-field="blue" data-studs="" data-defer="" data-print="hide">
      <div className="container">
        <div className={styles.grid}>
          <div className={styles.about}>
            <p className={styles.name}>
              <Mark size={30} />
              {content.header.name}
            </p>
            <p className={styles.role}>{pick(content.header.title, lang)}</p>
            {content.contact.email ? (
              <p className={styles.mail}>
                <a href={`mailto:${content.contact.email}`}>{content.contact.email}</a>
                <CopyButton value={content.contact.email} label={copy.contact.copy} doneLabel={copy.contact.copied} accessibleLabel={copy.contact.copyEmail} />
              </p>
            ) : null}
          </div>
          <nav aria-label={copy.nav.label}>
            <ul className={styles.list}>
              <li>
                <Link href={localePath(lang, '/')}>{copy.nav.home}</Link>
              </li>
              <li>
                <Link href={localePath(lang, '/projets')}>{copy.nav.projects}</Link>
              </li>
              <li>
                <Link href={localePath(lang, '/parcours')}>{copy.nav.career}</Link>
              </li>
              <li>
                <Link href={localePath(lang, '/a-propos')}>{copy.nav.about}</Link>
              </li>
              <li>
                <Link href={localePath(lang, '/contact')}>{copy.nav.contact}</Link>
              </li>
              {content.uses.length > 0 ? (
                <li>
                  <Link href={localePath(lang, '/outils')}>{copy.uses.title}</Link>
                </li>
              ) : null}
              <li>
                <Link href={localePath(lang, '/cv')}>{copy.cvPage.title}</Link>
              </li>
              <li>
                <Link href={localePath(lang, '/accessibilite')}>{copy.accessibility.title}</Link>
              </li>
            </ul>
          </nav>
          <ul className={styles.list} aria-label={copy.contact.channels}>
            {socials.map((social) => (
              <li key={social.key}>
                <a href={social.href} target="_blank" rel="noopener noreferrer">
                  <Icon name={social.icon} size={18} />
                  {social.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className={styles.settings}>
          <Preferences copy={copy.prefs} withKeys />
          <ShortcutsButton label={copy.shortcuts.open} />
        </div>
        <div className={styles.bottom}>
          <p>
            © {year} {content.header.name}.{' '}
            {content.updatedAt ? (
              <>
                {copy.footer.updated} <time dateTime={content.updatedAt}>{formatDate(content.updatedAt, lang)}</time>.
              </>
            ) : null}
          </p>
          <a href="#top" className={styles.top}>
            <Icon name="arrowUp" size={16} />
            {copy.footer.top}
          </a>
        </div>
      </div>
    </footer>
  );
}
