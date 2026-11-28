import React, { useMemo } from 'react';

// A project's poster: one composition of arcs, bars and screens on the grid.
// The geometry carries facts, never decoration:
// - the large shape is signal red only when the project is delivered
//   (in progress: red stripes; prototype or concept: a 50 % dot screen;
//   status not given: a 20 % dot screen, so nothing is claimed);
// - the number of bars is the number of technologies (1 to 5);
// - the arrangement comes from the project's address, so it never changes.

function hash(text) {
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) {
        h ^= text.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return h >>> 0;
}

const LAYOUTS = ['arc-bars', 'half-stripes', 'rings-bars', 'block-arc'];

export function markFacts(project) {
    const tags = Array.isArray(project.tags) ? project.tags.length : 0;
    return {
        bars: Math.max(1, Math.min(5, tags)),
        status: project.status || '',
        layout: LAYOUTS[hash(String(project.slug || project.id)) % LAYOUTS.length],
        flip: hash(`${project.slug}-flip`) % 2 === 1,
    };
}

export default function Mark({ project, className = '' }) {
    const { bars, status, layout, flip } = useMemo(() => markFacts(project), [project]);
    const id = `m-${String(project.slug || project.id).replace(/[^a-z0-9-]/gi, '')}`;
    // The shape that carries the status.
    const fill = status === 'delivered' ? 'var(--red)' : status === 'in-progress' ? `url(#${id}-stripes)` : status ? `url(#${id}-dots)` : `url(#${id}-screen)`;

    // Bars share the right half of the poster, evenly spaced on the grid.
    // Few technologies make wide bars; many make a dense row.
    const barW = bars <= 2 ? 14 : 8;
    const gap = bars > 1 ? (52 - barW * bars) / (bars - 1) : 0;
    const barX = (i) => 64 + i * (barW + Math.max(4, gap));

    let shapes;
    if (layout === 'arc-bars') {
        shapes = (
            <>
                <path d="M4 116 V4 A112 112 0 0 1 60 18 L60 116 Z" fill={fill} />
                {Array.from({ length: bars }, (_, i) => (
                    <rect key={i} className="mark__bar" x={barX(i)} y="12" width={barW} height="104" fill="var(--ink)" style={{ '--i': i }} />
                ))}
            </>
        );
    } else if (layout === 'half-stripes') {
        shapes = (
            <>
                <path d="M4 60 A56 56 0 0 1 116 60 Z" fill={fill} />
                {Array.from({ length: bars }, (_, i) => (
                    <rect key={i} className="mark__bar mark__bar--h" x="4" y={70 + i * 9} width="112" height="5" fill="var(--ink)" style={{ '--i': i }} />
                ))}
            </>
        );
    } else if (layout === 'rings-bars') {
        shapes = (
            <>
                {/* concentric quarter rings around the bottom-left corner */}
                {[104, 80, 56, 32].map((r, i) => (
                    <path key={r} d={`M4 ${116 - r} A${r} ${r} 0 0 1 ${4 + r} 116`} fill="none" stroke={i === 0 ? fill : 'var(--ink)'} strokeWidth="12" />
                ))}
                {Array.from({ length: bars }, (_, i) => (
                    // in the free top-right corner, outside the outer ring
                    <rect key={i} className="mark__bar" x={110 - i * 7} y="4" width="4" height="34" fill="var(--ink)" style={{ '--i': i }} />
                ))}
            </>
        );
    } else {
        shapes = (
            <>
                <rect x="4" y="4" width="54" height="54" fill={fill} />
                <path d="M62 116 V62 A54 54 0 0 1 116 116 Z" fill="var(--ink)" />
                {Array.from({ length: bars }, (_, i) => (
                    <rect key={i} className="mark__bar" x={66 + i * 10} y="4" width="6" height="50" fill="var(--ink)" style={{ '--i': i }} />
                ))}
            </>
        );
    }

    return (
        <svg className={`mark ${className}`} viewBox="0 0 120 120" aria-hidden="true" focusable="false">
            <defs>
                <pattern id={`${id}-dots`} width="5" height="5" patternUnits="userSpaceOnUse">
                    <circle cx="2.5" cy="2.5" r="1.4" fill="var(--ink)" />
                </pattern>
                <pattern id={`${id}-screen`} width="4" height="4" patternUnits="userSpaceOnUse">
                    <circle cx="2" cy="2" r="0.9" fill="var(--ink)" />
                </pattern>
                <pattern id={`${id}-stripes`} width="8" height="8" patternUnits="userSpaceOnUse">
                    <rect width="8" height="4" fill="var(--red)" />
                </pattern>
            </defs>
            <g transform={flip ? 'translate(120 0) scale(-1 1)' : undefined}>{shapes}</g>
        </svg>
    );
}
