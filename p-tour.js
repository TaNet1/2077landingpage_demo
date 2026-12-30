import { actor } from './clip.js?v=5';
import { createAct, show, seg, band, lerp, clamp, ease, easeOut, compact } from './act-core.js?v=5';
/* The camera follows one visitor along the path painted over the park. */
const el = document.getElementById('walk'), m = el.querySelector('.walk-m'), path = el.querySelector('.wp'), me = el.querySelector('.me'), pins = [...el.querySelectorAll('.pin')], notes = [...el.querySelectorAll('.walk-s')], head = el.querySelector('h1'), L = path.getTotalLength(), AT = [.03, .27, .52, .72, 1], EYE = [[330, 760], [430, 560], [830, 440], [1330, 500], [1440, 210]], N = notes.length; let W = 0, H = 0; path.style.strokeDasharray = L;
createAct(el, { resize(w, h) { W = w; H = h; m.style.width = '1672px'; m.style.height = '941px'; }, frame(p) { const cover = Math.max(W / 1672, H / 941), intro = seg(p, .02, .12), raw = clamp((p - .1) / .88) * N, i = Math.min(N - 1, Math.floor(raw)), f = raw - i, k = i ? ease(clamp(f / .45)) : 1, a = Math.max(0, i - 1), x = lerp(EYE[a][0], EYE[i][0], k), y = lerp(EYE[a][1], EYE[i][1], k), small = compact.matches;
    const z = cover * lerp(1.03, small ? 1.35 : 1.62, intro), tx = clamp(W * (small ? .5 : .66) - x * z, W - 1672 * z, 0), ty = clamp(H * (small ? .4 : .5) - y * z, H - 941 * z, 0), bx = (W - 1672 * z) / 2, by = (H - 941 * z) / 2; m.style.transform = `translate3d(${lerp(bx, tx, intro).toFixed(1)}px,${lerp(by, ty, intro).toFixed(1)}px,0) scale(${z.toFixed(4)})`;
    const d = lerp(AT[a], AT[i], k) * intro; path.style.strokeDashoffset = L * (1 - d); const q = path.getPointAtLength(L * d); me.setAttribute('transform', `translate(${q.x} ${q.y})`); show(head, 1 - seg(p, .05, .1)); pins.forEach((e, n) => { e.style.opacity = n < i || (n === i && k > .8) ? 1 : .35; });
    notes.forEach((e, n) => { const o = n === i ? (i ? seg(f, .12, .26, easeOut) : seg(p, .1, .13)) * (n < N - 1 ? 1 - seg(f, .95, 1) : 1) : 0; show(e, o, `translate3d(0,${((1 - o) * 24).toFixed(1)}px,0)`); }); } });

/* The same guide, three languages. The stops appear when it names them; until someone picks a question it goes round the languages. */
const gd = document.querySelector('.guide'), panda = actor(gd.querySelector('canvas')), asks = [...gd.querySelectorAll('.gd-q button')], reply = gd.querySelector('.gd-a'), stops = [...gd.querySelectorAll('figure')], lines = [...gd.querySelectorAll('.gd-w')], sent = gd.querySelector('.gd-ok'), calm = matchMedia('(prefers-reduced-motion: reduce)');
const ANSWER = { zh: '先过石桥，再去茶室和亭子，正好一圈。路线发到您手机上了。', hk: '行過石橋，再去茶室同涼亭，啱啱好一個圈。路線已經傳咗去你手機。', en: 'Over the bridge, past the tea house, up to the pavilion. That’s a full loop, and the route is on your phone.' };
const CUE = { zh: [.6, 1.9, 2.6, 5], hk: [.7, 2, 2.75, 5.7], en: [.75, 2.1, 3.8, 7.3] }; // seconds: bridge, tea house, pavilion, sent
let lang = '', own = false, seen = false, raf = 0, timer = 0;
const mark = t => { const c = CUE[lang]; stops.forEach((e, i) => e.classList.toggle('is-on', t >= c[i])); lines.forEach((e, i) => e.classList.toggle('is-on', t >= c[i + 1] - .35)); sent.classList.toggle('is-on', t >= c[3]); };
const follow = () => { raf = 0; const n = 'panda-tour-' + lang; if (panda.playing === n) mark(panda.time); if (panda.clip === n) raf = requestAnimationFrame(follow); };
const answer = (l, click) => {
    lang = l; clearTimeout(timer); asks.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.l === l))); reply.lang = { zh: 'zh-CN', hk: 'zh-HK', en: 'en' }[l]; reply.textContent = ANSWER[l]; window.__typeset?.(reply);
    if (calm.matches && !click) return mark(99); mark(0); panda.play('panda-tour-' + l, { asked: click, restart: true, onend: () => { if (lang === l) mark(99); if (!own && seen) timer = setTimeout(() => { if (!own && seen) answer({ zh: 'hk', hk: 'en', en: 'zh' }[l]); }, 2600); } }); if (!raf) raf = requestAnimationFrame(follow);
};
asks.forEach(b => b.addEventListener('click', () => { own = true; answer(b.dataset.l, true); }));
const home = () => ({ 'zh-HK': 'hk', en: 'en' })[document.documentElement.dataset.lang] || 'zh'; addEventListener('site-language-change', () => { if (lang && !own) answer(home()); });
new IntersectionObserver(([e]) => { if (e.intersectionRatio > .4 && !seen) { seen = true; if (!own || !lang) answer(lang || home()); } else if (!e.isIntersecting && seen) { seen = false; clearTimeout(timer); panda.rest(); } }, { threshold: [0, .42] }).observe(gd);
