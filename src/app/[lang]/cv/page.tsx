import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import styles from '@/components/page/Cv.module.css';
import { PageTransition } from '@/components/page/PageTransition';
import { PrintButton } from '@/components/page/PrintButton';
import { TrackedLink } from '@/components/site/TrackedLink';
import { Icon } from '@/components/ui/Icon';
import { getContent, resumeFor } from '@/lib/content';
import { getCopy } from '@/lib/copy';
import { displayUrl, formatPeriod, formatPhone, shortName, telHref } from '@/lib/format';
import { isLang, localePath, pick } from '@/lib/i18n';
import { canOptimize } from '@/lib/image';
import { alternates } from '@/lib/seo';
import { SITE_HOST, SITE_URL } from '@/lib/site';

const CATEGORY_ORDER = ['backend', 'frontend', 'database', 'devops', 'design', 'other'];

export async function generateMetadata({ params }: PageProps<'/[lang]/cv'>): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const copy = getCopy(lang);
  return { title: copy.cvPage.title, description: copy.meta.description, alternates: alternates(lang, '/cv') };
}

export default async function CvPage({ params }: PageProps<'/[lang]/cv'>) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const copy = getCopy(lang);
  const content = await getContent();
  const { header, contact } = content;
  const present = copy.career.present;
  const categories = CATEGORY_ORDER.map((category) => ({
    category,
    names: content.skills.filter((skill) => (CATEGORY_ORDER.includes(skill.category || '') ? skill.category : 'other') === category).map((skill) => skill.name),
  })).filter((group) => group.names.length > 0);

  return (
    <PageTransition>
      <div className={styles.page} data-hour="dawn">
        <div className="container">
          <div className={styles.toolbar}>
            <Link href={localePath(lang, '/')} className={styles.back}>
              <Icon name="arrowLeft" size={18} />
              {copy.cvPage.back}
            </Link>
            <div className={styles.toolbarActions}>
              <PrintButton label={copy.cvPage.print} />
              {resumeFor(content, lang) ? (
                <TrackedLink
                  href={resumeFor(content, lang) || ''}
                  event="cv_download"
                  eventProps={{ from: 'cv-page' }}
                  download={copy.cvFile}
                  variant="primary"
                >
                  <Icon name="download" data-motion="down" />
                  {copy.cvPage.download}
                </TrackedLink>
              ) : null}
            </div>
          </div>

          <article className={styles.sheet} aria-labelledby="cv-name">
            <header className={styles.top}>
              {header.photoUrl ? (
                <Image className={styles.photo} src={header.photoUrl} alt="" width={176} height={176} unoptimized={!canOptimize(header.photoUrl)} />
              ) : null}
              <div>
                <h1 id="cv-name" className={styles.name}>
                  {header.name}
                </h1>
                <p className={styles.role}>{pick(header.title, lang)}</p>
                <p className={styles.contact}>
                  {contact.email ? <a href={`mailto:${contact.email}`}>{contact.email}</a> : null}
                  {contact.phone ? <a href={telHref(contact.phone)}>{formatPhone(contact.phone)}</a> : null}
                  {contact.address ? <span>{pick(contact.address, lang)}</span> : null}
                  {contact.linkedIn ? <a href={contact.linkedIn}>{displayUrl(contact.linkedIn)}</a> : null}
                  {contact.github ? <a href={contact.github}>{displayUrl(contact.github)}</a> : null}
                  <a href={SITE_URL}>{SITE_HOST}</a>
                </p>
              </div>
            </header>

            <section className={styles.block}>
              <h2 className={styles.blockTitle}>{copy.cvPage.profile}</h2>
              <p>{pick(header.description, lang)}</p>
            </section>

            <section className={styles.block}>
              <h2 className={styles.blockTitle}>{copy.career.experiences}</h2>
              {content.experiences.map((item) => (
                <div key={item.id} className={styles.entry}>
                  <span className={styles.when}>{formatPeriod(item.startYear, item.endYear, lang, present)}</span>
                  <span className={styles.what}>
                    {pick(item.jobtitle, lang)} <span className={styles.where}>· {item.company}</span>
                  </span>
                </div>
              ))}
            </section>

            <section className={styles.block}>
              <h2 className={styles.blockTitle}>{copy.cvPage.projects}</h2>
              {content.featured.map((project) => (
                <div key={project.slug} className={styles.entry}>
                  <span className={styles.when}>{pick(project.domain, lang)}</span>
                  <span className={styles.what}>{shortName(project)}</span>
                  <p className={styles.desc}>{pick(project.projectDesc, lang)}</p>
                </div>
              ))}
            </section>

            <section className={styles.block}>
              <h2 className={styles.blockTitle}>{copy.career.education}</h2>
              {content.education.map((item) => (
                <div key={item.id} className={styles.entry}>
                  <span className={styles.when}>{formatPeriod(item.startYear, item.endYear, lang, present)}</span>
                  <span className={styles.what}>
                    {pick(item.diploma, lang)}
                    {pick(item.field, lang) ? `, ${pick(item.field, lang)}` : ''} <span className={styles.where}>· {pick(item.institution, lang)}</span>
                  </span>
                </div>
              ))}
            </section>

            <section className={styles.block}>
              <h2 className={styles.blockTitle}>{copy.career.stack}</h2>
              <dl className={styles.skills}>
                {categories.map((group) => (
                  <div key={group.category}>
                    <dt>{copy.career.categories[group.category]}</dt>
                    <dd>{group.names.join(', ')}</dd>
                  </div>
                ))}
              </dl>
            </section>
          </article>
        </div>
      </div>
    </PageTransition>
  );
}
