import { createAct, show, seg, clamp, lerp, ease, easeOut } from './act-core.js?v=4';
const el = document.getElementById('lift'), tr = el.querySelector('.lift-t'), rooms = [...el.querySelectorAll('.room')], cab = el.querySelector('.shaft i'), marks = [...el.querySelectorAll('.shaft span')], N = rooms.length; let H = 0;
rooms.forEach((r, i) => { r.style.top = `calc(${N - 1 - i} * 100svh)`; }); marks.forEach((m, i) => { m.style.bottom = 7 + i / (N - 1) * 86 + '%'; });
createAct(el, { resize(w, h) { H = h; }, frame(p) { const raw = clamp((p - .02) / .96) * N, i = Math.min(N - 1, Math.floor(raw)), f = raw - i, pos = i ? i - 1 + ease(clamp(f / .42)) : 0, now = Math.round(pos);
    tr.style.transform = `translate3d(0,${(-(N - 1 - pos) * H).toFixed(1)}px,0)`; cab.style.bottom = 7 + pos / (N - 1) * 86 + '%'; marks.forEach((m, k) => m.classList.toggle('is-on', k === now));
    rooms.forEach((r, k) => [...r.querySelectorAll('.talk p')].forEach((q, j) => { const v = k < i ? 1 : k > i ? 0 : k ? seg(f, .3 + j * .16, .46 + j * .16, easeOut) : j ? seg(f, .12, .32, easeOut) : 1; show(q, v, `translate3d(0,${((1 - v) * 22).toFixed(1)}px,0)`); })); } });

const quiet = matchMedia('(prefers-reduced-motion: reduce)').matches; document.querySelectorAll('.live3 video').forEach(v => new IntersectionObserver(([e]) => { if (!e.isIntersecting) return v.pause(); if (!v.src) v.src = v.dataset.src; if (!quiet) v.play().catch(() => {}); }, { threshold: .15 }).observe(v));
