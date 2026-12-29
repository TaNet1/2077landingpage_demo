import { createAct, captions, show, seg, band, lerp, clamp, reduceMotion, compact } from './act-core.js?v=3';
/* A visitor walks from ten metres away. The view keeps both people in frame, so the scale grows as they meet. */
const far = document.getElementById('far'), q = s => far.querySelector(s), cv = q('canvas'), c = cv.getContext('2d'), dv = q('.dv'), man = q('.far-p'), num = q('.far-n b'), legs = [...far.querySelectorAll('[data-leg]')], ui = [...far.querySelectorAll('.far-ui')];
const caption = captions(far, [[0, .24], [.25, .48], [.49, .74], [.75, 1]]); let W = 0, H = 0, D = 1, last = '';
createAct(far, { resize(w, h) { W = w; H = h; D = Math.min(1.5, devicePixelRatio || 1); cv.width = W * D; cv.height = H * D; }, frame(p, dt, t) {
    caption(p); const small = compact.matches, k = seg(p, .02, .94, x => x), d = lerp(10, .55, Math.pow(k, .82)), floor = H * (small ? .92 : .86);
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
const m = document.querySelector('.mode'), mb = [...m.querySelectorAll('.seg button')], mt = [...m.querySelectorAll('.mode-t p')];
const pick = i => { m.dataset.m = i; mb.forEach((b, n) => b.setAttribute('aria-pressed', String(n === i))); mt.forEach((e, n) => e.classList.toggle('is-on', n === i)); }; mb.forEach((b, i) => b.addEventListener('click', () => pick(i))); pick(0);
