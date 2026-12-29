import { createAct, captions, show, seg, band, lerp, clamp, keys, soon, reduceMotion, compact } from './act-core.js?v=4';
import { actor } from './clip.js?v=1';
import { stage3d, pin } from './stage3d.js?v=1';
/* A visitor walks from ten metres away. The view keeps both people in frame, so the scale grows as they meet. */
const far = document.getElementById('far'), q = s => far.querySelector(s), cv = q('canvas'), c = cv.getContext('2d'), dv = q('.dv'), man = q('.far-p'), num = q('.far-n b'), legs = [...far.querySelectorAll('[data-leg]')], ui = [...far.querySelectorAll('.far-ui')];
const caption = captions(far, [[0, .24], [.25, .48], [.49, .74], [.75, 1]]); const her = actor(q('.ck')); let W = 0, H = 0, D = 1, last = '';
createAct(far, { resize(w, h) { W = w; H = h; D = Math.min(1.5, devicePixelRatio || 1); cv.width = W * D; cv.height = H * D; }, frame(p, dt, t) {
    caption(p); if (p > .27 && p < .47) her.play('kiko-hello'); else if (p > .5 && p < .76) her.play('kiko-route'); else her.rest(); const small = compact.matches, k = seg(p, .02, .94, x => x), d = lerp(10, .55, Math.pow(k, .82)), floor = H * (small ? .92 : .86);
    const ppm = Math.min(W * (small ? .84 : .8) / (d + 1.5), H * (small ? .5 : .66) / 1.996), X = W * (small ? .92 : .9) - ppm * .56, px = X - d * ppm - ppm * .35, dh = 1.996 * ppm, mh = 1.7 * ppm;
    dv.style.height = dh.toFixed(1) + 'px'; dv.style.transform = `translate3d(${(X - dh * .28045).toFixed(1)}px,${(floor - dh).toFixed(1)}px,0)`;
    man.style.height = mh.toFixed(1) + 'px'; man.style.transform = `translate3d(${(px - mh * .2).toFixed(1)}px,${(floor - mh * .985).toFixed(1)}px,0)`;
    const step = Math.sin(d * 4.2) * 24 * (k < .995 ? 1 : 0); legs.forEach((l, i) => l.setAttribute('transform', `rotate(${(i ? -step : step).toFixed(1)} ${l.dataset.leg})`));
    const s = d.toFixed(1); if (s !== last) { last = s; num.textContent = s; }
    c.setTransform(D, 0, 0, D, 0, 0); c.clearRect(0, 0, W, H);
    const cx = X - ppm * .42, cy = floor - dh * .95, see = seg(p, .02, .1), hear = seg(p, .27, .36);
    let g = c.createLinearGradient(cx, 0, cx - ppm * 10, 0); g.addColorStop(0, `rgba(190,90,255,${.42 * see})`); g.addColorStop(1, 'rgba(190,90,255,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx - ppm * 10.4, floor - ppm * 2.5); c.lineTo(cx - ppm * 10.4, floor); c.closePath(); c.fill();
    if (hear > .01) for (let i = 0; i < 6; i++) { const r = ((i / 6 + (reduceMotion.matches ? 0 : t * .16)) % 1) * 5 * ppm; c.strokeStyle = `rgba(255,140,250,${.7 * hear * (1 - r / (5 * ppm))})`; c.lineWidth = 2; c.beginPath(); c.arc(cx, floor - dh * .72, r, Math.PI * .86, Math.PI * 1.14); c.stroke(); }
    c.strokeStyle = 'rgba(200,170,255,.5)'; c.fillStyle = '#bdb4d6'; c.lineWidth = 1.5; c.font = '600 14px Sora, sans-serif'; c.textAlign = 'center'; c.beginPath(); c.moveTo(0, floor + 1); c.lineTo(W, floor + 1); c.stroke();
    for (let m = 0; m <= 10; m++) { const x = cx - m * ppm; if (x < 0) break; c.beginPath(); c.moveTo(x, floor + 1); c.lineTo(x, floor + (m % 5 ? 9 : 16)); c.stroke(); if (ppm > 90 || m % 5 === 0) c.fillText(m + ' m', x, floor + 35); }
    [[0, .001, .24, .29], [.27, .32, .47, .52], [.5, .55, .74, .79], [.78, .83, 2, 3]].forEach((b, i) => show(ui[i], i ? band(p, ...b) : 1 - seg(p, .24, .29)));
} });
/* The machine itself: walk round it, open it, look behind it, then turn it by hand. */
const turn = document.getElementById('turn'), $$ = e => [...turn.querySelectorAll(e)], pins = Object.fromEntries($$('.pin').map(e => [e.dataset.k, e])), drag = turn.querySelector('.s3-drag'), hint = turn.querySelector('.s3-hint'), colour = $$('[data-c]');
const say = captions(turn, [[0, .13], [.14, .33], [.34, .58], [.59, .77], [.78, 1]]); let S = null, black = 0, want = 0, TW = 0, TH = 0;
colour.forEach(b => b.addEventListener('click', () => { want = b.dataset.c === 'b' ? 1 : 0; colour.forEach(x => x.setAttribute('aria-pressed', String(x === b))); }));
createAct(turn, { resize(w, h) { TW = w; TH = h; S && S.size(w, h); }, frame(p, dt) {
    say(p); if (!S) return; const small = compact.matches, free = p > .79, { root, parts: a, mat } = S.device; drag.classList.toggle('is-on', free); show(hint, seg(p, .82, .86));
    const open = band(p, .35, .45, .54, .61), near = band(p, .13, .2, .29, .35), tan = 2 * Math.tan(12 * Math.PI / 180), asp = TW / TH;
    root.rotation.y = keys(p, [[0, -.62], [.13, -.4], [.2, -.22], [.31, .24], [.42, -.78], [.54, -.9], [.66, -Math.PI + .5], [.76, -Math.PI - .32], [.88, -Math.PI * 2 + .46], [1, -Math.PI * 2 + .46]]) + S.spin(dt, !free);
    a.glass.position.z = .92 * open; a.display.position.z = .66 * open; for (const k of ['front', 'sensor', 'ears', 'light']) a[k].position.z = .3 * open; a.back.position.z = -.26 * open; a.base.position.y = -.1 * open;
    const d = Math.max(1.996 / ((small ? .455 : .74) * tan), (1.04 + open * .7) / ((small ? .74 : .4) * tan * asp)), k = lerp(d, d * (small ? .8 : .7), near), y = lerp(.99, small ? 1.5 : 1.72, near);
    S.look(0, y + k * .1, k, 0, y, 0); S.shift(small ? 0 : -.17, small ? -.19 : 0);
    black += (want - black) * (1 - Math.exp(-dt * 6)); mat.shell.color.setRGB(lerp(.896, .012, black), lerp(.905, .012, black), lerp(.93, .016, black)); mat.trim.color.setRGB(lerp(.69, .03, black), lerp(.71, .03, black), lerp(.76, .036, black));
    S.render(); const L = small ? 0 : 1;
    pin(pins.light, S, 'light', band(p, .17, .2, .3, .33), [.545, 1.96, .1]); pin(pins.camera, S, [-.07, 1.917, .13], band(p, .19, .22, .3, .33), [-.53, 1.9, .1]); pin(pins.mic, S, [-.545, 1.195, .13], band(p, .21, .24, .3, .33));
    const o = band(p, .43, .46, .53, .56); pin(pins.p0, S, [-.4, 1.25, .1 + .66 * open], o); pin(pins.p1, S, [.5, 1.7, .11 + .3 * open], o); pin(pins.p2, S, [.48, 1.1, -.05 - .26 * open], o); pin(pins.p3, S, [.5, .12 - .1 * open, -.1], o);
    const b = band(p, .66, .69, .75, .775); pin(pins.back, S, [.33, 1.8, -.117], b); pin(pins.ports, S, 'ports', b); pin(pins.caster, S, [.43, .05, -.24], b * L);
} });
soon(turn, async () => { try { S = await stage3d(turn.querySelector('canvas'), 'pro', { poster: 'assets/clips/real-idle.webp' }); S.size(TW, TH); S.drag(drag); S.play('real-route'); new IntersectionObserver(([e]) => S.live(e.isIntersecting && !reduceMotion.matches)).observe(turn); } catch { turn.classList.add('no-3d'); } });

const m = document.querySelector('.mode'), mb = [...m.querySelectorAll('.seg button')], mt = [...m.querySelectorAll('.mode-t p:not(.mode-n)')], mv = [...m.querySelectorAll('video')]; let mode = 0, seenM = false;
const playM = () => mv.forEach((v, n) => { if (n !== mode || !seenM) return v.pause(); if (!v.src) v.src = `assets/clips/${v.dataset.v}.mp4?v=1`; if (!reduceMotion.matches) v.play().catch(() => {}); });
const pick = i => { mode = i; m.dataset.m = i; mb.forEach((b, n) => b.setAttribute('aria-pressed', String(n === i))); mt.forEach((e, n) => e.classList.toggle('is-on', n === i)); mv.forEach((v, n) => { v.classList.toggle('is-on', n === i); if (n === i) v.currentTime = 0; }); playM(); }; mb.forEach((b, i) => b.addEventListener('click', () => pick(i))); pick(0);
new IntersectionObserver(([e]) => { seenM = e.isIntersecting; playM(); }).observe(m);
