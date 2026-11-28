import { useEffect, useRef } from 'react';

// A night sea of plankton on a 2D canvas.
// - Plankton are emissive points (pre-rendered glow sprites, additive blend),
//   seeded along the current's streamlines so they gather into filaments with
//   dark water between them; near ones are larger and brighter than far ones.
// - The pointer (or finger) excites the plankton it passes and leaves a wake:
//   one ribbon of light with a bright head and a tail that fades over seconds.
// - On arrival, and again after a quiet spell, a "ghost" wake crosses the water
//   so a still frame or a phone always shows the mechanism.
// - Elements marked [data-calm] dim whatever swims behind them, so text reads.
// - Reduced motion renders one still frame; a hidden tab pauses the loop.

const THEMES = {
    night: {
        clear: 'rgb(3, 6, 11)',
        fade: 'rgba(3, 6, 11, 0.42)',
        blend: 'lighter',
        idle: [31, 184, 255],
        lit: [102, 246, 255],
        core: [234, 246, 255],
        idleAlpha: 0.5,
        density: 1,
        sizeScale: 1,
    },
    // Dawn: grains of blue ink on warm paper, rarer and larger than night's plankton.
    dawn: {
        clear: 'rgb(244, 240, 232)',
        fade: 'rgba(244, 240, 232, 0.5)',
        blend: 'source-over',
        idle: [70, 92, 122],
        lit: [0, 98, 176],
        core: [0, 81, 155],
        idleAlpha: 0.26,
        density: 0.3,
        sizeScale: 1.5,
    },
};

const WAKE_LIFE = 5200; // ms a wake point stays lit
const GHOST_LIFE = 9000; // the arrival wake lingers longer

function current(x, y, t) {
    // Interfering waves give smooth eddies without a noise library.
    return (
        Math.sin(x * 0.0016 + t * 0.00011) * 1.6 +
        Math.cos(y * 0.0021 - t * 0.00009) * 1.4 +
        Math.sin((x + y) * 0.0009 + t * 0.00005) * 1.1
    );
}

// A wake point carries fixed scatter offsets so its spray holds still between frames.
function wakePoint(x, y, t, life) {
    const j = [];
    for (let k = 0; k < 3; k++) {
        const a = Math.random() * Math.PI * 2;
        const r = 0.45 + Math.random() * 0.55;
        j.push(Math.cos(a) * r, Math.sin(a) * r);
    }
    j.push(Math.random());
    return { x, y, t, life, j };
}

function makeSprite([r, g, b], size) {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const ctx = c.getContext('2d');
    const half = size / 2;
    const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
    grad.addColorStop(0, `rgba(${r},${g},${b},1)`);
    grad.addColorStop(0.18, `rgba(${r},${g},${b},0.85)`);
    grad.addColorStop(0.45, `rgba(${r},${g},${b},0.22)`);
    grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    return c;
}

