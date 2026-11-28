import React, { useEffect, useRef, useState } from 'react';
import isEmail from 'validator/lib/isEmail';

import { track } from './site/track';

const EMPTY = { name: '', email: '', phone: '', message: '', website: '' };
const FIELDS = ['name', 'email', 'message'];

// Each missing or wrong field says what to fix, under the field itself.
function validate(values, copy) {
    const errors = {};
    if (!values.name.trim()) errors.name = copy.fieldName;
    if (!values.email.trim()) errors.email = copy.fieldEmail;
    else if (!isEmail(values.email.trim())) errors.email = copy.fieldEmailInvalid;
    if (!values.message.trim()) errors.message = copy.fieldMessage;
    return errors;
}

export default function ContactForm({ copy, email, initialMessage = '' }) {
    const [values, setValues] = useState({ ...EMPTY, message: initialMessage });
    const [state, setState] = useState({ kind: 'idle', message: '' }); // idle | sending | ok | error
    const [errors, setErrors] = useState({});
    const refs = { name: useRef(null), email: useRef(null), message: useRef(null) };

    useEffect(() => {
        if (initialMessage) setValues((prev) => (prev.message ? prev : { ...prev, message: initialMessage }));
    }, [initialMessage]);

    // The message box grows with what is typed, up to a comfortable height.
    useEffect(() => {
        const box = refs.message.current;
        if (!box) return;
        box.style.height = 'auto';
        box.style.height = `${Math.min(box.scrollHeight + 2, 480)}px`;
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [values.message]);

    const set = (key) => (e) => {
        setValues((prev) => ({ ...prev, [key]: e.target.value }));
        if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const found = validate(values, copy);
        setErrors(found);
        const first = FIELDS.find((key) => found[key]);
        if (first) {
            setState({ kind: 'error', message: copy.missing });
            refs[first].current && refs[first].current.focus();
            return;
        }

        setState({ kind: 'sending', message: copy.sending });
        try {
            const res = await fetch('/api/contact', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                // The hidden field goes along: the server drops what bots fill in.
                body: JSON.stringify({
                    name: values.name.trim(),
                    email: values.email.trim(),
                    phone: values.phone.trim(),
                    message: values.message.trim(),
                    website: values.website,
                }),
            });
            if (res.status === 429) {
                setState({ kind: 'error', message: copy.tooMany });
                return;
            }
            if (res.status >= 500 && email) {
                setState({ kind: 'error', message: copy.offline(email) });
                return;
            }
            if (!res.ok) throw new Error('send failed');
            setValues(EMPTY);
            setErrors({});
            setState({ kind: 'ok', message: copy.sent });
            track('contact_sent');
            // The confirmation crosses the water as a wake.
            window.dispatchEvent(new Event('lagune:surge'));
        } catch (err) {
            setState({ kind: 'error', message: email ? copy.offline(email) : copy.failed });
        }
    };

    const sending = state.kind === 'sending';
    const field = (key, label, input) => (
        <label className={errors[key] ? 'has-error' : undefined}>
            {label}
            {input}
            {errors[key] && (
                <span className="form__error" id={`err-${key}`}>
                    {errors[key]}
                </span>
            )}
        </label>
    );
    const a11y = (key) => ({ 'aria-invalid': errors[key] ? true : undefined, 'aria-describedby': errors[key] ? `err-${key}` : undefined });

    return (
        <form className="form" onSubmit={handleSubmit} noValidate>
            <div className="form__pair">
                {field('name', copy.name, <input ref={refs.name} name="name" autoComplete="name" maxLength={120} value={values.name} onChange={set('name')} {...a11y('name')} />)}
                {field(
                    'email',
                    copy.email,
                    <input ref={refs.email} name="email" type="email" autoComplete="email" maxLength={254} value={values.email} onChange={set('email')} {...a11y('email')} />
                )}
            </div>
            <label>
                <span>
                    {copy.phone} <small>({copy.optional})</small>
                </span>
                <input name="phone" type="tel" autoComplete="tel" maxLength={40} value={values.phone} onChange={set('phone')} />
            </label>
            {field('message', copy.message, <textarea ref={refs.message} name="message" maxLength={5000} value={values.message} onChange={set('message')} {...a11y('message')} />)}
            <div className="form__trap" aria-hidden="true">
                <label>
                    Website
                    <input name="website" tabIndex={-1} autoComplete="off" value={values.website} onChange={set('website')} />
                </label>
            </div>
            <div className="form__actions">
                <button type="submit" className={`form__submit${sending ? ' is-sending' : ''}`} disabled={sending} aria-busy={sending || undefined}>
                    {sending && <span className="form__spinner" aria-hidden="true" />}
                    {sending ? copy.sending : copy.send}
                </button>
                <p
                    className={`form__status${state.kind === 'error' ? ' form__status--error' : ''}${state.kind === 'ok' ? ' form__status--ok' : ''}`}
                    role="status"
                    aria-live="polite"
                >
                    {state.kind === 'sending' ? '' : state.message}
                </p>
            </div>
        </form>
    );
}
