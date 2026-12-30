import { createAct, captions, show, seg, band, lerp, clamp, keys, soon, reduceMotion, compact } from './act-core.js?v=5';
import { stage3d, pin } from './stage3d.js?v=6';
import { reel, pageOf, posterURL } from './real.js?v=4';
/* Stand in front of her, ask three things and watch the screen answer, then turn the machine by hand. */
const turn = document.getElementById('turn'), $$ = e => [...turn.querySelectorAll(e)], pins = Object.fromEntries($$('.pin').map(e => [e.dataset.k, e])), qs = $$('.turn-q'), drag = turn.querySelector('.s3-drag'), hint = turn.querySelector('.s3-hint'), colour = $$('[data-c]');
const say = captions(turn, [[0, .15], [.16, .31], [.32, .47], [.48, .63], [.64, .79], [.8, 1]]), REC = () => ['route', document.documentElement.dataset.lang === 'zh-CN' ? 'phone' : 'toilet', 'parking'], AT = [.32, .48, .64]; let S = null, black = 0, want = 0, TW = 0, TH = 0;
colour.forEach(b => b.addEventListener('click', () => { want = b.dataset.c === 'b' ? 1 : 0; colour.forEach(x => x.setAttribute('aria-pressed', String(x === b))); }));
createAct(turn, { resize(w, h) { TW = w; TH = h; S && S.size(w, h); }, frame(p, dt) {
    say(p); if (!S) return; const small = compact.matches, free = p > .81, { root, mat } = S.device; drag.classList.toggle('is-on', free); show(hint, seg(p, .84, .88));
    const near = band(p, .14, .2, .28, .33), work = band(p, .3, .37, .77, .83), tan = 2 * Math.tan(12 * Math.PI / 180), asp = TW / TH;
    root.rotation.y = keys(p, [[0, -.5], [.14, -.32], [.2, -.2], [.29, .2], [.37, -.2], [.62, -.1], [.76, .1], [.88, -.52], [1, -.52]]) + S.spin(dt, !free);
    const q = p < .32 || p >= .8 ? -1 : p < .47 ? 0 : p < .63 ? 1 : 2, rec = q < 0 ? 'idle' : REC()[q]; S.play('real-' + rec, { from: q < 0 ? 0 : pageOf(rec).on + .3 });
    const d = Math.max(1.996 / ((small ? .455 : .76) * tan), 1.06 / ((small ? .74 : .4) * tan * asp)), k = d * (1 - near * (small ? .2 : .3) - work * (small ? .16 : .3)), y = lerp(lerp(.99, small ? 1.5 : 1.72, near), small ? 1.12 : 1.18, work);
    S.look(0, y + k * .08, k, 0, y, 0); S.shift(small ? 0 : -.17, small ? -.19 : 0);
    black += (want - black) * (1 - Math.exp(-dt * 6)); mat.shell.color.setRGB(lerp(.896, .012, black), lerp(.905, .012, black), lerp(.93, .016, black)); mat.trim.color.setRGB(lerp(.69, .03, black), lerp(.71, .03, black), lerp(.76, .036, black));
    S.render();
    pin(pins.light, S, 'light', band(p, .18, .21, .28, .31), [.545, 1.96, .1]); pin(pins.camera, S, [-.07, 1.917, .13], band(p, .195, .225, .28, .31), [-.53, 1.9, .1]); pin(pins.mic, S, [-.545, 1.195, .13], band(p, .21, .24, .28, .31));
    const e = S.at([-.545, .8, .13]); qs.forEach((el, i) => { const o = band(p, AT[i] + .025, AT[i] + .045, AT[i] + .125, AT[i] + .145); show(el, o, `translate3d(${small ? 20 : (e.x - 22).toFixed(1)}px,${(small ? TH * .3 : e.y).toFixed(1)}px,0) translate(${small ? 0 : -100}%,${((1 - o) * 30).toFixed(1)}px)`); });
} });
soon(turn, async () => { try { S = await stage3d(turn.querySelector('canvas'), 'pro', { poster: posterURL('idle') }); S.size(TW, TH); S.drag(drag); S.play('real-idle'); new IntersectionObserver(([e]) => S.live(e.isIntersecting && !reduceMotion.matches)).observe(turn); } catch { turn.classList.add('no-3d'); } });

const m = document.querySelector('.mode'), mb = [...m.querySelectorAll('.seg button')], mt = [...m.querySelectorAll('.mode-t p:not(.mode-n)')], modes = reel(m.querySelector('.dv-s'));
const pick = (i, click) => { m.dataset.m = i; mb.forEach((b, n) => b.setAttribute('aria-pressed', String(n === i))); mt.forEach((e, n) => e.classList.toggle('is-on', n === i)); if (click || modes.name) modes.show(['idle', 'marketing', 'display'][i], { again: true, force: !!click }); }; mb.forEach((b, i) => b.addEventListener('click', () => pick(i, true))); pick(0);
new IntersectionObserver(([e]) => { modes.live(e.isIntersecting); if (e.isIntersecting && !modes.name) modes.show('idle'); }).observe(m);
