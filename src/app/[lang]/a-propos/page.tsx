import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { RevealText } from '@/components/motion/RevealText';
import styles from '@/components/page/About.module.css';
import { PageHead } from '@/components/page/PageHead';
import { Barcode, Receipt, ReceiptRow, ReceiptRule } from '@/components/receipt/Receipt';
import { TrackedLink } from '@/components/site/TrackedLink';
import { ButtonLink } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { getLanguageLevelLabel } from '@/data/languageLevels';
import { getContent, resumeFor } from '@/lib/content';
import { getCopy } from '@/lib/copy';
import { parseLines } from '@/lib/format';
import { isLang, localePath, pick, shownLang } from '@/lib/i18n';
import { canOptimize } from '@/lib/image';
import { alternates } from '@/lib/seo';

export async function generateMetadata({ params }: PageProps<'/[lang]/a-propos'>): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const copy = getCopy(lang);
  const image = `/og?lang=${lang}&page=a-propos`;
  return {
    title: copy.about.title,
    description: copy.about.intro,
    alternates: alternates(lang, '/a-propos'),
    openGraph: {
      title: copy.about.title,
      description: copy.about.intro,
      url: localePath(lang, '/a-propos'),
      images: [{ url: image, width: 1200, height: 630 }],
    },
    twitter: { card: 'summary_large_image', images: [image] },
  };
}

export default async function AboutPage({ params }: PageProps<'/[lang]/a-propos'>) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const copy = getCopy(lang);
  const content = await getContent();
  const { header } = content;
  const aboutValue = pick(header.about, lang) ? header.about : header.description;
  const about = pick(aboutValue, lang);
  const seeking = pick(header.seeking, lang);
  const availableFrom = pick(header.availableFrom, lang);
  const interests = parseLines(header.interests, lang);
  const resume = resumeFor(content, lang);

  return (
    <>
      <PageHead title={copy.about.title} intro={copy.about.intro} />

      <div className={`container page-body ${styles.layout}`}>
        <div className={styles.portrait}>
          {header.photoUrl ? (
            <Image
              src={header.photoUrl}
              alt={header.name}
              width={640}
              height={800}
              sizes="(max-width: 860px) 70vw, 28rem"
              className={styles.photo}
              unoptimized={!canOptimize(header.photoUrl)}
              priority
            />
          ) : null}
          <p className={`mono ${styles.caption}`}>{header.name}</p>
        </div>

        <div className={styles.body}>
          {about ? (
            <div lang={shownLang(aboutValue, lang)}>
              {about.split(/\n{2,}/).map((paragraph) => (
                <RevealText key={paragraph.slice(0, 24)} text={paragraph} className={styles.text} />
              ))}
            </div>
          ) : null}

          <Receipt className={styles.receipt}>
            <h2 className={styles.receiptTitle}>{copy.about.seeking}</h2>
            <ReceiptRule />
            {seeking ? <p className={styles.seeking}>{seeking}</p> : null}
            {availableFrom || content.contact.address || content.languages.length > 0 ? <ReceiptRule /> : null}
            {availableFrom ? <ReceiptRow label={copy.about.availableFrom}>{availableFrom}</ReceiptRow> : null}
            {content.contact.address ? <ReceiptRow label={copy.about.based}>{pick(content.contact.address, lang)}</ReceiptRow> : null}
            {content.languages.map((item) => (
              <ReceiptRow key={item.id} label={pick(item.name, lang)}>
                {getLanguageLevelLabel(item.level || '', lang)}
              </ReceiptRow>
            ))}
            <ReceiptRule />
            <div className={styles.actions}>
              {resume ? (
                <TrackedLink href={resume} event="cv_download" eventProps={{ from: 'about' }} download={copy.cvFile} variant="ink">
                  <Icon name="download" data-motion="down" />
                  {copy.cv}
                </TrackedLink>
              ) : null}
              <ButtonLink href={localePath(lang, '/contact')} variant="inkOutline">
                {copy.writeMe}
                <Icon name="arrowRight" data-motion="right" />
              </ButtonLink>
            </div>
            <ReceiptRule />
            <Barcode value="ABOUT-0001" />
          </Receipt>

          {interests.length > 0 ? (
            <section aria-labelledby="interests-title">
              <h2 id="interests-title" className={styles.subtitle}>
                {copy.about.interests}
              </h2>
              <ul className={styles.interests} lang={shownLang(header.interests, lang)}>
                {interests.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      </div>
    </>
  );
}
