/* The real device-control page beside the real client. The four buttons in the picture work: each one plays what the client recorded after that command.
   Until someone clicks, a pointer works through them. */
import { reel } from './real.js?v=4';
const root = document.getElementById('backend'), box = root.querySelector('.bk-con'), hits = [...root.querySelectorAll('.bk-hit')], chips = [...root.querySelectorAll('.bk-chips button')], cur = root.querySelector('.bk-cur'), pro = root.querySelector('.bk-pro'), wire = root.querySelector('.bk-wire'), path = wire.querySelector('path');
const screen = reel(root.querySelector('.pro-s')), still = matchMedia('(prefers-reduced-motion: reduce)');
const ACT = { clothes: ['change', 15.1, 6200], board: ['marketing', 0, 8200], curtain: ['display', 0, 9200], idle: ['idle', 0, 5200] }, ORDER = ['clothes', 'board', 'curtain', 'idle'];
const lang = () => document.documentElement.dataset.lang === 'en' ? 'en' : 'zh';
/* button positions in the picture, in % (the English page wraps one label) */
const AT = { zh: { clothes: [38.94, 26.9, 13.63, 6.67], idle: [38.94, 46.3, 13.63, 6.67], curtain: [53.56, 46.3, 13.63, 6.67], board: [68.19, 46.3, 13.63, 6.67] }, en: { clothes: [38.94, 26.9, 13.63, 6.67], idle: [38.94, 49.1, 13.63, 6.67], curtain: [53.56, 49.1, 13.63, 6.67], board: [68.19, 49.1, 13.63, 9.2] } };
let on = false, taken = false, timer = 0, i = 0;

const place = () => hits.forEach(b => { const [x, y, w, h] = AT[lang()][b.dataset.b]; Object.assign(b.style, { left: x + '%', top: y + '%', width: w + '%', height: h + '%' }); });
const mark = k => [...hits, ...chips].forEach(b => b.setAttribute('aria-pressed', String(b.dataset.b === k)));
function send(k) { // the command travels from the button to the terminal
    const r = root.querySelector('.bk-grid').getBoundingClientRect(), a = hits.find(b => b.dataset.b === k).getBoundingClientRect(), b = pro.getBoundingClientRect(); if (!r.width || innerWidth < 821) return;
    const x0 = a.right - r.left, y0 = a.top + a.height / 2 - r.top, x1 = b.left + b.width * .05 - r.left, y1 = b.top + b.height * .42 - r.top; wire.setAttribute('viewBox', `0 0 ${r.width} ${r.height}`); path.setAttribute('d', `M${x0} ${y0} C${x0 + (x1 - x0) * .55} ${y0} ${x0 + (x1 - x0) * .45} ${y1} ${x1} ${y1}`);
    if (still.matches || !path.animate) return; const l = path.getTotalLength(); path.style.strokeDasharray = `${l * .32} ${l * 1.4}`; path.animate([{ strokeDashoffset: l * .32, opacity: 1 }, { strokeDashoffset: -l * .75, opacity: 1, offset: .85 }, { strokeDashoffset: -l, opacity: 0 }], { duration: 760, easing: 'cubic-bezier(.45, 0, .3, 1)' });
}
function run(k, byHand) {
    const [clip, from, hold] = ACT[k]; mark(k); send(k); setTimeout(() => screen.show(clip, { from, again: true, force: byHand }), still.matches ? 0 : 420);
    clearTimeout(timer); if (!still.matches && !taken) timer = setTimeout(next, hold);
}
function next() {
    if (!on || taken || document.hidden) return; const k = ORDER[i++ % ORDER.length], b = hits.find(h => h.dataset.b === k), r = box.getBoundingClientRect(), a = b.getBoundingClientRect();
    cur.style.opacity = 1; cur.style.transform = `translate3d(${(a.left - r.left + a.width * .72).toFixed(1)}px,${(a.top - r.top + a.height * .62).toFixed(1)}px,0)`; clearTimeout(timer); timer = setTimeout(() => { b.classList.add('is-hit'); setTimeout(() => b.classList.remove('is-hit'), 420); run(k); }, 950);
}
[...hits, ...chips].forEach(b => b.addEventListener('click', () => { taken = true; clearTimeout(timer); cur.style.opacity = 0; run(b.dataset.b, true); }));
addEventListener('site-language-change', place); place();
new IntersectionObserver(([e]) => { on = e.isIntersecting; screen.live(on); if (!on) return clearTimeout(timer); if (!screen.name) screen.show('idle', {}); if (!taken && !still.matches) { clearTimeout(timer); timer = setTimeout(next, 700); } }, { threshold: .35 }).observe(root.querySelector('.bk-grid'));
document.addEventListener('visibilitychange', () => { if (!document.hidden && on && !taken && !still.matches) { clearTimeout(timer); timer = setTimeout(next, 700); } });
