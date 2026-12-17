import { CopyButton } from '@/components/contact/CopyButton';
import { Model } from '@/components/brick/Model';
import { FINISHED } from '@/components/brick/scenes';
import { CvButton } from '@/components/site/CvButton';
import { ButtonLink } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import type { Content } from '@/lib/content';
import { getCopy } from '@/lib/copy';
import { localePath } from '@/lib/i18n';
import type { Lang } from '@/lib/types';
import styles from './Closing.module.css';

/** The last step of the book, on yellow: the finished model, and the two ways to go on. */
export function Closing({ lang, content }: { lang: Lang; content: Content }) {
  const copy = getCopy(lang);
  const { email } = content.contact;
  return (
    <section className={styles.closing} data-field="yellow" data-studs="" data-defer="" aria-labelledby="close-title">
      <div className={`container ${styles.inner}`}>
        <div className={styles.copy}>
          <h2 id="close-title" className={styles.title}>
            {copy.contact.homeTitle}
          </h2>
          <p className={styles.text}>{copy.contact.homeText}</p>
          <div className={styles.actions}>
            <CvButton lang={lang} content={content} from="closing" />
            <ButtonLink href={localePath(lang, '/contact')} variant="outline">
              {copy.writeMe}
              <Icon name="arrowRight" data-motion="right" />
            </ButtonLink>
          </div>
          {email ? (
            <p className={styles.mail}>
              <a href={`mailto:${email}`}>{email}</a>
              <CopyButton value={email} label={copy.contact.copy} doneLabel={copy.contact.copied} accessibleLabel={copy.contact.copyEmail} />
            </p>
          ) : null}
        </div>
        <div className={styles.figure}>
          <Model bricks={FINISHED} unit={26} lift={0} className={styles.model} />
        </div>
      </div>
    </section>
  );
}
