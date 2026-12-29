import { createAct, captions, show, seg, band, clamp, easeOut } from './act-core.js?v=3';
const ed = document.getElementById('editor'), $$ = s => [...ed.querySelectorAll(s)];
const lane = ed.querySelector('.ed-lane'), head = ed.querySelector('.ed-head'), clips = $$('.ed-clip'), b1 = ed.querySelector('.b1'), b2 = ed.querySelector('.b2');
const caption = captions(ed, [[0, .25], [.26, .47], [.48, .69], [.7, 1]]); let w = 1;
clips.forEach(c => { c.style.left = c.dataset.a * 100 + '%'; c.style.width = (c.dataset.b - c.dataset.a) * 100 + '%'; });
createAct(ed, { resize() { w = lane.offsetWidth; }, frame(p) {
    caption(p); const x = clamp((p - .03) / .92); head.style.transform = `translateX(${(x * w).toFixed(1)}px)`;
    clips.forEach(c => { const a = +c.dataset.a, b = +c.dataset.b, k = clamp((x - a) / (b - a)); c.style.clipPath = `inset(0 ${(100 - k * 100).toFixed(2)}% 0 0 round 9px)`; c.classList.toggle('is-hot', x > a && x < b); });
    show(b1, band(x, .04, .09, .5, .56), ''); show(b2, seg(x, .6, .66, easeOut), '');
} });
const out = document.querySelector('.ask-out p'), tag = document.querySelector('.ask-out small'), asks = [...document.querySelectorAll('.ask-list button')], tr = s => window.__i18nTr ? window.__i18nTr(s) : s; let now = 0;
const pick = i => { now = i; asks.forEach((b, n) => b.setAttribute('aria-pressed', String(n === i))); out.textContent = tr(asks[i].dataset.a); tag.textContent = tr(asks[i].dataset.t); out.animate?.([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.16,1,.3,1)' }); };
asks.forEach((b, i) => b.addEventListener('click', () => pick(i))); addEventListener('site-language-change', () => pick(now)); pick(0);
