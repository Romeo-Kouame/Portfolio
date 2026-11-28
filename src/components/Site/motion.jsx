// The Swiss world moves little: one entrance per poster (the bars rise),
// page changes as a wipe on the grid. Everything else stays still.
export function prefersReducedMotion() {
    return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
