import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { HEAD_SCENES } from '@/components/brick/scenes';
import { Channels } from '@/components/contact/Channels';
import { ContactForm, ContactFormFromLink } from '@/components/contact/ContactForm';
import styles from '@/components/home/Sections.module.css';
import body from '@/components/page/Body.module.css';
import { PageHead } from '@/components/page/PageHead';
import { PageTransition } from '@/components/page/PageTransition';
import { getContent } from '@/lib/content';
import { getCopy } from '@/lib/copy';
import { homeTrail } from '@/lib/crumbs';
import { shortName } from '@/lib/format';
import { isLang } from '@/lib/i18n';
import { alternates } from '@/lib/seo';
import { share } from '@/lib/share';

export async function generateMetadata({ params }: PageProps<'/[lang]/contact'>): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const copy = getCopy(lang);
  return {
    title: copy.contact.title,
    description: copy.contact.intro,
    alternates: alternates(lang, '/contact'),
    ...(await share(lang, { title: copy.contact.title, description: copy.contact.intro, path: '/contact', image: { page: 'contact' } })),
  };
}

export default async function ContactPage({ params }: PageProps<'/[lang]/contact'>) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const copy = getCopy(lang);
  const content = await getContent();
  const projects = Object.fromEntries(content.projects.map((project) => [project.slug, shortName(project)]));
  const direct = { email: content.contact.email, whatsapp: content.contact.whatsapp };
  // Only the form's own wording travels to the browser.
  const formCopy = { form: copy.contact.form, aboutProject: copy.project.aboutProject('{name}') };

  return (
    <PageTransition>
      <PageHead crumbs={homeTrail(getCopy(lang), lang, copy.contact.title)} title={copy.contact.title} intro={copy.contact.intro} scene={HEAD_SCENES.contact} />
      <div className={body.body} data-field="paper">
        <div className={`container ${styles.contactGrid}`}>
          {/* The quick ways first: on a phone they sit above the form; on a wide screen, beside it. */}
          <section className={styles.channelsSide} aria-labelledby="channels-title">
            <h2 id="channels-title" className={styles.channelsTitle}>
              {copy.contact.channels}
            </h2>
            <Channels lang={lang} content={content} />
          </section>
          <Suspense fallback={<ContactForm lang={lang} copy={formCopy} direct={direct} />}>
            <ContactFormFromLink lang={lang} copy={formCopy} direct={direct} projects={projects} />
          </Suspense>
        </div>
      </div>
    </PageTransition>
  );
}
