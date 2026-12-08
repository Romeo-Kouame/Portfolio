import Image from 'next/image';
import type { CSSProperties } from 'react';
import { Magnetic } from '@/components/motion/Magnetic';
import { Tilt } from '@/components/motion/Tilt';
import { LeadReceipt } from '@/components/project/LeadReceipt';
import { Icon } from '@/components/ui/Icon';
import { ButtonLink } from '@/components/ui/Button';
import { TrackedLink } from '@/components/site/TrackedLink';
import { resumeFor, type Content, type SluggedProject } from '@/lib/content';
import { getCopy } from '@/lib/copy';
import { localePath, pick } from '@/lib/i18n';
import { canOptimize } from '@/lib/image';
import type { Lang } from '@/lib/types';
import styles from './Hero.module.css';

interface Props {
  lang: Lang;
  content: Content;
  lead?: SluggedProject;
}

export function Hero({ lang, content, lead }: Props) {
  const copy = getCopy(lang);
  const { header } = content;
  const resume = resumeFor(content, lang);
  const tagline = pick(header.tagline, lang) || pick(header.title, lang);
  const busy = header.availabilityStatus === 'busy';
  const availability = pick(header.availabilityLabel, lang) || (busy ? copy.busy : copy.available);
  const words = tagline.split(/\s+/).filter(Boolean);

  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <div className={`container ${styles.grid}`}>
        <div className={styles.copy}>
          <div className={styles.identity}>
            {header.photoUrl ? (
              <Image
                className={styles.photo}
                src={header.photoUrl}
                alt={header.name}
                width={136}
                height={136}
                priority
                unoptimized={!canOptimize(header.photoUrl)}
              />
            ) : null}
            <div>
              <p className={styles.name}>{header.name}</p>
              <p className={styles.status}>
                <span className={styles.dot} data-busy={busy} aria-hidden="true" />
                {availability}
              </p>
            </div>
          </div>

          <h1 id="hero-title" className={styles.title}>
            {words.map((word, i) => (
              <span key={`${word}-${i}`}>
                <span className={styles.word} style={{ '--i': i } as CSSProperties}>
                  {word}
                </span>{' '}
              </span>
            ))}
          </h1>

          {header.title ? <p className={styles.role}>{pick(header.title, lang)}</p> : null}

          <div className={styles.actions}>
            {resume ? (
              <Magnetic>
                <TrackedLink href={resume} event="cv_download" eventProps={{ from: 'hero' }} download={copy.cvFile} variant="primary">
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
        </div>

        {lead ? (
          <div className={styles.printer}>
            <div className={styles.slot} aria-hidden="true">
              <span className={styles.led}>{copy.hero.issuedIn}</span>
              <span>{lead.date || ''}</span>
            </div>
            <div className={styles.track}>
              <Tilt>
                <div className={styles.tilt}>
                  <LeadReceipt project={lead} lang={lang} className={styles.feed} slam />
                </div>
              </Tilt>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
