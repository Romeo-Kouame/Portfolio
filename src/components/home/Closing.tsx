import { CopyButton } from '@/components/contact/CopyButton';
import { Magnetic } from '@/components/motion/Magnetic';
import { TrackedLink } from '@/components/site/TrackedLink';
import { SunriseSky } from '@/components/sky/SunriseSky';
import { ButtonLink } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { resumeFor, type Content } from '@/lib/content';
import { getCopy } from '@/lib/copy';
import { localePath } from '@/lib/i18n';
import type { Lang } from '@/lib/types';
import styles from './Closing.module.css';

/** The night is over: the sun comes up behind the question, and the flight goes home. */
export function Closing({ lang, content }: { lang: Lang; content: Content }) {
  const copy = getCopy(lang);
  const resume = resumeFor(content, lang);
  const { email } = content.contact;
  return (
    <section className={styles.closing} data-hour="sunrise" aria-labelledby="close-title">
      <SunriseSky />
      <div className={`container ${styles.inner}`}>
        <h2 id="close-title" className={styles.title}>
          {copy.contact.homeTitle}
        </h2>
        <p className={styles.text}>{copy.contact.homeText}</p>
        <div className={styles.actions}>
          {resume ? (
            <Magnetic>
              <TrackedLink href={resume} event="cv_download" eventProps={{ from: 'closing' }} download={copy.cvFile} variant="primary">
                <Icon name="download" data-motion="down" />
                {copy.cv}
              </TrackedLink>
            </Magnetic>
          ) : null}
          <Magnetic>
            <ButtonLink href={localePath(lang, '/contact')} variant="outline">
              {copy.writeMe}
              <Icon name="arrowRight" data-motion="right" />
            </ButtonLink>
          </Magnetic>
        </div>
        {email ? (
          <p className={styles.mail}>
            <a href={`mailto:${email}`}>{email}</a>
            <CopyButton value={email} label={copy.contact.copy} doneLabel={copy.contact.copied} accessibleLabel={copy.contact.copyEmail} />
          </p>
        ) : null}
      </div>
    </section>
  );
}
