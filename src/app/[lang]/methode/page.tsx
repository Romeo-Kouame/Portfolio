import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { METHOD_STAGES } from '@/components/brick/scenes';
import { methodExamples } from '@/components/folio/method';
import body from '@/components/page/Body.module.css';
import styles from '@/components/page/Method.module.css';
import { PageHead } from '@/components/page/PageHead';
import { PageTransition } from '@/components/page/PageTransition';
import { CvButton } from '@/components/site/CvButton';
import { ShareButton } from '@/components/site/ShareButton';
import { ButtonLink } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { keyDecision } from '@/lib/approach';
import { getContent } from '@/lib/content';
import { getCopy } from '@/lib/copy';
import { homeTrail } from '@/lib/crumbs';
import { shortName } from '@/lib/format';
import { isLang, localePath, shownLang } from '@/lib/i18n';
import { alternates } from '@/lib/seo';
import { share } from '@/lib/share';

const PATH = '/methode';
/** Enough to show a way of deciding; the others are in each study. */
const DECISIONS = 5;

export async function generateMetadata({ params }: PageProps<'/[lang]/methode'>): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const { title, intro } = getCopy(lang).methodPage;
  return {
    title,
    description: intro,
    alternates: alternates(lang, PATH),
    ...(await share(lang, { title, description: intro, path: PATH, image: { page: 'methode' } })),
  };
}

/** The way of working on one page, to send to someone who is hiring. */
export default async function MethodPage({ params }: PageProps<'/[lang]/methode'>) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const copy = getCopy(lang);
  const page = copy.methodPage;
  const { steps, gives } = copy.method;
  const content = await getContent();
  const examples = methodExamples(content, lang, copy);
  const decisions = [...content.featured, ...content.others]
    .flatMap((project) => {
      const decision = keyDecision(project.decisions, lang);
      return decision?.rejected && decision.why ? [{ project, decision }] : [];
    })
    .slice(0, DECISIONS);

  return (
    <PageTransition>
      <PageHead crumbs={homeTrail(copy, lang, page.title)} title={page.title} intro={copy.method.lead} scene={METHOD_STAGES[METHOD_STAGES.length - 1]} compact>
        <div className={styles.share}>
          <ShareButton title={page.title} slug="methode" label={copy.share} doneLabel={copy.shared} />
        </div>
      </PageHead>

      <div className={body.body}>
        <div className="container">
          <ol className={styles.steps}>
            {steps.map((step, i) => {
              const example = examples[i];
              return (
                <li key={step.title} className={styles.step}>
                  <div className={styles.head}>
                    <span className={styles.number} aria-hidden="true">
                      {i + 1}
                    </span>
                    <h2 className={styles.title}>{step.title}</h2>
                  </div>
                  <div className={styles.text}>
                    <p className={styles.question}>{step.question}</p>
                    <p>{step.text}</p>
                    <dl className={styles.facts}>
                      <div>
                        <dt>{gives}</dt>
                        <dd>{step.output}</dd>
                      </div>
                      {example ? (
                        <div>
                          <dt>
                            <Link href={example.href}>{example.label}</Link>
                          </dt>
                          <dd>{example.text}</dd>
                        </div>
                      ) : null}
                    </dl>
                  </div>
                </li>
              );
            })}
          </ol>

          {decisions.length > 0 ? (
            <section className={styles.decisions} aria-labelledby="decisions-title">
              <h2 id="decisions-title" className={styles.title}>
                {page.decisions}
              </h2>
              <p className={styles.intro}>{page.decisionsIntro}</p>
              <ul>
                {decisions.map(({ project, decision }) => (
                  <li key={project.slug} lang={shownLang(project.decisions, lang)}>
                    <h3>
                      <Link href={localePath(lang, `/projets/${project.slug}`)}>{shortName(project)}</Link>
                    </h3>
                    <dl className={styles.facts}>
                      <div>
                        <dt>{copy.project.chosen}</dt>
                        <dd className={styles.chosen}>{decision.chosen}</dd>
                      </div>
                      <div>
                        <dt>{copy.project.rejected}</dt>
                        <dd>{decision.rejected}</dd>
                      </div>
                      <div>
                        <dt>{copy.project.why}</dt>
                        <dd>{decision.why}</dd>
                      </div>
                    </dl>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <section className={styles.end} aria-labelledby="method-cta">
            <h2 id="method-cta" className={styles.title}>
              {page.ctaTitle}
            </h2>
            <p className={styles.intro}>{page.ctaText}</p>
            <div className={styles.actions}>
              <ButtonLink href={localePath(lang, '/contact')} variant="primary">
                {copy.writeMe}
                <Icon name="arrowRight" data-motion="right" />
              </ButtonLink>
              <CvButton lang={lang} content={content} from="method" variant="outline" />
            </div>
          </section>
        </div>
      </div>
    </PageTransition>
  );
}
