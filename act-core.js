/* Shared engine for the full-screen scroll "acts" on the homepage.
   An act is a tall section with a sticky stage. createAct() turns scroll position into a
   smoothed 0..1 progress value and only runs frames while the stage is on screen. */
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
export const easeOut = t => 1 - Math.pow(1 - t, 3);
/* 0 before a, 1 after b, eased in between */
export const seg = (p, a, b, fn = ease) => fn(clamp((p - a) / (b - a)));
/* fades in over a..b, holds, fades out over c..d */
export const band = (p, a, b, c, d) => Math.min(seg(p, a, b), 1 - seg(p, c, d));

export const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
export const compact = window.matchMedia('(max-width: 820px)');

export function createAct(section, { frame, resize }) {
    const stage = section.querySelector('.act-stage');
    let visible = false, raf = 0, last = 0, p = 0, seeded = false;
    const target = () => {
        const r = section.getBoundingClientRect();
        return clamp(-r.top / Math.max(1, r.height - stage.offsetHeight));
    };
    const tick = now => {
        raf = 0;
        if (!visible || document.hidden) return;
        const dt = Math.min(.05, (now - (last || now)) / 1000);
        last = now;
        const t = target();
        // Reduced motion follows the scrollbar exactly, with no trailing movement.
        p = !seeded || reduceMotion.matches ? t : p + (t - p) * (1 - Math.exp(-dt * 9));
        seeded = true;
        frame(p, dt, now / 1000);
        raf = requestAnimationFrame(tick);
    };
    const start = () => { if (!raf && visible && !document.hidden) { last = 0; raf = requestAnimationFrame(tick); } };
    const layout = () => resize(stage.clientWidth, stage.clientHeight);

    const videos = [...section.querySelectorAll('video[data-src]')];
    new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return;
        videos.forEach(v => { if (!v.src) { v.src = v.dataset.src; v.load(); } });
    }, { rootMargin: '120% 0px' }).observe(section);
    new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        section.classList.toggle('is-onscreen', visible);
        videos.forEach(v => visible ? v.play().catch(() => {}) : v.pause());
        if (visible) start(); else seeded = false;
    }).observe(stage);
    document.addEventListener('visibilitychange', start);
    new ResizeObserver(layout).observe(stage);
    window.addEventListener('site-language-change', () => requestAnimationFrame(layout));
    if (document.fonts) document.fonts.ready.then(layout);
    layout();
    return { stage };
}

/* Captions: one per beat, cross-faded with a small vertical travel. */
export function captions(section, beats) {
    const items = [...section.querySelectorAll('.act-cap > div')];
    return p => items.forEach((el, i) => {
        const [a, b] = beats[i];
        const first = i === 0, lastOne = i === beats.length - 1;
        const vin = first ? 1 : seg(p, a, a + .035, easeOut);
        const vout = lastOne ? 0 : seg(p, b - .03, b);
        const o = vin * (1 - vout);
        el.style.opacity = o.toFixed(3);
        el.style.transform = `translate3d(0,${((1 - vin) * 34 - vout * 26).toFixed(1)}px,0)`;
        el.style.visibility = o < .01 ? 'hidden' : 'visible';
    });
}

/* Untransformed position of an element inside its stage. */
export function boxIn(stage, el) {
    let x = 0, y = 0, n = el;
    while (n && n !== stage) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
    return { x, y, w: el.offsetWidth, h: el.offsetHeight, cx: x + el.offsetWidth / 2, cy: y + el.offsetHeight / 2 };
}

export function show(el, o, transform) {
    el.style.opacity = o.toFixed(3);
    el.style.visibility = o < .01 ? 'hidden' : 'visible';
    if (transform !== undefined) el.style.transform = transform;
}

/* Value along a list of [progress, value] keys, eased between neighbours. */
export function keys(p, list) {
    if (p <= list[0][0]) return list[0][1];
    for (let i = 1; i < list.length; i++) if (p <= list[i][0]) return lerp(list[i - 1][1], list[i][1], ease(clamp((p - list[i - 1][0]) / (list[i][0] - list[i - 1][0]))));
    return list[list.length - 1][1];
}
/* Runs once when an element is about a screen away. */
export function soon(el, fn, margin = '110% 0px') { new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); fn(); } }, { rootMargin: margin }).observe(el); }
