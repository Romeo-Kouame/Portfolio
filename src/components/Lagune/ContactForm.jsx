import React, { useState } from 'react';
import isEmail from 'validator/lib/isEmail';

const EMPTY = { name: '', email: '', phone: '', message: '', website: '' };

export default function ContactForm({ copy }) {
    const [values, setValues] = useState(EMPTY);
    const [state, setState] = useState({ kind: 'idle', message: '' }); // idle | sending | ok | error
    const [invalid, setInvalid] = useState({});

    const set = (key) => (e) => {
        setValues((prev) => ({ ...prev, [key]: e.target.value }));
        if (invalid[key]) setInvalid((prev) => ({ ...prev, [key]: false }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const name = values.name.trim();
        const email = values.email.trim();
        const message = values.message.trim();
        if (!name || !email || !message) {
            setInvalid({ name: !name, email: !email, message: !message });
            setState({ kind: 'error', message: copy.missing });
            return;
        }
        if (!isEmail(email)) {
            setInvalid({ email: true });
            setState({ kind: 'error', message: copy.invalidEmail });
            return;
        }

        setState({ kind: 'sending', message: '' });
        try {
            const res = await fetch('/api/contact', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                // The hidden field goes along: the server drops what bots fill in.
                body: JSON.stringify({ name, email, phone: values.phone.trim(), message, website: values.website }),
            });
            if (res.status === 429) {
                setState({ kind: 'error', message: copy.tooMany });
                return;
            }
            if (!res.ok) throw new Error('send failed');
            setValues(EMPTY);
            setInvalid({});
            setState({ kind: 'ok', message: copy.sent });
        } catch (err) {
            setState({ kind: 'error', message: copy.failed });
        }
    };

    const sending = state.kind === 'sending';

    return (
        <form className="form" onSubmit={handleSubmit} noValidate>
            <label>
                {copy.name}
                <input name="name" autoComplete="name" maxLength={120} value={values.name} onChange={set('name')} aria-invalid={invalid.name || undefined} />
            </label>
            <label>
                {copy.email}
                <input
                    name="email"
                    type="email"
                    autoComplete="email"
                    maxLength={254}
                    value={values.email}
                    onChange={set('email')}
                    aria-invalid={invalid.email || undefined}
                />
            </label>
            <label>
                <span>
                    {copy.phone} <small>({copy.optional})</small>
                </span>
                <input name="phone" type="tel" autoComplete="tel" maxLength={40} value={values.phone} onChange={set('phone')} />
            </label>
            <label>
                {copy.message}
                <textarea name="message" maxLength={5000} value={values.message} onChange={set('message')} aria-invalid={invalid.message || undefined} />
            </label>
            <div className="form__trap" aria-hidden="true">
                <label>
                    Website
                    <input name="website" tabIndex={-1} autoComplete="off" value={values.website} onChange={set('website')} />
                </label>
            </div>
            <div className="form__actions">
                <button type="submit" className="form__submit" disabled={sending}>
                    {sending ? copy.sending : copy.send}
                </button>
                <p
                    className={`form__status${state.kind === 'error' ? ' form__status--error' : ''}${state.kind === 'ok' ? ' form__status--ok' : ''}`}
                    role="status"
                    aria-live="polite"
                >
                    {state.message}
                </p>
            </div>
        </form>
    );
}
