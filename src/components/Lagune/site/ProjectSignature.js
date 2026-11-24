import React, { useMemo } from 'react';

// A project's own patch of water, drawn from its address: one wake of light
// crossing a few faint currents. The wake fades from a dim tail to a bright
// head, with plankton dense near the head and sparse along the tail, like the
// site's own wake. Same slug, same picture. Stands in for a screenshot until
// the owner uploads real ones.

function seeded(text) {
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) {
        h ^= text.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return () => {
        h = Math.imul(h ^ (h >>> 15), 2246822507);
        h = Math.imul(h ^ (h >>> 13), 3266489909);
        h ^= h >>> 16;
        return (h >>> 0) / 4294967296;
    };
}

function wave(y0, amp, freq, phase, tilt) {
    const pts = [];
    for (let x = -10; x <= 410; x += 10) {
        const u = x / 400;
        pts.push([x, y0 + tilt * (u - 0.5) + Math.sin(u * Math.PI * 2 * freq + phase) * amp]);
    }
    return pts;
}

const toD = (pts) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');

export default function ProjectSignature({ seed }) {
    const art = useMemo(() => {
        const key = String(seed || 'lagune');
        const rand = seeded(key);
        const id = key.replace(/[^a-z0-9]/gi, '') || 'sig';

        // Faint currents: few, quiet, never a grid.
        const guides = Array.from({ length: 3 }, () => wave(40 + rand() * 160, 6 + rand() * 12, 0.5 + rand(), rand() * 6.3, (rand() - 0.5) * 60));

        // The wake: its height, slope, curvature and direction vary per project.
        const y0 = 70 + rand() * 100;
        const lit = wave(y0, 14 + rand() * 30, 0.4 + rand() * 0.9, rand() * 6.3, (rand() - 0.5) * 120);
        const reversed = rand() < 0.5;
        const path = reversed ? lit.slice().reverse() : lit;
        const start = Math.floor(path.length * (0.05 + rand() * 0.15));
        const end = Math.floor(path.length * (0.72 + rand() * 0.2));
        const trail = path.slice(start, end);
        const head = trail[trail.length - 1];
        const tail = trail[0];

        const plankton = Array.from({ length: 42 }, () => {
            const t = 1 - Math.pow(rand(), 2.2); // biased toward the head
            const p = trail[Math.min(trail.length - 1, Math.floor(t * trail.length))];
            const spread = 4 + (1 - t) * 22;
            return {
                x: p[0] + (rand() - 0.5) * spread * 2,
                y: p[1] + (rand() - 0.5) * spread * 2,
                r: 0.6 + t * 1.8 * rand() + 0.3,
                o: 0.15 + t * 0.75,
            };
        });
        return { id, guides, trail, head, tail, plankton };
    }, [seed]);

    const { id, guides, trail, head, tail, plankton } = art;
    return (
        <svg className="signature" viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
            <defs>
                <linearGradient id={`w-${id}`} gradientUnits="userSpaceOnUse" x1={tail[0]} y1={tail[1]} x2={head[0]} y2={head[1]}>
                    <stop offset="0" className="signature__stop-tail" />
                    <stop offset="0.65" className="signature__stop-mid" />
                    <stop offset="1" className="signature__stop-head" />
                </linearGradient>
                <radialGradient id={`h-${id}`}>
                    <stop offset="0" className="signature__stop-core" />
                    <stop offset="0.35" className="signature__stop-head" />
                    <stop offset="1" className="signature__stop-tail" />
                </radialGradient>
                <filter id={`g-${id}`} x="-20%" y="-50%" width="140%" height="200%">
                    <feGaussianBlur stdDeviation="2.4" result="b" />
                    <feMerge>
                        <feMergeNode in="b" />
                        <feMergeNode in="SourceGraphic" />
                    </feMerge>
                </filter>
            </defs>
            {guides.map((g, i) => (
                <path key={i} className="signature__line" d={toD(g)} />
            ))}
            <g filter={`url(#g-${id})`}>
                <path className="signature__lit" d={toD(trail)} stroke={`url(#w-${id})`} pathLength="1" />
                {plankton.map((p, i) => (
                    <circle key={i} className="signature__dot" cx={p.x.toFixed(1)} cy={p.y.toFixed(1)} r={p.r.toFixed(2)} style={{ opacity: p.o }} />
                ))}
            </g>
            <circle cx={head[0]} cy={head[1]} r="16" fill={`url(#h-${id})`} />
        </svg>
    );
}
