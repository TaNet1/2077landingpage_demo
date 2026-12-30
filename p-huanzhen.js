import { actor } from './clip.js?v=5';
import { createAct, captions, show, seg, band, clamp, easeOut } from './act-core.js?v=5';
const ed = document.getElementById('editor'), $$ = s => [...ed.querySelectorAll(s)];
const lane = ed.querySelector('.ed-lane'), head = ed.querySelector('.ed-head'), clips = $$('.ed-clip'), b1 = ed.querySelector('.b1'), b2 = ed.querySelector('.b2');
const caption = captions(ed, [[0, .25], [.26, .47], [.48, .69], [.7, 1]]); let w = 1;
clips.forEach(c => { c.style.left = c.dataset.a * 100 + '%'; c.style.width = (c.dataset.b - c.dataset.a) * 100 + '%'; });
const eye = actor(ed.querySelector('.ed-view canvas'));
createAct(ed, { resize() { w = lane.offsetWidth; }, frame(p) {
    caption(p); if (p < .46) eye.play('kiko-listen'); else if (p > .7) eye.play('kiko-phone'); else eye.rest(); const x = clamp((p - .03) / .92); head.style.transform = `translateX(${(x * w).toFixed(1)}px)`;
    clips.forEach(c => { const a = +c.dataset.a, b = +c.dataset.b, k = clamp((x - a) / (b - a)); c.style.clipPath = `inset(0 ${(100 - k * 100).toFixed(2)}% 0 0 round 9px)`; c.classList.toggle('is-hot', x > a && x < b); });
    show(b1, band(x, .04, .09, .5, .56), ''); show(b2, seg(x, .6, .66, easeOut), '');
} });
actor(document.querySelector('.hz-face'));
const her = actor(document.querySelector('.ask-out canvas')), TALK = ['kiko-route', 'kiko-phone', 'kiko-parking', 'kiko-yue', 'kiko-right', 'kiko-hello', 'kiko-right', 'kiko-listen']; let first = true; // the first four clips say exactly the line on show
const out = document.querySelector('.ask-out p'), tag = document.querySelector('.ask-out small'), asks = [...document.querySelectorAll('.ask-list button')], tr = s => window.__i18nTr ? window.__i18nTr(s) : s; let now = 0;
const pick = i => { now = i; if (!first) her.play(TALK[i], { asked: true, restart: true }); first = false; asks.forEach((b, n) => b.setAttribute('aria-pressed', String(n === i))); out.textContent = tr(asks[i].dataset.a); window.__typeset?.(out); tag.textContent = tr(asks[i].dataset.t); out.animate?.([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.16,1,.3,1)' }); };
asks.forEach((b, i) => b.addEventListener('click', () => pick(i))); addEventListener('site-language-change', () => { first = true; pick(now); }); pick(0);

/* Three languages, each with its own lip sync. They take turns until someone picks one. */
const vo = document.querySelector('.vo'), voice = actor(vo.querySelector('canvas')), sub = vo.querySelector('.vo-s'), vb = [...vo.querySelectorAll('button[data-l]')], calm = matchMedia('(prefers-reduced-motion: reduce)');
const LINE = { zh: '您好，我可以帮您找店铺、查路线、看活动，请直接跟我说。', yue: '你好，我可以幫你搵舖頭、查路線、睇活動，直接同我講就得喇。', en: 'Hi! I can help you find stores, get directions, and check out events. Just ask me.' }, NEXT = { zh: 'yue', yue: 'en', en: 'zh' };
let said = '', mine = false, seen = false, turn = 0;
const show3 = l => { said = l; vo.dataset.l = l; vb.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.l === l))); sub.textContent = LINE[l]; sub.lang = { zh: 'zh-CN' }[l] || l; window.__typeset?.(sub); };
const speak = (l, click) => { clearTimeout(turn); show3(l); voice.play('kiko-' + l, { asked: click, restart: true, onend: () => { if (!mine && seen) turn = setTimeout(() => { if (!mine && seen) speak(NEXT[said]); }, 1500); } }); };
const home = () => ({ 'zh-HK': 'yue', en: 'en' })[document.documentElement.dataset.lang] || 'zh';
vb.forEach(b => b.addEventListener('click', () => { mine = true; speak(b.dataset.l, true); })); show3(home()); addEventListener('site-language-change', () => { if (!mine) seen && !calm.matches ? speak(home()) : show3(home()); });
new IntersectionObserver(([e]) => { if (e.intersectionRatio > .4 && !seen) { seen = true; if (!mine && !calm.matches) speak(said); } else if (!e.isIntersecting && seen) { seen = false; clearTimeout(turn); voice.rest(); } }, { threshold: [0, .42] }).observe(vo);
