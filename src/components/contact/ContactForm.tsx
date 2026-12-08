'use client';

import Script from 'next/script';
import { useSearchParams } from 'next/navigation';
import { type FormEvent, useId, useRef, useState } from 'react';
import { Stamp } from '@/components/receipt/Receipt';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { getCopy } from '@/lib/copy';
import { track } from '@/lib/track';
import type { Lang } from '@/lib/types';
import styles from './ContactForm.module.css';

type Field = 'name' | 'email' | 'message';
type Status = 'idle' | 'sending' | 'sent' | 'error';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Cloudflare Turnstile, only when its keys are configured.
const TURNSTILE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

interface Props {
  lang: Lang;
  /** Project names by slug, to start the message when coming from a case study. */
  projects: Record<string, string>;
}

/** The form, starting the message with the project the visitor came from (?projet=slug). */
export function ContactFormFromLink({ lang, projects }: Props) {
  const slug = useSearchParams().get('projet') || '';
  return <ContactForm lang={lang} project={projects[slug] ? { slug, name: projects[slug] } : undefined} />;
}

export function ContactForm({ lang, project }: { lang: Lang; project?: { slug: string; name: string } }) {
  const copy = getCopy(lang);
  const t = copy.contact.form;
  const id = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const fromProject = project?.name;
  const [status, setStatus] = useState<Status>('idle');
  const [serverError, setServerError] = useState('');
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});

  const validate = (data: FormData) => {
    const next: Partial<Record<Field, string>> = {};
    const name = String(data.get('name') || '').trim();
    const email = String(data.get('email') || '').trim();
    const message = String(data.get('message') || '').trim();
    if (!name) next.name = t.required;
    if (!email) next.email = t.required;
    else if (!EMAIL_PATTERN.test(email)) next.email = t.invalidEmail;
    if (!message) next.message = t.required;
    return next;
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const found = validate(data);
    setErrors(found);
    const firstInvalid = (Object.keys(found) as Field[])[0];
    if (firstInvalid) {
      form.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus();
      return;
    }

    setStatus('sending');
    setServerError('');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(data.entries())),
      });
      const json = (await res.json().catch(() => null)) as { error?: string } | null;
      if (res.status === 429) throw new Error(t.tooMany);
      if (!res.ok) throw new Error(json?.error || t.error);
      setStatus('sent');
      track('contact_sent', project ? { project: project.slug } : undefined);
      form.reset();
    } catch (error) {
      setStatus('error');
      setServerError(error instanceof Error && error.message ? error.message : t.error);
      // A Turnstile token works once: ask for a fresh one.
      (window as unknown as { turnstile?: { reset: () => void } }).turnstile?.reset();
    }
  };

  if (status === 'sent') {
    return (
      <div className={styles.sent} role="status">
        <Stamp angle={-6}>{copy.status.delivered}</Stamp>
        <p className={styles.sentText}>{t.sent}</p>
        <Button variant="inkOutline" onClick={() => setStatus('idle')}>
          {t.again}
        </Button>
      </div>
    );
  }

  const describedBy = (field: Field) => (errors[field] ? `${id}-${field}-error` : undefined);

  return (
    <form ref={formRef} className={styles.form} onSubmit={onSubmit} noValidate aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className={styles.title}>
        {t.title}
      </h2>

      <div className={styles.row}>
        <div className={styles.field}>
          <label className={styles.label} htmlFor={`${id}-name`}>
            {t.name}
          </label>
          <input
            id={`${id}-name`}
            className={styles.input}
            name="name"
            autoComplete="name"
            maxLength={120}
            required
            aria-invalid={Boolean(errors.name)}
            aria-describedby={describedBy('name')}
          />
          {errors.name ? (
            <p id={`${id}-name-error`} className={styles.error}>
              {errors.name}
            </p>
          ) : null}
        </div>
        <div className={styles.field}>
          <label className={styles.label} htmlFor={`${id}-email`}>
            {t.email}
          </label>
          <input
            id={`${id}-email`}
            className={styles.input}
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            maxLength={254}
            required
            aria-invalid={Boolean(errors.email)}
            aria-describedby={describedBy('email')}
          />
          {errors.email ? (
            <p id={`${id}-email-error`} className={styles.error}>
              {errors.email}
            </p>
          ) : null}
        </div>
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor={`${id}-phone`}>
          {t.phone} <span className={styles.optional}>({t.optional})</span>
        </label>
        <input id={`${id}-phone`} className={styles.input} name="phone" type="tel" inputMode="tel" autoComplete="tel" maxLength={40} />
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor={`${id}-message`}>
          {t.message}
        </label>
        <textarea
          id={`${id}-message`}
          className={styles.input}
          name="message"
          maxLength={5000}
          required
          placeholder={t.messagePlaceholder}
          defaultValue={fromProject ? copy.project.aboutProject(fromProject) : undefined}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={describedBy('message')}
        />
        {errors.message ? (
          <p id={`${id}-message-error`} className={styles.error}>
            {errors.message}
          </p>
        ) : null}
      </div>

      {TURNSTILE_KEY ? (
        <>
          <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" strategy="lazyOnload" />
          <div className={`cf-turnstile ${styles.captcha}`} data-sitekey={TURNSTILE_KEY} data-language={lang} data-theme="light" aria-label={t.captcha} />
        </>
      ) : null}

      <input type="hidden" name="lang" value={lang} />

      <div className={styles.honeypot} aria-hidden="true">
        <label htmlFor={`${id}-website`}>{t.honeypot}</label>
        <input id={`${id}-website`} name="website" tabIndex={-1} autoComplete="off" />
      </div>

      {status === 'error' ? (
        <p className={styles.status} data-kind="error" role="alert">
          {serverError}
        </p>
      ) : null}

      <div className={styles.actions}>
        <Button type="submit" variant="ink" disabled={status === 'sending'} aria-disabled={status === 'sending'}>
          {status === 'sending' ? <span className={styles.spinner} aria-hidden="true" /> : <Icon name="arrowRight" data-motion="right" />}
          {status === 'sending' ? t.sending : t.send}
        </Button>
      </div>
    </form>
  );
}
