import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { ContactForm, ContactFormFromLink } from '@/components/contact/ContactForm';
import { Intro } from '@/components/folio/Intro';
import home from '@/components/folio/Home.module.css';
import { ProfileCard } from '@/components/folio/ProfileCard';
import { About, Career, Contact, Method, Quotes, Stack, Work } from '@/components/folio/Sections';
import { workItems } from '@/components/folio/work';
import { socialLinks } from '@/components/layout/SiteFooter';
import { getContent, leadProject, resumeFor } from '@/lib/content';
import { getCopy } from '@/lib/copy';
import { sentences, shortName, tellingSentence, truncate } from '@/lib/format';
import { coverImage } from '@/lib/gallery';
import { isLang, localePath, pick } from '@/lib/i18n';
import { inventory } from '@/lib/parts';
import { personSchema } from '@/lib/person';
import { alternates, jsonLd } from '@/lib/seo';
import { share } from '@/lib/share';
import { techIcon } from '@/lib/techIcons';
import type { Lang } from '@/lib/types';
import { resumeNote } from '@/server/resume';

/** Technologies given a row with a meter; the others are listed after them. */
const TOOL_ROWS = 6;

export async function generateMetadata({ params }: PageProps<'/[lang]'>): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const copy = getCopy(lang);
  return {
    title: { absolute: copy.meta.homeTitle },
    description: copy.meta.description,
    alternates: alternates(lang, '/'),
    ...(await share(lang, { title: copy.meta.homeTitle, description: copy.meta.description, path: '/' })),
  };
}

const year = (value?: string) => (value && /^\d{4}/.test(value) ? value.slice(0, 4) : '');

/** "2022" – "2025", or "Since 2025" while it goes on. */
function span(start: string | undefined, end: string | undefined, present: string, since: (y: string) => string): string {
  const from = year(start);
  if (end === 'Present') return from ? since(from) : present;
  const to = year(end) || end || '';
  if (from && to && from !== to) return `${from} – ${to}`;
  return from || to;
}

/** Two letters for a company's tile: its acronym in brackets, or its first words. */
function initials(company: string): string {
  const acronym = /\(([A-Z0-9]{2,5})\)/.exec(company);
  if (acronym) return acronym[1];
  const words = company.split(/\s+/).filter((word) => /^[A-ZÀ-Ý0-9]/.test(word));
  return words.length > 1 ? words[0][0] + words[1][0] : company.slice(0, 2);
}

