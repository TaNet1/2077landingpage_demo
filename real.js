/* Recordings of the real client on a terminal's screen; nothing loads until it is asked for.
   The <video> elements stay outside the page and are painted into a canvas: with two or more videos in the page Chrome treats it
   like a video call and slows the whole page to 30 frames a second.
   The site is silent: the files have no sound track. */
import { langTail } from './clip.js?v=5';
/* one entry per recording: where the opened page sits in the picture [x, y, w, h]; then, in seconds, just before the question, page open, page closes.
   The recordings begin right before the question, the waiting is cut out, and the end fades into the start, so they can repeat. */
const PAGE = [.1500, .2281, .8500, .4573], MAP = [.1528, .2156, .8472, .6542], CHAT = [.4259, .1771, .5741, .2708], p = (box, ask, on, off) => ({ box, ask, on, off });
const PAGES = {
    '': { phone: p(PAGE, 0.76, 1.11, 6.66), parking: p(PAGE, 0.5, 0.85, 10.85), bus: p(PAGE, 0.66, 1.01, 9.66), toilet: p(MAP, 1.43, 1.78, 8.48), dining: p(PAGE, 0.82, 1.17, 13.25), events: p(PAGE, 0.8, 1.15, 10.9), hours: p(PAGE, 0.66, 1.01, 8.96), route: p(MAP, 0.96, 1.31, 8.11) },
    '-hk': { toilet: p(PAGE, 0.45, 1.05, 4.55), route: p(MAP, 0.8, 1.4, 8.1), parking: p(CHAT, 0.8, 1.76, 6.5) }, // this parking answer needs no page, so the conversation itself is enlarged
    '-en': { toilet: p(MAP, 0.5, 0.96, 8.3), route: p(MAP, 0.8, 1.33, 8.6), parking: p(PAGE, 0.45, 0.88, 11.65) }
};
/* these exist in Cantonese and English as well; the others are in Mandarin only */
const own = n => n === 'idle' || (PAGES[langTail()] || {})[n] ? langTail() : '';
export const pageOf = n => PAGES[own(n)][n];
export const realURL = n => `assets/clips/real-${n}${own(n)}.mp4?v=4`;
export const posterURL = n => realURL(n).replace('.mp4?v=4', '.webp?v=4');
const still = matchMedia('(prefers-reduced-motion: reduce)');
const makeVideo = () => { const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'; return v; };
const makeCanvas = (box, w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.setAttribute('aria-hidden', 'true'); box.append(c); return c; };

/* one recording, painted into its box whenever draw() finds a new picture */
export function film(box, w, h) {
    const v = makeVideo(), c = makeCanvas(box, w, h), g = c.getContext('2d', { alpha: false }), im = new Image(); let seen = -1; g.fillStyle = '#eef0f6'; g.fillRect(0, 0, w, h); im.onload = () => { if (seen < 0) g.drawImage(im, 0, 0, w, h); };
    return { video: v, load(src) { if (v.dataset.src === src) return; v.dataset.src = src; v.src = src; seen = -1; im.src = src.replace('.mp4', '.webp'); }, draw() { if (v.readyState < 2 || v.currentTime === seen) return; seen = v.currentTime; g.drawImage(v, 0, 0, w, h); } };
}

/* reel(box): moves between recordings with a short cross-fade */
export function reel(box) {
    const layer = [makeVideo(), makeVideo()], W = devicePixelRatio > 1.4 ? 1080 : 720, H = W * 16 / 9, c = makeCanvas(box, W, H), g = c.getContext('2d', { alpha: false }), poster = new Image();
    let top = -1, name = '', on = false, span = null, asked = false; // asked: started by a click, so it plays even with reduced motion
    let from = null, mix = 1, seen = -1, raf = 0, last = 0, wait = null, how = {}; g.fillStyle = '#5e6880'; g.fillRect(0, 0, W, H); poster.onload = () => { if (seen < 0) g.drawImage(poster, 0, 0, W, H); };
    const go = v => { if (on && !document.hidden && (!still.matches || asked)) v.play().catch(() => {}); };
    const load = (v, n, at) => { const u = realURL(n), page = pageOf(n); if (v.dataset.n !== u) { v.dataset.n = u; v.src = u; } const seek = () => { if (v.dataset.n !== u) return; try { v.currentTime = still.matches && !asked && page ? (page.on + page.off) / 2 : at; } catch { /* not ready */ } }; if (v.readyState) seek(); else v.addEventListener('loadedmetadata', seek, { once: true }); };
    /* the new recording takes over when it has a picture; until then the old one stays */
    const swap = v => { const old = top < 0 ? null : layer[top]; top = layer.indexOf(v); from = old === v ? null : wait && wait !== v ? wait : old; /* v may still be the picture on show when two changes follow quickly */ mix = from ? 0 : 1; wait = from; go(v); if (!old) seen = -1; };
    const paint = t => {
        raf = 0; if (!on || document.hidden) return; const dt = Math.min(.05, (t - last) / 1000 || 0); last = t;
        const v = layer[Math.max(0, top)]; if (top >= 0 && span && v.currentTime >= span[1]) v.currentTime = span[0]; if (top >= 0 && v.readyState > 1 && !v.seeking) {
            if (from) { mix = Math.min(1, mix + dt / .36); if (mix < 1 && from.readyState > 1) g.drawImage(from, 0, 0, W, H); g.globalAlpha = mix; g.drawImage(v, 0, 0, W, H); g.globalAlpha = 1; seen = v.currentTime; if (mix === 1) { const old = from; from = wait = null; old.pause(); } }
            else if (v.currentTime !== seen) { seen = v.currentTime; g.drawImage(v, 0, 0, W, H); }
        }
        raf = requestAnimationFrame(paint);
    };
    const run = () => { if (on && !raf && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(paint); } };
    layer.forEach(v => v.addEventListener('ended', () => { if (v !== layer[top]) return; v.currentTime = span ? span[0] : 0; go(v); }));
    document.addEventListener('visibilitychange', () => { if (top < 0) return; if (document.hidden) layer[top].pause(); else { go(layer[top]); run(); } });
    addEventListener('site-language-change', () => { if (top >= 0 && layer[top].dataset.n !== realURL(name)) this_.show(name, { ...how, again: true }); });
    const this_ = {
        get video() { return layer[Math.max(0, top)]; }, get name() { return name; }, get time() { return top < 0 ? 0 : layer[top].currentTime; }, get ready() { return top >= 0 && layer[top].readyState > 1; },
        /* ask: begin where the question appears. hold: keep repeating the part with the page open.
           Without them the whole recording plays from the start, again and again. */
        show(n, o = {}) {
            const { ask = false, hold = false, again = false, force = false } = how = o, page = pageOf(n); asked = force; span = hold && page ? [page.on + 1.5, page.off - .2] : null; if (n === name && !again) return; name = n;
            const at = ask && page ? page.ask : 0; if (top < 0) poster.src = posterURL(n); const v = layer[top < 0 ? 0 : 1 - top]; load(v, n, at); swap(v); run();
        },
        live(b) { if (on === b) return; on = b; if (top < 0) return; if (b) { go(layer[top]); run(); } else layer.forEach(v => v.pause()); },
    };
    return this_;
}
