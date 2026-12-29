'use client';

import Script from 'next/script';
import { useSearchParams } from 'next/navigation';
import { type FormEvent, useEffect, useId, useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { CONTACT_LIMITS, DETAIL_LIMITS, DETAILS, isTopic, suggestEmail, TOPICS, topicName, whatsappWith } from '@/lib/contact';
import type { Copy } from '@/lib/copy';
import { localePath } from '@/lib/i18n';
import { track } from '@/lib/track';
import type { Lang } from '@/lib/types';
import styles from './ContactForm.module.css';

type Field = 'name' | 'email' | 'message';
type Status = 'idle' | 'sending' | 'sent' | 'error';

const MESSAGE_MAX = CONTACT_LIMITS.message;

// Cloudflare's widget, present once its script has loaded.
declare global {
  interface Window {
    turnstile?: { render: (box: HTMLElement, options: Record<string, string>) => string; reset: (id?: string) => void; remove: (id: string) => void };
  }
}
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Cloudflare Turnstile, only when its keys are configured.
const TURNSTILE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

interface Direct {
  email?: string;
  whatsapp?: string;
}

/** The form's wording, in the page's language: `{name}` in `aboutProject` is the project's name. */
export interface ContactFormCopy {
  form: Copy['contact']['form'];
  aboutProject: string;
}

interface Props {
  lang: Lang;
  copy: ContactFormCopy;
  /** Project names by slug, to start the message when coming from a case study. */
  projects: Record<string, string>;
  /** Other ways to send the same text, offered if the form fails. */
  direct: Direct;
  /** The form's title is a level-3 heading inside a page section. */
  headingLevel?: 2 | 3;
}

/** The form, starting the message with the project the visitor came from (?projet=slug). */
export function ContactFormFromLink({ lang, copy, projects, direct, headingLevel }: Props) {
  const slug = useSearchParams()?.get('projet') || '';
  return (
    <ContactForm lang={lang} copy={copy} direct={direct} headingLevel={headingLevel} project={projects[slug] ? { slug, name: projects[slug] } : undefined} />
  );
}

const KEPT = ['name', 'email', 'phone', 'message', 'company', 'offer', 'budget', 'delay'] as const;

// What was typed survives a reload or a wrong turn, until the tab is closed.
function readDraft(key: string): Record<string, string> {
  try {
    return JSON.parse(sessionStorage.getItem(key) || '{}') as Record<string, string>;
  } catch {
    return {};
  }
}

function writeDraft(key: string, form: HTMLFormElement | null) {
  try {
    if (!form) sessionStorage.removeItem(key);
    else
      sessionStorage.setItem(
        key,
        JSON.stringify(
          Object.fromEntries([...new FormData(form).entries()].filter(([name]) => name === 'topic' || (KEPT as readonly string[]).includes(name))),
        ),
      );
  } catch {
    // Private browsing: nothing is kept.
  }
}

export function ContactForm({
  lang,
  copy,
  direct = {},
  project,
  headingLevel = 2,
}: {
  lang: Lang;
  copy: ContactFormCopy;
  direct?: Direct;
  project?: { slug: string; name: string };
  headingLevel?: 2 | 3;
}) {
  const Title = headingLevel === 3 ? 'h3' : 'h2';
  const t = copy.form;
  const id = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const fromProject = project?.name;
  const [status, setStatus] = useState<Status>('idle');
  const [typedText, setTypedText] = useState('');
  const [sentTo, setSentTo] = useState('');
  const [serverError, setServerError] = useState('');
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [meant, setMeant] = useState('');
  const captchaRef = useRef<HTMLDivElement>(null);
  const captchaId = useRef<string | undefined>(undefined);
  // Only near the limit does the count appear (and get read out).
  const [messageLength, setMessageLength] = useState(0);

  const draftKey = `contact:${project?.slug || ''}`;

  useEffect(() => {
    const form = formRef.current;
    if (!form || status !== 'idle') return;
    const draft = readDraft(draftKey);
    for (const name of KEPT) {
      const field = form.elements.namedItem(name);
      if (draft[name] && (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement)) field.value = draft[name];
    }
    const topic = form.elements.namedItem('topic');
    if (draft.topic && topic instanceof RadioNodeList) topic.value = draft.topic;
  }, [draftKey, status]);

  // Drawn by hand rather than found by Cloudflare's script: that one looks at the page
  // once, and would miss a form reached by a link or opened again after a message.
  const drawCaptcha = () => {
    const box = captchaRef.current;
    if (!box || box.childElementCount || !window.turnstile || !TURNSTILE_KEY) return;
    captchaId.current = window.turnstile.render(box, { sitekey: TURNSTILE_KEY, language: lang, theme: 'auto' });
  };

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

    // What the chosen reason also asked travels at the head of the message itself.
    const chosen = data.get('topic');
    const terms = (isTopic(chosen) ? DETAILS[chosen] : []).map((key) => [t[key], String(data.get(key) || '').trim()]).filter(([, value]) => value);
    for (const key of Object.values(DETAILS).flat()) data.delete(key);
    if (terms.length) data.set('message', `${terms.map(([label, value]) => `${label} : ${value}`).join('\n')}\n\n${data.get('message')}`);

    setTypedText(String(data.get('message') || ''));
    setSentTo(String(data.get('email') || '').trim());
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
      writeDraft(draftKey, null);
      setMeant('');
      if (captchaId.current) window.turnstile?.remove(captchaId.current);
      captchaId.current = undefined;
      setStatus('sent');
      // A short buzz where the phone allows it: the message has left.
      navigator.vibrate?.(12);
      track('contact_sent', project ? { project: project.slug } : undefined);
    } catch (error) {
      setStatus('error');
      setServerError(error instanceof Error && error.message ? error.message : t.error);
      // A Turnstile token works once: ask for a fresh one.
      if (captchaId.current) window.turnstile?.reset(captchaId.current);
    }
  };

  if (status === 'sent') {
    return (
      <div className={styles.stage}>
        <div className={`${styles.glass} ${styles.sent}`} role="status">
          <svg className={styles.tick} viewBox="0 0 52 52" width="52" height="52" aria-hidden="true">
            <circle cx="26" cy="26" r="24" pathLength="1" />
            <path d="M15 27l7.5 7.5L37.5 19" pathLength="1" />
          </svg>
          <p className={styles.sentText}>{t.sent}</p>
          {sentTo ? <p className={styles.sentTo}>{t.sentTo.replace('{email}', sentTo)}</p> : null}
          {direct.whatsapp ? (
            <a
              className={styles.faster}
              href={whatsappWith(direct.whatsapp, typedText)}
              target="_blank"
              rel="noopener noreferrer"
              data-track="whatsapp"
              data-track-props='{"from":"sent"}'
            >
              <Icon name="whatsapp" size={18} />
              {t.faster}
            </a>
          ) : null}
          <Button variant="outline" onClick={() => setStatus('idle')}>
            {t.again}
          </Button>
        </div>
      </div>
    );
  }

  const describedBy = (field: Field) => (errors[field] ? `${id}-${field}-error` : undefined);

  return (
    <div className={styles.stage}>
      <form
        ref={formRef}
        className={`${styles.glass} ${styles.form}`}
        onSubmit={onSubmit}
        onInput={(event) => {
          writeDraft(draftKey, event.currentTarget);
          // A mistake stops being shown as soon as it is put right.
          const field = (event.target as HTMLInputElement).name as Field;
          if (errors[field] && !validate(new FormData(event.currentTarget))[field])
            setErrors((shown) => Object.fromEntries(Object.entries(shown).filter(([name]) => name !== field)));
        }}
        noValidate
        aria-labelledby={`${id}-title`}
      >
        <Title id={`${id}-title`} className={styles.title}>
          {t.title}
        </Title>

        {Object.keys(errors).length > 1 ? (
          <div className={styles.summary} role="alert">
            <p>{t.fixThese}</p>
            <ul>
              {(Object.entries(errors) as [Field, string][]).map(([field, message]) => (
                <li key={field}>
                  <a href={`#${id}-${field}`}>{message}</a>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <fieldset className={styles.topics}>
          <legend className={styles.label}>
            {t.topic} <span className={styles.optional}>({t.optional})</span>
          </legend>
          {TOPICS.map((topic) => (
            <label key={topic} className={styles.topic}>
              <input type="radio" name="topic" value={topic} />
              <span>{topicName(topic, lang)}</span>
            </label>
          ))}
        </fieldset>

        {/* Always in the form, shown by the stylesheet for the reason ticked: nothing typed is lost on a change of mind or a reload. */}
        {(['role', 'mission'] as const).map((reason) => (
          <div key={reason} className={styles.row} data-for={reason}>
            {DETAILS[reason].map((key) => (
              <div key={key} className={styles.field}>
                <label className={styles.label} htmlFor={`${id}-${key}`}>
                  {t[key]} <span className={styles.optional}>({t.optional})</span>
                </label>
                <input
                  id={`${id}-${key}`}
                  className={styles.input}
                  name={key}
                  inputMode={key === 'offer' ? 'url' : undefined}
                  autoComplete={key === 'company' ? 'organization' : 'off'}
                  maxLength={DETAIL_LIMITS[key]}
                  enterKeyHint="next"
                />
              </div>
            ))}
          </div>
        ))}

        <div className={styles.row}>
          <div className={styles.field}>
            <label className={styles.label} htmlFor={`${id}-name`}>
              {t.name}
            </label>
            <input
              id={`${id}-name`}
              className={styles.input}
              name="name"
              enterKeyHint="next"
              autoComplete="name"
              maxLength={CONTACT_LIMITS.name}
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
              enterKeyHint="next"
              type="email"
              inputMode="email"
              autoComplete="email"
              maxLength={CONTACT_LIMITS.email}
              required
              aria-invalid={Boolean(errors.email)}
              aria-describedby={describedBy('email')}
              onBlur={(event) => setMeant(suggestEmail(event.currentTarget.value))}
              onInput={() => setMeant('')}
            />
            {errors.email ? (
              <p id={`${id}-email-error`} className={styles.error}>
                {errors.email}
              </p>
            ) : null}
            <div role="status">
              {meant ? (
                <p className={styles.meant}>
                  {t.didYouMean}{' '}
                  <button
                    type="button"
                    onClick={() => {
                      const field = formRef.current?.elements.namedItem('email');
                      if (!(field instanceof HTMLInputElement)) return;
                      field.value = meant;
                      // Told like typing, so the draft and the error follow.
                      field.dispatchEvent(new Event('input', { bubbles: true }));
                      field.focus();
                    }}
                  >
                    {meant}
                  </button>
                  {lang === 'fr' ? '\u00a0?' : '?'}
                </p>
              ) : null}
            </div>
          </div>
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor={`${id}-phone`}>
            {t.phone} <span className={styles.optional}>({t.optional})</span>
          </label>
          <input
            id={`${id}-phone`}
            className={styles.input}
            name="phone"
            type="tel"
            inputMode="tel"
            enterKeyHint="next"
            autoComplete="tel"
            maxLength={CONTACT_LIMITS.phone}
          />
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor={`${id}-message`}>
            {t.message}
          </label>
          <textarea
            id={`${id}-message`}
            className={styles.input}
            name="message"
            maxLength={MESSAGE_MAX}
            required
            placeholder={t.messagePlaceholder}
            defaultValue={fromProject ? copy.aboutProject.replace('{name}', fromProject) : undefined}
            aria-invalid={Boolean(errors.message)}
            aria-describedby={describedBy('message')}
            onInput={(event) => setMessageLength(event.currentTarget.value.length)}
          />
          {MESSAGE_MAX - messageLength <= 500 ? (
            <p className={styles.counter} aria-live="polite">
              {t.left.replace('{n}', String(MESSAGE_MAX - messageLength))}
            </p>
          ) : null}
          {errors.message ? (
            <p id={`${id}-message-error`} className={styles.error}>
              {errors.message}
            </p>
          ) : null}
        </div>

        {TURNSTILE_KEY ? (
          <>
            <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" strategy="lazyOnload" onReady={drawCaptcha} />
            <div ref={captchaRef} className={styles.captcha} role="group" aria-label={t.captcha} />
          </>
        ) : null}

        <input type="hidden" name="lang" value={lang} />

        <div className={styles.honeypot} aria-hidden="true">
          <label htmlFor={`${id}-website`}>{t.honeypot}</label>
          <input id={`${id}-website`} name="website" tabIndex={-1} autoComplete="off" />
        </div>

        {status === 'error' ? (
          <div className={styles.status} data-kind="error">
            <p role="alert">{serverError}</p>
            {direct.email || direct.whatsapp ? (
              <p className={styles.fallback}>
                {t.fallback}
                {direct.email ? <a href={`mailto:${direct.email}?body=${encodeURIComponent(typedText)}`}>{t.byEmail}</a> : null}
                {direct.whatsapp ? (
                  <a href={whatsappWith(direct.whatsapp, typedText)} target="_blank" rel="noopener noreferrer">
                    {t.byWhatsapp}
                  </a>
                ) : null}
              </p>
            ) : null}
          </div>
        ) : null}

        <div className={styles.actions}>
          <Button type="submit" variant="primary" disabled={status === 'sending'} aria-disabled={status === 'sending'}>
            {status === 'sending' ? <span className={styles.spinner} aria-hidden="true" /> : <Icon name="arrowRight" data-motion="right" />}
            {status === 'sending' ? t.sending : t.send}
          </Button>
          <p className={styles.privacy}>
            {t.privacy} <a href={localePath(lang, '/confidentialite')}>{t.privacyMore}</a>
          </p>
          <span className="visually-hidden" role="status">
            {status === 'sending' ? t.sending : ''}
          </span>
        </div>
      </form>
    </div>
  );
}
