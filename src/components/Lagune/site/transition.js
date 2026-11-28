import { flushSync } from 'react-dom';

import { prefersReducedMotion } from './motion';

// Runs a state change inside a View Transition when the browser has them:
// - 'page'  : the new page rises like the tide (and shared titles glide),
// - 'theme' : dawn or night opens as a circle from the toggle,
// - 'fade'  : a short crossfade (language, content arriving from the base).
// Without View Transitions, or with reduced motion, the change is immediate.
export function supportsViewTransitions() {
    return typeof document !== 'undefined' && typeof document.startViewTransition === 'function' && !prefersReducedMotion();
}

let running = null;

export function withTransition(kind, update, origin) {
    if (!supportsViewTransitions()) {
        update();
        return null;
    }
    const root = document.documentElement;
    root.dataset.vt = kind;
    if (origin) {
        root.style.setProperty('--vt-x', `${origin.x}px`);
        root.style.setProperty('--vt-y', `${origin.y}px`);
    }
    if (running) running.skipTransition();
    const transition = document.startViewTransition(() => flushSync(update));
    running = transition;
    transition.finished.finally(() => {
        if (running === transition) {
            running = null;
            delete root.dataset.vt;
        }
    });
    return transition;
}
