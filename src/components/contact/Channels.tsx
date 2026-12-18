import { socialLinks } from '@/components/layout/SiteFooter';
import { Icon } from '@/components/ui/Icon';
import type { Content } from '@/lib/content';
import { whatsappWith } from '@/lib/contact';
import { getCopy } from '@/lib/copy';
import { formatPhone, telHref } from '@/lib/format';
import type { Lang } from '@/lib/types';
import styles from '../home/Sections.module.css';
import { CopyButton } from './CopyButton';

/** The direct ways to reach Roméo, beside the form: e-mail, a call and WhatsApp. */
export function Channels({ lang, content }: { lang: Lang; content: Content }) {
  const copy = getCopy(lang);
  const { email, phone } = content.contact;
  const whatsapp = socialLinks(content, copy.socials).find((social) => social.key === 'whatsapp');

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
      {whatsapp ? (
        <li>
          <a className={styles.channel} href={whatsappWith(whatsapp.href, copy.contact.whatsappText)} target="_blank" rel="noopener noreferrer">
            <Icon name={whatsapp.icon} />
            {whatsapp.label}
            <Icon name="arrowUpRight" size={16} />
          </a>
        </li>
      ) : null}
    </ul>
  );
}