export default async function HomePage({ params }: PageProps<'/[lang]'>) {
  const { lang: raw } = await params;
  if (!isLang(raw)) notFound();
  const lang: Lang = raw;
  const copy = getCopy(lang);
  const f = copy.folio;
  const content = await getContent();
  const { header } = content;
  const listed = [...content.featured, ...content.others];
  const work = workItems(content, lang, copy);

  // The card
  const busy = header.availabilityStatus === 'busy';
  const title = pick(header.title, lang);
  const address = pick(content.contact.address, lang);
  const bio = [title && `${title}.`, address && `${f.based} ${address}.`].filter(Boolean).join(' ');
  const resume = resumeFor(content, lang);
  const note = resume ? await resumeNote(resume, lang) : '';
  const socials = socialLinks(content, copy.socials);

  // The opening
  const city = address.split(',')[0].trim();
  const parts = inventory(
    content.skills,
    listed.map((project) => ({ tags: project.tags, name: shortName(project) })),
  );
  const companies = [...new Set(content.experiences.map((item) => item.company?.trim()).filter(Boolean))];
  const years = content.experiences
    .flatMap((item) => [year(item.startYear), item.endYear === 'Present' ? String(new Date().getFullYear()) : year(item.endYear)])
    .filter(Boolean);
  const first = years.length ? Math.min(...years.map(Number)) : 0;
  const last = years.length ? Math.max(...years.map(Number)) : 0;
  const workedSpan = years.length ? `${first}–${last}` : '';
  const experience = last - first;
  const current = content.experiences.find((item) => item.endYear === 'Present');
  const currentJob = current ? pick(current.jobtitle, lang) : '';
  const firstStint = new Map<string, string>();
  for (const item of content.experiences) {
    const company = item.company?.trim();
    if (company && !firstStint.has(company)) firstStint.set(company, `#exp-${item.id}`);
  }

  // About
  const [lead = title, ...rest] = sentences(pick(header.description, lang));
  const paragraphs = [rest.join(' '), pick(header.seeking, lang), pick(header.about, lang)].filter(Boolean);
  const degrees = content.education.map((item) => ({
    title: [pick(item.diploma, lang), pick(item.field, lang)].filter(Boolean).join(' · '),
    sub: pick(item.institution, lang),
    when: span(item.startYear, item.endYear, copy.career.present, f.since),
  }));

  // Career
  const events = content.experiences.map((item) => ({
    key: String(item.id),
    when: span(item.startYear, item.endYear, copy.career.present, (y) => `${y} – ${copy.career.present}`),
    job: pick(item.jobtitle, lang) || item.company,
    where: item.company,
    text: pick(item.context, lang) || pick(item.role, lang),
    initials: initials(item.company),
    current: item.endYear === 'Present',
  }));

  // Method: each step as it happened on the lead project.
  const leadCase = leadProject(content);
  const proof = {
    now: current ? [currentJob, f.at(current.company)].filter(Boolean).join(' ') : undefined,
    lead: leadCase ? { label: f.leadProject(shortName(leadCase)), href: localePath(lang, `/projets/${leadCase.slug}`) } : undefined,
  };
  const leadImage = leadCase ? coverImage(leadCase, lang) : null;
  const example = leadCase
    ? {
        label: copy.method.example(shortName(leadCase)),
        href: localePath(lang, `/projets/${leadCase.slug}`),
        image: leadImage ? { url: leadImage.url, blur: leadImage.blur } : undefined,
        lines: [leadCase.problem, leadCase.architecture, leadCase.solution, leadCase.result].map((field) => truncate(tellingSentence(pick(field, lang)), 190)),
      }
    : undefined;

  // Tools
  const used = parts.filter((part) => part.count > 0);
  const most = used[0]?.count || 1;
  const skillByName = new Map(content.skills.map((skill) => [skill.name.trim(), skill]));
  const tools = used.slice(0, TOOL_ROWS).map((part) => {
    const skill = skillByName.get(part.name);
    return {
      name: part.name,
      description: pick(skill?.description, lang),
      icon: techIcon(part.name, skill?.iconUrl),
      used: f.usedIn(part.count),
      share: part.count / most,
      href: `${localePath(lang, '/projets')}?tech=${encodeURIComponent(part.name.toLowerCase())}`,
    };
  });
  const shown = new Set(tools.map((tool) => tool.name));
  const others = parts.filter((part) => !shown.has(part.name)).map((part) => part.name);

  // Contact
  const projects = Object.fromEntries(content.projects.map((project) => [project.slug, shortName(project)]));
  const direct = { email: content.contact.email, whatsapp: content.contact.whatsapp };
  const formCopy = { form: copy.contact.form, aboutProject: copy.project.aboutProject('{name}') };

  return (
    <div className={home.home}>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(personSchema(content, lang))} />
      <ProfileCard
        name={header.name}
        photo={header.photoUrl}
        bio={bio}
        hello={f.hello}
        words={f.words}
        availability={{ label: busy ? copy.busy : copy.available, busy, detail: f.availableFor }}
        socials={socials}
        vcard={{ href: '/contact.vcf', label: copy.contact.saveCard }}
        talk={f.talk}
        cv={resume ? { href: resume, label: copy.cv, file: copy.cvFile, note } : undefined}
        work={work}
        positionLabel={f.position}
        openLabel={f.open}
      />

      <div className={home.column}>
        <Intro
          tagline={pick(header.tagline, lang) || title}
          highlights={f.highlights}
          proof={proof}
          badge={busy ? `${address} · ` : `${f.badge}${city} · `}
          badgeLink={{ href: '#contact', label: f.talk }}
          stats={[
            { value: String(listed.length), label: f.statProjects(listed.length), href: '#realisations' },
            experience > 0
              ? { value: String(experience), label: f.statYears(experience), href: '#parcours' }
              : { value: String(content.skills.length), label: f.statTech(content.skills.length), href: '#outils' },
          ]}
          worked={{ title: f.worked(workedSpan), items: companies.map((name) => ({ name, href: firstStint.get(name) || '#parcours' })) }}
        />

        <About
          title={f.sections.about}
          lead={lead}
          paragraphs={paragraphs}
          rowsTitle={f.diplomas}
          rows={degrees}
          more={{ href: localePath(lang, '/a-propos'), label: copy.about.more }}
        />

        <Career title={f.sections.career} events={events} currentLabel={f.current} more={{ href: localePath(lang, '/parcours'), label: f.careerAll }} />

        <Work title={f.sections.work} items={work} openLabel={f.open} all={{ href: localePath(lang, '/projets'), label: f.allProjects(listed.length) }} />

        <Method title={f.sections.method} steps={copy.method.steps} example={example} />

        <Stack
          title={f.sections.stack}
          lead={f.stackLead}
          tools={tools}
          moreTitle={f.stackMore}
          others={others}
          more={{ href: `${localePath(lang, '/parcours')}#stack`, label: f.stackAll }}
        />

        <Quotes
          title={f.sections.quotes}
          items={content.testimonials.map((item) => ({ quote: pick(item.quote, lang), name: item.name || '', role: pick(item.role, lang) }))}
          prev={f.prevQuote}
          next={f.nextQuote}
        />

        <Contact
          title={f.sections.contact}
          lead={f.contactLead}
          email={content.contact.email}
          phone={content.contact.phone}
          lang={lang}
          copyLabels={{ copy: copy.contact.copy, copied: copy.contact.copied, copyEmail: copy.contact.copyEmail }}
          clock={{ label: copy.clock, text: copy.rail.clockTip, open: copy.rail.office, closed: copy.rail.offHours }}
          form={
            <Suspense fallback={<ContactForm lang={lang} copy={formCopy} direct={direct} headingLevel={3} />}>
              <ContactFormFromLink lang={lang} copy={formCopy} direct={direct} projects={projects} headingLevel={3} />
            </Suspense>
          }
        />
      </div>
    </div>
  );
}
