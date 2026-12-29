import { actor } from './clip.js?v=1';
import { createAct, captions, show, seg, band, clamp, easeOut } from './act-core.js?v=4';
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
const face = actor(document.querySelector('.hz-face')), snd = document.querySelector('.hz-hero .snd'), quiet = v => { face.sound(v); snd.setAttribute('aria-pressed', String(v)); }; let loud = false;
snd.addEventListener('click', () => quiet(loud = !loud)); new IntersectionObserver(([e]) => { if (!e.isIntersecting && loud) quiet(loud = false); }).observe(face.canvas);
const her = actor(document.querySelector('.ask-out canvas')), TALK = ['kiko-right', 'kiko-parking', 'kiko-phone', 'kiko-route', 'kiko-hello', 'kiko-yue', 'kiko-listen', 'kiko-zh']; let first = true;
const out = document.querySelector('.ask-out p'), tag = document.querySelector('.ask-out small'), asks = [...document.querySelectorAll('.ask-list button')], tr = s => window.__i18nTr ? window.__i18nTr(s) : s; let now = 0;
const pick = i => { now = i; if (!first) her.play(TALK[i], { restart: true }); first = false; asks.forEach((b, n) => b.setAttribute('aria-pressed', String(n === i))); out.textContent = tr(asks[i].dataset.a); tag.textContent = tr(asks[i].dataset.t); out.animate?.([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.16,1,.3,1)' }); };
asks.forEach((b, i) => b.addEventListener('click', () => pick(i))); addEventListener('site-language-change', () => { first = true; pick(now); }); pick(0);

/* Three languages, each with its own lip sync. Sound only after a click. */
const vo = document.querySelector('.vo'), voice = actor(vo.querySelector('canvas')), sub = vo.querySelector('.vo-s'), vb = [...vo.querySelectorAll('[data-l]')].filter(b => b.tagName === 'BUTTON');
const LINE = { zh: '您好，我可以帮您找店铺、查路线、看活动，请直接跟我说。', yue: '你好，我可以幫你搵舖頭、查路線、睇活動，直接同我講就得喇。', en: 'Hi! I can help you find stores, get directions, and check out events. Just ask me.' };
const speak = (l, sound) => { vo.dataset.l = l; vb.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.l === l))); sub.textContent = LINE[l]; sub.lang = { zh: 'zh-CN' }[l] || l; if (sound) voice.play('kiko-' + l, { sound: true, restart: true }); };
vb.forEach(b => b.addEventListener('click', () => speak(b.dataset.l, true))); speak({ 'zh-HK': 'yue', en: 'en' }[document.documentElement.dataset.lang] || 'zh', false);
new IntersectionObserver(([e]) => { if (!e.isIntersecting) voice.rest(); }).observe(vo);
