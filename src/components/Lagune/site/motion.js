import React, { useEffect, useLayoutEffect, useRef } from 'react';

export function prefersReducedMotion() {
    return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function finePointer() {
    return typeof window !== 'undefined' && window.matchMedia('(pointer: fine)').matches;
}

// ---------------------------------------------------------------------------
// Smooth wheel scrolling (desktop, mouse/trackpad only).
// Only the wheel is eased; keyboard, scrollbar, anchors and touch stay native.
// Elements that scroll on their own (textarea, open menu) keep their wheel.
// ---------------------------------------------------------------------------
export function useSmoothWheel() {
    useEffect(() => {
        if (prefersReducedMotion() || !finePointer()) return undefined;
        let target = window.scrollY;
        let current = window.scrollY;
        let raf = 0;
        let animating = false;

        const maxScroll = () => document.documentElement.scrollHeight - window.innerHeight;

        const step = () => {
            current += (target - current) * 0.11;
            if (Math.abs(target - current) < 0.5) {
                current = target;
                animating = false;
            }
            window.scrollTo(0, current);
            if (animating) raf = requestAnimationFrame(step);
        };

        const ownsScroll = (el) => {
            for (let node = el; node && node !== document.body; node = node.parentElement) {
                if (node.tagName === 'TEXTAREA' || node.hasAttribute?.('data-native-scroll')) return true;
            }
            return false;
        };

        const onWheel = (e) => {
            if (e.ctrlKey || e.defaultPrevented || ownsScroll(e.target)) return;
            if (document.documentElement.classList.contains('is-scroll-locked')) return;
            e.preventDefault();
            if (!animating) {
                current = window.scrollY;
                target = current;
            }
            const delta = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * window.innerHeight : e.deltaY;
            target = Math.max(0, Math.min(maxScroll(), target + delta));
            if (!animating) {
                animating = true;
                raf = requestAnimationFrame(step);
            }
        };
        const onNativeScroll = () => {
            if (!animating) {
                current = window.scrollY;
                target = current;
            }
        };
        const onReset = () => {
            cancelAnimationFrame(raf);
            animating = false;
            current = target = window.scrollY;
        };

        window.addEventListener('wheel', onWheel, { passive: false });
        window.addEventListener('scroll', onNativeScroll, { passive: true });
        window.addEventListener('lagune:scroll-reset', onReset);
        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener('wheel', onWheel);
            window.removeEventListener('scroll', onNativeScroll);
            window.removeEventListener('lagune:scroll-reset', onReset);
        };
    }, []);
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
            els.forEach((el) => {
                const speed = parseFloat(el.dataset.speed) || 0;
                const r = el.getBoundingClientRect();
                if (r.bottom < -200 || r.top > window.innerHeight + 200) return;
                const offset = (r.top + r.height / 2 - mid) * speed;
                el.style.translate = `0 ${offset.toFixed(1)}px`;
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
                        <span className="reveal__word" style={{ transitionDelay: `${delay + i * 55}ms` }}>
                            {word}
                        </span>
                    </span>
                    {i < words.length - 1 ? ' ' : null}
                </React.Fragment>
            ))}
        </Tag>
    );
}

// ---------------------------------------------------------------------------
// Luminous cursor: a point and a ring that trails it; the ring opens over
// anything clickable. Fine pointers only; the system cursor returns for text.
// ---------------------------------------------------------------------------
export function Cursor() {
    const dotRef = useRef(null);
    const ringRef = useRef(null);

    useEffect(() => {
        if (prefersReducedMotion() || !finePointer()) return undefined;
        const dot = dotRef.current;
        const ring = ringRef.current;
        if (!dot || !ring) return undefined;
        document.documentElement.classList.add('has-lagune-cursor');

        let x = -100;
        let y = -100;
        let rx = -100;
        let ry = -100;
        let raf = 0;
        let visible = false;

        const loop = () => {
            rx += (x - rx) * 0.18;
            ry += (y - ry) * 0.18;
            dot.style.transform = `translate3d(${x}px, ${y}px, 0)`;
            ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
            raf = requestAnimationFrame(loop);
        };
        const onMove = (e) => {
            x = e.clientX;
            y = e.clientY;
            if (!visible) {
                visible = true;
                rx = x;
                ry = y;
                dot.classList.add('is-on');
                ring.classList.add('is-on');
            }
            const hot = e.target.closest && e.target.closest('a, button, [data-magnetic], label, summary');
            const text = e.target.closest && e.target.closest('input, textarea, select');
            ring.classList.toggle('is-hot', Boolean(hot) && !text);
            ring.classList.toggle('is-text', Boolean(text));
            dot.classList.toggle('is-text', Boolean(text));
        };
        const onLeave = () => {
            visible = false;
            dot.classList.remove('is-on');
            ring.classList.remove('is-on');
        };
        const onDown = () => ring.classList.add('is-down');
        const onUp = () => ring.classList.remove('is-down');

        document.addEventListener('pointermove', onMove, { passive: true });
        document.addEventListener('pointerleave', onLeave);
        document.addEventListener('pointerdown', onDown);
        document.addEventListener('pointerup', onUp);
        raf = requestAnimationFrame(loop);
        return () => {
            cancelAnimationFrame(raf);
            document.documentElement.classList.remove('has-lagune-cursor');
            document.removeEventListener('pointermove', onMove);
            document.removeEventListener('pointerleave', onLeave);
            document.removeEventListener('pointerdown', onDown);
            document.removeEventListener('pointerup', onUp);
        };
    }, []);

    return (
        <>
            <span ref={ringRef} className="cursor-ring" aria-hidden="true" />
            <span ref={dotRef} className="cursor-dot" aria-hidden="true" />
        </>
    );
}
