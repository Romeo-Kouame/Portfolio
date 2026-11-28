import { useEffect, useState } from 'react';
import { formatPeriodLabel } from '../../utils/formatPeriod';
import buildInfo from '../../buildInfo.json';

// Bilingual values are stored as { fr, en }; older entries may be plain strings.
const NNBSP = '\u202f';

// French typography for text typed in the admin: a narrow no-break space
// before : ; ! ? » and after «, so a line never starts with the sign.
export function frenchSpacing(text) {
    return String(text)
        .replace(/[ \u00a0]([:;!?»])/g, `${NNBSP}$1`)
        .replace(/«[ \u00a0]/g, `«${NNBSP}`);
}

export function pick(value, lang) {
    if (!value) return '';
    const text = typeof value === 'string' ? value : value[lang] || value.fr || value.en || '';
    return lang === 'fr' ? frenchSpacing(text) : text;
}

// Images bundled with the original template are generic illustrations, not
// screenshots of the project, so they never appear as a project figure.
function isRealImage(url) {
    return Boolean(url) && !String(url).includes('/static/media/');
}

export function projectFigures(project) {
    const gallery = Array.isArray(project.images) ? project.images.filter((img) => img && img.url) : [];
    if (gallery.length > 0) return gallery;
    return isRealImage(project.imageUrl) ? [{ url: project.imageUrl }] : [];
}

export function displayUrl(url) {
    return String(url)
        .trim()
        .replace(/^https?:\/\//i, '')
        .replace(/^www\./i, '')
        .replace(/\/+$/, '');
}

export function period(start, end, lang, copy) {
    const from = formatPeriodLabel(start, lang);
    const to = end === 'Present' ? copy.present : formatPeriodLabel(end, lang);
    if (from && to) return `${from} – ${to}`;
    return from || to;
}

// Last time the content was saved from the admin (reported by the API),
// else the date this version of the site was built.
export function useLastUpdate(lang) {
    const [contentDate, setContentDate] = useState(null);

    useEffect(() => {
        let cancelled = false;
        fetch('/api/content/updated')
            .then((res) => (res.ok ? res.json() : null))
            .then((json) => {
                if (!cancelled && json && json.updatedAt) setContentDate(json.updatedAt);
            })
            .catch(() => {});
        return () => {
            cancelled = true;
        };
    }, []);

    const iso = contentDate || buildInfo.builtAt;
    const date = iso ? new Date(iso) : null;
    if (!date || Number.isNaN(date.getTime())) return null;
    return {
        iso: date.toISOString(),
        label: date.toLocaleDateString(lang === 'en' ? 'en-GB' : 'fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }),
    };
}

export function useActiveSection(ids) {
    const [active, setActive] = useState(ids[0]);
    const key = ids.join('|');

    useEffect(() => {
        if (typeof IntersectionObserver === 'undefined') return undefined;
        const elements = ids.map((id) => document.getElementById(id)).filter(Boolean);
        if (elements.length === 0) return undefined;
        const visible = new Map();
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => visible.set(entry.target.id, entry.isIntersecting));
                const first = ids.find((id) => visible.get(id));
                if (first) setActive(first);
            },
            { rootMargin: '-35% 0px -55% 0px' }
        );
        elements.forEach((el) => observer.observe(el));
        return () => observer.disconnect();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [key]);

    return active;
}

// Adds "is-lit" to elements carrying [data-ignite] the first time they enter
// the viewport. Content is visible by default; the class only plays the light.
export function useIgnite(deps) {
    useEffect(() => {
        const targets = Array.from(document.querySelectorAll('[data-ignite]:not(.is-lit)'));
        if (typeof IntersectionObserver === 'undefined') {
            targets.forEach((el) => el.classList.add('is-lit'));
            return undefined;
        }
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-lit');
                        observer.unobserve(entry.target);
                    }
                });
            },
            { rootMargin: '0px 0px -12% 0px' }
        );
        targets.forEach((el) => observer.observe(el));
        return () => observer.disconnect();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, deps);
}
