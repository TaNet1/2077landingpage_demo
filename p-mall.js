import { createAct, show, seg, clamp, lerp, ease, easeOut } from './act-core.js?v=5';
import { film, realURL } from './real.js?v=4';
import { actor } from './clip.js?v=5';
/* The lift goes up floor by floor. She is on every floor: she listens on the way and answers when the question is there. */
const el = document.getElementById('lift'), tr = el.querySelector('.lift-t'), rooms = [...el.querySelectorAll('.room')], cab = el.querySelector('.shaft i'), marks = [...el.querySelectorAll('.shaft span')], N = rooms.length, her = actor(el.querySelector('.lift-k')), LINE = ['kiko-parking', 'kiko-route', 'kiko-right', 'kiko-listen', 'kiko-phone']; let H = 0, floor = -1, told = false;
rooms.forEach((r, i) => { r.style.top = `calc(${N - 1 - i} * 100svh)`; }); marks.forEach((m, i) => { m.style.bottom = 7 + i / (N - 1) * 86 + '%'; });
createAct(el, { resize(w, h) { H = h; }, frame(p) { const raw = clamp((p - .02) / .96) * N, i = Math.min(N - 1, Math.floor(raw)), f = raw - i, pos = i ? i - 1 + ease(clamp(f / .42)) : 0, now = Math.round(pos);
    tr.style.transform = `translate3d(0,${(-(N - 1 - pos) * H).toFixed(1)}px,0)`; cab.style.bottom = 7 + pos / (N - 1) * 86 + '%'; marks.forEach((m, k) => m.classList.toggle('is-on', k === now));
    const say = i ? f > .5 : f > .16; if (i !== floor || say !== told) { if (i !== floor) her.rest(); floor = i; told = say; if (say) her.play(LINE[i], { restart: true }); }
    rooms.forEach((r, k) => [...r.querySelectorAll('.talk p')].forEach((q, j) => { const v = k < i ? 1 : k > i ? 0 : k ? seg(f, .3 + j * .16, .46 + j * .16, easeOut) : j ? seg(f, .12, .32, easeOut) : 1; show(q, v, `translate3d(0,${((1 - v) * 22).toFixed(1)}px,0)`); })); } });

/* three recordings side by side, painted into canvases (see real.js) */
const quiet = matchMedia('(prefers-reduced-motion: reduce)').matches, films = [...document.querySelectorAll('[data-film]')].map(box => { const f = film(box, 720, 1280); f.video.loop = true; f.on = false; new IntersectionObserver(([e]) => { f.on = e.isIntersecting; if (!f.on) return f.video.pause(); f.load(realURL(box.dataset.film)); if (!quiet) f.video.play().catch(() => {}); run(); }, { threshold: .15 }).observe(box); addEventListener('site-language-change', () => { if (f.on) { f.load(realURL(box.dataset.film)); if (!quiet) f.video.play().catch(() => {}); run(); } }); return f; });
let raf = 0; const paint = () => { raf = 0; let any = false; films.forEach(f => { if (f.on) { any = true; f.draw(); } }); if (any && !document.hidden) raf = requestAnimationFrame(paint); }; function run() { if (!raf) raf = requestAnimationFrame(paint); } document.addEventListener('visibilitychange', () => { if (!document.hidden) run(); });
