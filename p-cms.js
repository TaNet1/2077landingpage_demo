import { reel } from './real.js?v=4';
/* The real console, page by page. It turns over by itself until someone picks a page. */
const cv = document.querySelector('.cv'), tabs = [...cv.querySelectorAll('[role=tab]')], pics = [...cv.querySelectorAll('.cv-view img')], view = cv.querySelector('.cv-view'), still = matchMedia('(prefers-reduced-motion: reduce)');
let at = 0; const pick = (i, focus) => { at = i; tabs.forEach((t, n) => { t.setAttribute('aria-selected', String(n === i)); t.tabIndex = n === i ? 0 : -1; }); pics.forEach((p, n) => p.classList.toggle('is-on', n === i)); view.setAttribute('aria-labelledby', tabs[i].id); if (focus) tabs[i].focus(); };
const take = (i, focus) => { cv.classList.remove('is-auto'); pick((i + tabs.length) % tabs.length, focus); };
tabs.forEach((t, i) => { t.addEventListener('click', () => take(i)); t.addEventListener('keydown', e => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); take(i + d, true); } }); t.addEventListener('animationend', e => { if (e.animationName === 'cvRun' && cv.classList.contains('is-auto')) pick((at + 1) % tabs.length); }); });
if (!still.matches) cv.classList.add('is-auto'); new IntersectionObserver(([e]) => cv.classList.toggle('is-off', !e.isIntersecting), { threshold: .2 }).observe(view);

/* One save in the console, one change on the terminal. The pointer follows the recording's own clock: the outfit changes at 16.1 s. */
const cx = document.querySelector('.cx'), v = cx.querySelector('video'), after = cx.querySelector('.cx-b'), marks = [...cx.querySelectorAll('.cx-m')], cur = cx.querySelector('.cx-cur'), con = cx.querySelector('.cx-con'); let on = false, raf = 0;
const FROM = 12.4, TO = 20.6, ease = k => k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2, seg = (t, a, b) => ease(Math.min(1, Math.max(0, (t - a) / (b - a)))), mix = (a, b, k) => a + (b - a) * k;
const frame = () => { raf = 0; if (!on || document.hidden) return; const t = v.currentTime; if (t >= TO || (v.readyState && t < FROM - .2)) v.currentTime = FROM;
    const a = seg(t, FROM + .3, 13.5), b = seg(t, 14.2, 15.2), x = mix(mix(70, 47.500, a), 94.800, b), y = mix(mix(48, 91, a), 76.500, b), saved = t > 15.75;
    cur.style.transform = `translate3d(${(x / 100 * con.offsetWidth).toFixed(1)}px,${(y / 100 * con.offsetHeight).toFixed(1)}px,0) scale(${t > 13.55 && t < 13.75 || t > 15.4 && t < 15.6 ? .82 : 1})`; marks[0].classList.toggle('is-on', t > 13.6 && !saved); marks[1].classList.toggle('is-on', t > 15.45 && t < 16.4); after.classList.toggle('is-on', saved); raf = requestAnimationFrame(frame); };
new IntersectionObserver(([e]) => { on = e.isIntersecting; if (!on) return v.pause(); if (!v.src) { v.src = v.dataset.src; v.addEventListener('loadedmetadata', () => { v.currentTime = still.matches ? 18 : FROM; }, { once: true }); } if (still.matches) { after.classList.add('is-on'); return; } v.play().catch(() => {}); if (!raf) raf = requestAnimationFrame(frame); }, { threshold: .15 }).observe(cx);
document.addEventListener('visibilitychange', () => { if (!document.hidden && on && !still.matches) { v.play().catch(() => {}); if (!raf) raf = requestAnimationFrame(frame); } });

/* Where she stands: two parts of one recording. They take turns until someone picks a side. */
const cp = document.querySelector('.cp'), sides = [...cp.querySelectorAll('[data-s]')], stand = reel(cp.querySelector('.dv-s')); let side = 'l', turn = 0, mine = false;
const place = (s, click) => { side = s; sides.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.s === s))); stand.show('side-' + s, { force: click }); };
sides.forEach(b => b.addEventListener('click', () => { mine = true; clearInterval(turn); place(b.dataset.s, true); }));
new IntersectionObserver(([e]) => { stand.live(e.isIntersecting); clearInterval(turn); if (!e.isIntersecting) return; if (!stand.name) place('l'); if (!mine && !still.matches) turn = setInterval(() => place(side === 'l' ? 'r' : 'l'), 3600); }, { threshold: .25 }).observe(cp);
