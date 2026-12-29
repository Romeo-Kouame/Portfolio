import Image from 'next/image';
import { Mark } from '@/components/layout/Mark';
import { Icon, type IconName } from '@/components/ui/Icon';
import { canOptimize } from '@/lib/image';
import { CardSync } from './CardSync';
import { Typewriter } from './Typewriter';
import type { WorkItem } from './work';
import styles from './ProfileCard.module.css';

interface Props {
  name: string;
  photo?: string;
  bio: string;
  hello: string;
  words: string[];
  /** "Available · full-time or freelance": the detail is left out while busy. */
  availability: { label: string; busy: boolean; detail?: string };
  socials: { key: string; label: string; href: string; icon: IconName }[];
  /** The contact card to save in a phone's address book. */
  vcard?: { href: string; label: string };
  talk: string;
  cv?: { href: string; label: string; file: string; note?: string };
  work: WorkItem[];
  /** "Project 2 of 4", for the counter. */
  positionLabel: (i: number, n: number) => string;
  openLabel: string;
}

/**
 * The portrait card. On wide screens it stays put on the left while the page
 * scrolls; when a project of the "Work" section passes the middle of the
 * screen, the card turns into that project's sheet (CardSync). The sheets are
 * copies for the eye: the same facts are in the section itself, for every
 * reader, so the copies are hidden from assistive technologies.
 */
export function ProfileCard({ name, photo, bio, hello, words, availability, socials, vcard, talk, cv, work, positionLabel, openLabel }: Props) {
  const total = work.length;
  return (
    <aside id="card" className={styles.card} aria-label={name} data-print="hide">
      <div className={styles.profile}>
        <div className={styles.photoBox}>
          {photo ? (
            <Image
              className={styles.photo}
              src={photo}
              alt=""
              fill
              priority
              sizes="(min-width: 64rem) 31vw, (min-width: 40rem) 45vw, 100vw"
              unoptimized={!canOptimize(photo)}
            />
          ) : null}
          <div className={styles.shade} />
        </div>

        <a className={styles.mark} href="#accueil" aria-label={name}>
          <Mark size={40} />
        </a>

        {socials.length > 0 || vcard ? (
          <ul className={styles.socials}>
            {socials.map((social) => (
              <li key={social.key}>
                <a className={styles.round} href={social.href} target="_blank" rel="noopener noreferrer" aria-label={social.label} title={social.label}>
                  <Icon name={social.icon} size={18} />
                </a>
              </li>
            ))}
            {vcard ? (
              <li>
                <a className={styles.round} href={vcard.href} download aria-label={vcard.label} title={vcard.label} data-track="vcard_saved">
                  <Icon name="userPlus" size={18} />
                </a>
              </li>
            ) : null}
          </ul>
        ) : null}

        <p className={styles.tab} data-busy={availability.busy ? '' : undefined}>
          <span className={styles.dot} aria-hidden="true" />
          {availability.label}
          {availability.detail && !availability.busy ? <span className={styles.tabDetail}> · {availability.detail}</span> : null}
        </p>

        <div className={styles.foot}>
          <Typewriter className={styles.hello} hello={hello} words={words} />
          <p className={styles.bio}>{bio}</p>
          <div className={styles.actions}>
            <a className={styles.talk} href="#contact" data-track="talk_clicked" data-track-props='{"from":"card"}' data-magnet="">
              <span className={styles.talkIcon} aria-hidden="true">
                <Icon name="arrowUpRight" size={18} />
              </span>
              <span className={styles.talkLabel}>{talk}</span>
            </a>
            {cv ? (
              <a className={styles.cv} href={cv.href} download={cv.file} data-track="cv_download" data-track-props='{"from":"card"}'>
                <Icon name="download" size={18} />
                <span>
                  {cv.label}
                  {cv.note ? <span className={styles.note}> ({cv.note})</span> : null}
                </span>
              </a>
            ) : null}
          </div>
        </div>
      </div>

      {total > 0 ? (
        <div className={styles.panes} aria-hidden="true">
          {work.map((item, i) => (
            <div key={item.slug} className={styles.pane} data-pane={i}>
              <Image className={styles.paneBack} src={item.image.url} alt="" fill sizes="20vw" quality={40} unoptimized={!canOptimize(item.image.url)} />
              <div className={styles.paneBody}>
                <p className={styles.paneName}>{item.name}</p>
                {/* The card on the right says what it does; here, its screen in full. */}
                <div className={styles.paneShot}>
                  <Image src={item.image.url} alt="" fill sizes="22rem" unoptimized={!canOptimize(item.image.url)} />
                </div>
                {item.facts.length > 0 ? (
                  <dl className={styles.paneFacts}>
                    {item.facts.map((fact) => (
                      <div key={fact.label}>
                        <dt>{fact.label}</dt>
                        <dd>{fact.value}</dd>
                      </div>
                    ))}
                  </dl>
                ) : null}
                {item.tags.length > 0 ? (
                  <ul className={styles.paneTags}>
                    {item.tags.map((tag) => (
                      <li key={tag}>{tag}</li>
                    ))}
                  </ul>
                ) : null}
              </div>
              <div className={styles.paneFoot}>
                <a className={styles.talk} href={item.href} tabIndex={-1}>
                  <span className={styles.talkIcon}>
                    <Icon name="arrowUpRight" size={18} />
                  </span>
                  <span className={styles.talkLabel}>{openLabel}</span>
                </a>
                <p className={styles.count} title={positionLabel(i + 1, total)}>
                  <span>{String(i + 1).padStart(2, '0')}</span> / {String(total).padStart(2, '0')}
                </p>
              </div>
            </div>
          ))}
        </div>
      ) : null}
      <CardSync />
    </aside>
  );
}
