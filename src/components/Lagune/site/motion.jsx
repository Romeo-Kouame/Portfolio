import React, { useEffect, useLayoutEffect, useRef } from 'react';

export function prefersReducedMotion() {
    return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function finePointer() {
    return typeof window !== 'undefined' && window.matchMedia('(pointer: fine)').matches;
}

// ---------------------------------------------------------------------------
// Parallax: elements with data-speed drift against the scroll (depth).
// Uses the CSS `translate` property so it never fights other transforms.
// ---------------------------------------------------------------------------
export function useParallax(deps = []) {
    useEffect(() => {
        if (prefersReducedMotion()) return undefined;
        const els = Array.from(document.querySelectorAll('[data-speed]'));
        if (els.length === 0) return undefined;
        let frame = 0;
        const update = () => {
            frame = 0;
            const mid = window.innerHeight / 2;
            // All reads, then all writes: one layout per frame, not one per element.
            // The rect includes the current translate, so it is removed from it.
            const offsets = els.map((el) => {
                const r = el.getBoundingClientRect();
                if (r.bottom < -200 || r.top > window.innerHeight + 200) return null;
                const speed = parseFloat(el.dataset.speed) || 0;
                const shift = parseFloat(String(el.style.translate).split(' ')[1]) || 0;
                return (r.top - shift + r.height / 2 - mid) * speed;
            });
            els.forEach((el, i) => {
                if (offsets[i] !== null) el.style.translate = `0 ${offsets[i].toFixed(1)}px`;
            });
        };
        const onScroll = () => {
            if (!frame) frame = requestAnimationFrame(update);
        };
        update();
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll);
        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onScroll);
            els.forEach((el) => {
                el.style.translate = '';
            });
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, deps);
}

// ---------------------------------------------------------------------------
// Magnetic elements: [data-magnetic] lean toward the pointer while hovered.
// ---------------------------------------------------------------------------
export function useMagnetic() {
    useEffect(() => {
        if (prefersReducedMotion() || !finePointer()) return undefined;
        let active = null;
        const strength = (el) => parseFloat(el.dataset.magnetic) || 0.3;

        const onMove = (e) => {
            const el = e.target.closest && e.target.closest('[data-magnetic]');
            if (active && active !== el) {
                active.style.translate = '';
                active = null;
            }
            if (!el) return;
            active = el;
            const r = el.getBoundingClientRect();
            const dx = e.clientX - (r.left + r.width / 2);
            const dy = e.clientY - (r.top + r.height / 2);
            const s = strength(el);
            el.style.translate = `${(dx * s).toFixed(1)}px ${(dy * s).toFixed(1)}px`;
        };
        const onLeave = () => {
            if (active) active.style.translate = '';
            active = null;
        };
        document.addEventListener('pointermove', onMove, { passive: true });
        document.addEventListener('pointerleave', onLeave);
        return () => {
            document.removeEventListener('pointermove', onMove);
            document.removeEventListener('pointerleave', onLeave);
            onLeave();
        };
    }, []);
}

// ---------------------------------------------------------------------------
// Cards light where the pointer is: --mx / --my follow it on [data-glow].
// ---------------------------------------------------------------------------
export function usePointerGlow() {
    useEffect(() => {
        if (prefersReducedMotion() || !finePointer()) return undefined;
        let frame = 0;
        let last = null;
        const onMove = (e) => {
            last = e;
            if (frame) return;
            frame = requestAnimationFrame(() => {
                frame = 0;
                const el = last.target.closest && last.target.closest('[data-glow]');
                if (!el) return;
                const r = el.getBoundingClientRect();
                el.style.setProperty('--mx', `${(last.clientX - r.left).toFixed(0)}px`);
                el.style.setProperty('--my', `${(last.clientY - r.top).toFixed(0)}px`);
            });
        };
        document.addEventListener('pointermove', onMove, { passive: true });
        return () => {
            cancelAnimationFrame(frame);
            document.removeEventListener('pointermove', onMove);
        };
    }, []);
}

// ---------------------------------------------------------------------------
// Words that rise out of a mask, staggered, when the heading arrives.
// The full sentence stays in aria-label; the split words are presentational.
// ---------------------------------------------------------------------------
export function RevealText({ as: Tag = 'h2', text, className = '', delay = 0, ...rest }) {
    const ref = useRef(null);
    const words = String(text || '').split(/\s+/).filter(Boolean);

    useLayoutEffect(() => {
        const el = ref.current;
        if (!el) return undefined;
        if (prefersReducedMotion() || typeof IntersectionObserver === 'undefined') {
            el.classList.add('is-revealed');
            return undefined;
        }
        el.classList.remove('is-revealed');
        el.classList.add('is-armed');
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        el.classList.add('is-revealed');
                        observer.disconnect();
                    }
                });
            },
            { rootMargin: '0px 0px -8% 0px' }
        );
        observer.observe(el);
        return () => observer.disconnect();
    }, [text]);

    return (
        <Tag ref={ref} className={`reveal ${className}`} aria-label={text} {...rest}>
            {words.map((word, i) => (
                <React.Fragment key={`${word}-${i}`}>
                    <span className="reveal__mask" aria-hidden="true">
                        <span className="reveal__word" style={{ transitionDelay: `${delay + i * 35}ms` }}>
                            {word}
                        </span>
                    </span>
                    {i < words.length - 1 ? ' ' : null}
                </React.Fragment>
            ))}
        </Tag>
    );
}
