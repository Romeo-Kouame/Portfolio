import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { HEAD_SCENES } from '@/components/brick/scenes';
import styles from '@/components/page/About.module.css';
import { PageHead } from '@/components/page/PageHead';
import { PageTransition } from '@/components/page/PageTransition';
import { CvButton } from '@/components/site/CvButton';
import { ButtonLink } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { getLanguageLevelLabel } from '@/data/languageLevels';
import { getContent } from '@/lib/content';
import { getCopy } from '@/lib/copy';
import { parseLines } from '@/lib/format';
import { isLang, localePath, pick, shownLang } from '@/lib/i18n';
import { canOptimize } from '@/lib/image';
import { personSchema } from '@/lib/person';
import { absoluteUrl, alternates, jsonLd } from '@/lib/seo';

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

  const facts = [
    ...(availableFrom ? [{ label: copy.about.availableFrom, value: availableFrom }] : []),
    ...(content.contact.address ? [{ label: copy.about.based, value: pick(content.contact.address, lang) }] : []),
    ...content.languages.map((item) => ({ label: pick(item.name, lang), value: getLanguageLevelLabel(item.level || '', lang) })),
  ];

  const profile = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    url: absoluteUrl(localePath(lang, '/a-propos')),
    inLanguage: lang,
    dateModified: content.updatedAt || undefined,
    mainEntity: personSchema(content, lang),
  };

  return (
    <PageTransition>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(profile)} />
      <PageHead title={copy.about.title} intro={copy.about.intro} scene={HEAD_SCENES.about} />

      <div className={styles.page} data-field="paper">
        <div className={`container ${styles.layout}`}>
          {header.photoUrl ? (
            <div className={styles.portrait}>
              <Image
                src={header.photoUrl}
                alt={header.name}
                width={806}
                height={1023}
                sizes="(max-width: 56rem) 80vw, 36rem"
                className={styles.photo}
                unoptimized={!canOptimize(header.photoUrl)}
                priority
              />
            </div>
          ) : null}
          {about ? (
            <div lang={shownLang(aboutValue, lang)} className={styles.text}>
              {about.split(/\n{2,}/).map((paragraph) => (
                <p key={paragraph.slice(0, 24)}>{paragraph}</p>
              ))}
            </div>
          ) : null}
        </div>
      </div>

      <section className={styles.seekingBand} data-field="yellow" data-studs="" aria-labelledby="seeking-title">
        <div className={`container ${styles.seekingGrid}`}>
          <div>
            <h2 id="seeking-title" className={styles.title}>
              {copy.about.seeking}
            </h2>
            {seeking ? <p className={styles.seeking}>{seeking}</p> : null}
            <div className={styles.actions}>
              <CvButton lang={lang} content={content} from="about" />
              <ButtonLink href={localePath(lang, '/contact')} variant="outline">
                {copy.writeMe}
                <Icon name="arrowRight" data-motion="right" />
              </ButtonLink>
            </div>
          </div>
          <dl className={styles.facts}>
            {facts.map((fact) => (
              <div key={fact.label}>
                <dt>{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {interests.length > 0 ? (
        <section className={styles.interestsBand} data-field="sky" data-studs="" aria-labelledby="interests-title">
          <div className="container">
            <h2 id="interests-title" className={styles.subtitle}>
              {copy.about.interests}
            </h2>
            <ul className={styles.interests} lang={shownLang(header.interests, lang)}>
              {interests.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
    </PageTransition>
  );
}