export default function PlanktonField({ theme = 'night' }) {
    const canvasRef = useRef(null);
    const themeRef = useRef(theme);
    themeRef.current = theme;

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas && canvas.getContext('2d');
        if (!ctx) return undefined;

        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        let width = 0;
        let height = 0;
        let particles = [];
        let seeds = [];
        let raf = 0;
        let running = true;
        let lastScroll = window.scrollY;
        let scrollPush = 0;
        let sprites = {};
        let spriteTheme = '';

        const pointer = { x: 0, y: 0, lastMove: -1e9 };
        let attract = null;
        const wake = []; // { x, y, t, life }
        const ghost = { start: performance.now() + 300, duration: 3200, lastG: -1 };

        const ensureSprites = () => {
            const name = themeRef.current;
            if (spriteTheme === name) return;
            const th = THEMES[name];
            sprites = { idle: makeSprite(th.idle, 32), lit: makeSprite(th.lit, 48), core: makeSprite(th.core, 64) };
            spriteTheme = name;
        };

        // Streamline points: plankton are seeded along the current so they
        // gather into filaments rather than a uniform speckle.
        const traceSeeds = (now) => {
            seeds = [];
            const lines = Math.round(Math.max(14, (width * height) / 52000));
            for (let l = 0; l < lines; l++) {
                let x = Math.random() * width;
                let y = Math.random() * height;
                for (let s = 0; s < 220; s++) {
                    const a = current(x, y, now);
                    x += Math.cos(a) * 4;
                    y += Math.sin(a) * 4;
                    if (x < 0 || x > width || y < 0 || y > height) break;
                    seeds.push(x, y);
                }
            }
        };

        const place = (p) => {
            if (seeds.length > 0 && Math.random() < 0.82) {
                const i = Math.floor(Math.random() * (seeds.length / 2)) * 2;
                p.x = seeds[i] + (Math.random() - 0.5) * 14;
                p.y = seeds[i + 1] + (Math.random() - 0.5) * 14;
            } else {
                p.x = Math.random() * width;
                p.y = Math.random() * height;
            }
            p.z = 0.35 + Math.random() * 0.65; // depth: near plankton are bigger and brighter
            p.e = 0;
            p.tw = Math.random() * Math.PI * 2; // twinkle phase
            p.speed = (0.25 + Math.random() * 0.45) * (0.6 + p.z * 0.6);
            return p;
        };

        const resize = () => {
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = Math.round(width * dpr);
            canvas.height = Math.round(height * dpr);
            canvas.style.width = `${width}px`;
            canvas.style.height = `${height}px`;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            traceSeeds(performance.now());
            // Phones, data saver or a small device: half the plankton, same water.
            const conn = navigator.connection || {};
            const light = width < 720 || conn.saveData || (navigator.deviceMemory && navigator.deviceMemory <= 4);
            const count = Math.round(Math.min(4200, Math.max(900, (width * height) / 520)) * (light ? 0.5 : 1));
            particles = Array.from({ length: count }, () => place({}));
            ctx.fillStyle = THEMES[themeRef.current].clear;
            ctx.fillRect(0, 0, width, height);
        };

        const calmRects = () => {
            const pad = 24;
            const rects = [];
            document.querySelectorAll('[data-calm]').forEach((el) => {
                const r = el.getBoundingClientRect();
                if (r.bottom < 0 || r.top > height || r.width === 0) return;
                rects.push({ l: r.left - pad, r: r.right + pad, t: r.top - pad, b: r.bottom + pad });
            });
            return rects;
        };
        const inCalm = (rects, x, y) => {
            for (let i = 0; i < rects.length; i++) {
                const z = rects[i];
                if (x > z.l && x < z.r && y > z.t && y < z.b) return true;
            }
            return false;
        };

        const ghostPoint = (g) => {
            const ease = 1 - Math.pow(1 - g, 3);
            if (height > width * 1.2) {
                // Phones: the open water is the band under the bar, so the wake
                // crosses there, right to left, where nothing reads behind it.
                return {
                    x: width * (0.98 - ease * 0.96),
                    y: height * (0.115 + Math.sin(ease * Math.PI * 2) * 0.018),
                };
            }
            return {
                x: width * (0.04 + ease * 0.92),
                y: height * (0.66 + Math.sin(ease * Math.PI * 1.5) * 0.1),
            };
        };

        const frame = (now, draw) => {
            ensureSprites();
            const th = THEMES[themeRef.current];
            const calm = calmRects();
            const pastHero = Math.min(1, window.scrollY / Math.max(1, height * 0.9));
            const globalAlpha = 1 - pastHero * 0.45;

            // Ghost swimmer: adds wake points as it crosses, then rests.
            const g = (now - ghost.start) / ghost.duration;
            if (g >= 0 && g <= 1) {
                // Fill the path between frames so a slow frame never leaves a gap.
                const from = Math.max(0, ghost.lastG);
                for (let gg = from; gg <= g; gg += 0.004) {
                    const pt = ghostPoint(gg);
                    const t = ghost.start + gg * ghost.duration;
                    wake.push(wakePoint(pt.x, pt.y, t, GHOST_LIFE));
                }
                ghost.lastG = g;
            } else if (g > 1 && now - pointer.lastMove > 10000 && now - ghost.start > ghost.duration + 9000) {
                ghost.start = now;
                ghost.lastG = -1;
            }
            while (wake.length && now - wake[0].t > wake[0].life) wake.shift();
            if (wake.length > 900) wake.splice(0, wake.length - 900);

            scrollPush *= 0.9;
            const stretch = 1 + Math.min(1.6, Math.abs(scrollPush) * 0.3);

            // Plankton drift with the current; recent wake points excite them.
            for (let i = 0; i < particles.length; i++) {
                const p = particles[i];
                const a = current(p.x, p.y, now);
                p.x += Math.cos(a) * p.speed * (1 + p.e * 1.5);
                p.y += Math.sin(a) * p.speed * (1 + p.e * 1.5) + scrollPush * p.z;

                // The CV under the pointer draws the nearby plankton to it.
                if (attract) {
                    const ax = attract.x - p.x;
                    const ay = attract.y - p.y;
                    const ad = ax * ax + ay * ay;
                    if (ad < 57600) {
                        p.x += ax * 0.014;
                        p.y += ay * 0.014;
                        p.e = Math.min(1, p.e + 0.03);
                    }
                }
                for (let w = Math.max(0, wake.length - 24); w < wake.length; w += 2) {
                    const q = wake[w];
                    const dx = p.x - q.x;
                    const dy = p.y - q.y;
                    const d2 = dx * dx + dy * dy;
                    if (d2 < 6400) p.e = Math.min(1, p.e + (1 - Math.sqrt(d2) / 80) * 0.08);
                }
                p.e *= 0.982;

                if (p.x < -20 || p.x > width + 20 || p.y < -20 || p.y > height + 20) place(p);
            }

            if (!draw) return;

            ctx.globalCompositeOperation = 'source-over';
            ctx.globalAlpha = 1;
            ctx.fillStyle = th.fade;
            ctx.fillRect(0, 0, width, height);
            ctx.globalCompositeOperation = th.blend;

            const visible = Math.round(particles.length * th.density);
            const narrowBoost = width < 720 ? 1.2 : 1;
            for (let i = 0; i < visible; i++) {
                const p = particles[i];
                const twinkle = 0.75 + Math.sin(now * 0.002 + p.tw) * 0.25;
                let alpha = (th.idleAlpha * narrowBoost * p.z * twinkle + p.e * 0.9) * globalAlpha;
                if (inCalm(calm, p.x, p.y)) alpha *= p.e > 0.25 ? 0.05 : 0.12;
                if (alpha < 0.02) continue;
                const lit = p.e > 0.25;
                const sprite = lit ? sprites.lit : sprites.idle;
                const size = (lit ? 9 + p.e * 10 : 3 + p.z * 4) * th.sizeScale;
                // A fast scroll stretches the plankton along the water's motion.
                const tall = size * stretch;
                ctx.globalAlpha = Math.min(1, alpha);
                ctx.drawImage(sprite, p.x - size / 2, p.y - tall / 2, size, tall);
            }
            ctx.globalAlpha = 1;

            // Wake: the body is a spray of lit plankton around the path that
            // spreads and thins with age; only the fresh part near the head
            // carries a thin bright core, drawn as one continuous path so the
            // joints never stack light.
            if (wake.length > 1) {
                const fromHead = new Array(wake.length);
                fromHead[wake.length - 1] = 0;
                for (let w = wake.length - 2; w >= 0; w--) {
                    const a = wake[w];
                    const b = wake[w + 1];
                    const gap = b.t - a.t > 220 || Math.abs(b.x - a.x) + Math.abs(b.y - a.y) > 90;
                    fromHead[w] = gap ? 0 : fromHead[w + 1] + Math.hypot(b.x - a.x, b.y - a.y);
                }

                for (let w = 0; w < wake.length; w += 2) {
                    const q = wake[w];
                    const life = 1 - (now - q.t) / q.life;
                    if (life <= 0 || inCalm(calm, q.x, q.y)) continue;
                    // The freshest stretch near the head is the bright core alone.
                    if (fromHead[w] < 60) continue;
                    // Older stretches thin out irregularly, so the trail never strings into beads.
                    if (q.j[6] > life + 0.35) continue;
                    const age = 1 - life;
                    // Always at least 10px off the path, spreading further with age.
                    const spread = 10 + age * 24;
                    const count = life > 0.5 ? 3 : life > 0.2 ? 2 : 1;
                    for (let k = 0; k < count; k++) {
                        const jx = q.j[k * 2] * spread;
                        const jy = q.j[k * 2 + 1] * spread;
                        const size = 4 + q.j[6] * 5 + life * 4;
                        ctx.globalAlpha = Math.min(1, Math.pow(life, 1.4) * 0.6 * globalAlpha);
                        ctx.drawImage(sprites.lit, q.x + jx - size / 2, q.y + jy - size / 2, size, size);
                    }
                }
                ctx.globalAlpha = 1;

                // Core banded by distance from the head: foam on the last 40px,
                // lume to 160px, faint wake-blue beyond; each band one path.
                ctx.lineCap = 'round';
                ctx.lineJoin = 'round';
                const bands = [
                    { lo: 160, hi: 1e9, color: th.idle, alpha: 0.2, width: 0.7 },
                    { lo: 40, hi: 160, color: th.lit, alpha: 0.45, width: 1 },
                    { lo: 0, hi: 40, color: th.core, alpha: 0.85, width: 1.4 },
                ];
                for (let b = 0; b < bands.length; b++) {
                    const band = bands[b];
                    ctx.strokeStyle = `rgba(${band.color[0]},${band.color[1]},${band.color[2]},${(band.alpha * globalAlpha).toFixed(3)})`;
                    ctx.lineWidth = band.width;
                    ctx.beginPath();
                    let open = false;
                    for (let w = 1; w < wake.length; w++) {
                        const q0 = wake[w - 1];
                        const q1 = wake[w];
                        const life = 1 - (now - q1.t) / q1.life;
                        const d = fromHead[w];
                        const joins =
                            life > 0.7 &&
                            d >= band.lo &&
                            d < band.hi &&
                            q1.t - q0.t <= 220 &&
                            Math.abs(q1.x - q0.x) + Math.abs(q1.y - q0.y) <= 90 &&
                            !inCalm(calm, q1.x, q1.y) &&
                            !inCalm(calm, q0.x, q0.y);
                        if (!joins) {
                            open = false;
                            continue;
                        }
                        if (!open) {
                            ctx.moveTo(q0.x, q0.y);
                            open = true;
                        }
                        ctx.lineTo(q1.x, q1.y);
                    }
                    ctx.stroke();
                }
                const head = wake[wake.length - 1];
                const headLife = 1 - (now - head.t) / head.life;
                if (headLife > 0.6 && !inCalm(calm, head.x, head.y)) {
                    ctx.globalAlpha = headLife * globalAlpha;
                    ctx.drawImage(sprites.core, head.x - 24, head.y - 24, 48, 48);
                    ctx.globalAlpha = 1;
                }
            }
        };

        // Past the hero the water is a backdrop: 30 frames a second are enough.
        let odd = false;
        const loop = (now) => {
            if (!running) return;
            odd = !odd;
            const backdrop = window.scrollY > height * 1.2;
            if (!backdrop || odd) frame(now, true);
            raf = requestAnimationFrame(loop);
        };

        const onMove = (e) => {
            const now = performance.now();
            const target = e.target && e.target.closest ? e.target.closest('[data-attract]') : null;
            if (target) {
                const r = target.getBoundingClientRect();
                attract = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
            } else {
                attract = null;
            }
            const moved = Math.hypot(e.clientX - pointer.x, e.clientY - pointer.y);
            pointer.x = e.clientX;
            pointer.y = e.clientY;
            pointer.lastMove = now;
            if (moved > 3) {
                // Interpolate long moves so the ribbon follows the hand, not a chord.
                const prev = wake[wake.length - 1];
                if (prev && now - prev.t < 120 && moved > 14 && moved < 400) {
                    const steps = Math.ceil(moved / 12);
                    for (let k = 1; k < steps; k++) {
                        wake.push(wakePoint(prev.x + ((e.clientX - prev.x) * k) / steps, prev.y + ((e.clientY - prev.y) * k) / steps, now, WAKE_LIFE));
                    }
                }
                wake.push(wakePoint(e.clientX, e.clientY, now, WAKE_LIFE));
            }
        };
        const onScroll = () => {
            const y = window.scrollY;
            scrollPush = Math.max(-5, Math.min(5, scrollPush + (lastScroll - y) * 0.04));
            lastScroll = y;
        };
        const onVisibility = () => {
            if (document.hidden) {
                running = false;
                cancelAnimationFrame(raf);
            } else if (!reduced && !running) {
                running = true;
                raf = requestAnimationFrame(loop);
            }
        };

        resize();
        window.addEventListener('resize', resize);

        if (reduced) {
            // One still image: the water at rest with the arrival wake drawn in place.
            const t = performance.now();
            for (let i = 0; i <= 250; i++) {
                const pt = ghostPoint(i / 250);
                wake.push(wakePoint(pt.x, pt.y, t - (250 - i) * 10, GHOST_LIFE));
            }
            ghost.start = -1e12;
            for (let i = 0; i < 12; i++) frame(t, i === 11);
            return () => window.removeEventListener('resize', resize);
        }

        // A page change sends a wake across the water (dispatched by the router shell).
        const onSurge = () => {
            ghost.start = performance.now();
            ghost.lastG = -1;
        };
        window.addEventListener('lagune:surge', onSurge);
        window.addEventListener('pointermove', onMove, { passive: true });
        window.addEventListener('pointerdown', onMove, { passive: true });
        window.addEventListener('scroll', onScroll, { passive: true });
        document.addEventListener('visibilitychange', onVisibility);
        const reseed = setInterval(() => traceSeeds(performance.now()), 12000);
        raf = requestAnimationFrame(loop);

        return () => {
            running = false;
            cancelAnimationFrame(raf);
            clearInterval(reseed);
            window.removeEventListener('resize', resize);
            window.removeEventListener('lagune:surge', onSurge);
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerdown', onMove);
            window.removeEventListener('scroll', onScroll);
            document.removeEventListener('visibilitychange', onVisibility);
        };
    }, []);

    // A theme switch repaints the water at once instead of fading through.
    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas && canvas.getContext('2d');
        if (!ctx) return;
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1;
        ctx.fillStyle = THEMES[theme].clear;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.restore();
    }, [theme]);

    return <canvas ref={canvasRef} className="lagune-water" aria-hidden="true" />;
}
