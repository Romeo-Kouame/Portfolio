import { Clock } from '@/components/layout/Clock';
import { socialLinks } from '@/components/layout/SiteFooter';
import { Icon } from '@/components/ui/Icon';
import type { Content } from '@/lib/content';
import { whatsappWith } from '@/lib/contact';
import { getCopy } from '@/lib/copy';
import { externalUrl, formatPhone, telHref } from '@/lib/format';
import { pick } from '@/lib/i18n';
import type { Lang } from '@/lib/types';
import styles from '../home/Sections.module.css';
import { CopyButton } from './CopyButton';

/** Direct ways to reach Roméo. */
export function Channels({ lang, content, withAddress = false }: { lang: Lang; content: Content; withAddress?: boolean }) {
  const copy = getCopy(lang);
  const { email, phone } = content.contact;
  const address = pick(content.contact.address, lang);
  const booking = externalUrl(content.contact.booking);
  const socials = socialLinks(content, copy.socials);

  return (
    <ul className={styles.channels}>
      {email ? (
        <li>
          <span className={styles.channelLabel}>{copy.contact.email}</span>
          <div className={styles.channelRow}>
            <a className={styles.channel} href={`mailto:${email}`}>
              <Icon name="mail" />
              {email}
            </a>
            <CopyButton value={email} label={copy.contact.copy} doneLabel={copy.contact.copied} accessibleLabel={copy.contact.copyEmail} />
          </div>
        </li>
      ) : null}
      {phone ? (
        <li>
          <span className={styles.channelLabel}>{copy.contact.phone}</span>
          <a className={styles.channel} href={telHref(phone)}>
            <Icon name="phone" />
            {formatPhone(phone)}
          </a>
        </li>
      ) : null}
      {withAddress && address ? (
        <li>
          <span className={styles.channelLabel}>{copy.contact.address}</span>
          <p className={styles.channel}>
            <Icon name="pin" />
            {address}
          </p>
          <p className={styles.channelLabel}>
            {copy.contact.localTime}
            {copy.colon}
            <Clock label={copy.clock} />
          </p>
        </li>
      ) : null}
      {withAddress && booking ? (
        <li>
          <a className={styles.channel} href={booking} target="_blank" rel="noopener noreferrer">
            <Icon name="calendar" />
            {copy.contact.booking}
            <Icon name="arrowUpRight" size={16} />
          </a>
        </li>
      ) : null}
      {socials.map((social) => (
        <li key={social.key}>
          <a
            className={styles.channel}
            href={social.key === 'whatsapp' ? whatsappWith(social.href, copy.contact.whatsappText) : social.href}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Icon name={social.icon} />
            {social.label}
            <Icon name="arrowUpRight" size={16} />
          </a>
        </li>
      ))}
      {withAddress ? (
        <li>
          <a className={styles.channel} href="/contact.vcf" download="romeo-kouame.vcf">
            <Icon name="card" />
            {copy.contact.saveCard}
          </a>
        </li>
      ) : null}
    </ul>
  );
}
