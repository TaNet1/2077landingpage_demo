import { createAct, captions, show, seg, band, lerp, keys, soon, reduceMotion, compact } from './act-core.js?v=5';
import { stage3d, pin } from './stage3d.js?v=6';
import { posterURL } from './real.js?v=4';
const REC = () => document.documentElement.dataset.lang === 'zh-CN' ? 'phone' : 'toilet'; // the shop's phone number is only recorded in Mandarin
/* An isometric building. Drag the slider to add Nanos; publish once and the news reaches every one of them. */
const root = document.querySelector('.nb'), cv = root.querySelector('canvas'), c = cv.getContext('2d'), input = root.querySelector('input'), out = root.querySelector('output'), msg = root.querySelector('.nb-c p'), tr = s => window.__i18nTr ? window.__i18nTr(s) : s;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, FL = 6, SP = [[.2, .24], [.78, .22], [.24, .78], [.76, .76]], ORDER = [0, 23, 5, 14, 9, 18, 2, 21, 7, 12, 16, 3, 20, 10, 1, 15, 22, 6, 13, 19, 8, 17, 4, 11];
let W, H, D, n = 1, wave = -9, grow = new Array(24).fill(0), vis = true, raf = 0, last = 0, spin = 0, tx = 0;
const size = () => { D = Math.min(1.75, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * D; cv.height = H * D; };
const frame = t => { raf = 0; const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; const s = t / 1000, small = W < 820; spin += (tx - spin) * .06;
    c.setTransform(D, 0, 0, D, 0, 0); c.clearRect(0, 0, W, H); const S = small ? Math.min(W * .37, H * .21) : Math.min(W * .235, H * .37), cx = small ? W * .5 : W * .7, gap = S * (small ? .3 : .27), base = small ? H * .64 : H * .75, a = .78 + spin * .22, ca = Math.cos(a), sa = Math.sin(a);
    const P = (x, y, z) => { const u = x - .5, v = y - .5; return [cx + (u * ca - v * sa) * S * 1.36, base + (u * sa + v * ca) * S * .6 - z]; }, poly = (pts, f, st) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); if (f) { c.fillStyle = f; c.fill(); } if (st) { c.strokeStyle = st; c.stroke(); } };
    for (let f = 0; f < FL; f++) { const z = f * gap, lit = SP.some((_, k) => ORDER.indexOf(f * 4 + k) < n), wv = Math.max(0, 1 - Math.abs((s - wave) * 4 - (FL - f)) * .7);
        c.lineWidth = 1.4; poly([P(0, 0, z), P(1, 0, z), P(1, 1, z), P(0, 1, z)], `rgba(${lit ? '232,218,255' : '242,238,251'},.82)`, wv > 0 ? `rgba(236,0,250,${.3 + wv})` : `rgba(122,60,230,${lit ? .6 : .26})`);
        c.strokeStyle = 'rgba(122,60,230,.13)'; c.lineWidth = 1; for (const g of [.36, .64]) { c.beginPath(); c.moveTo(...P(g, 0, z)); c.lineTo(...P(g, 1, z)); c.moveTo(...P(0, g, z)); c.lineTo(...P(1, g, z)); c.stroke(); }
        poly([P(.4, .4, z), P(.6, .4, z), P(.6, .6, z), P(.4, .6, z)], 'rgba(122,60,230,.1)');
        SP.forEach(([x, y], k) => { const id = f * 4 + k, want = ORDER.indexOf(id) < n ? 1 : 0; grow[id] += (want - grow[id]) * (still ? 1 : Math.min(1, dt * 7)); const g = grow[id]; if (g < .02) { const p = P(x, y, z); c.fillStyle = 'rgba(122,60,230,.35)'; c.beginPath(); c.ellipse(p[0], p[1], 3.5, 2, 0, 0, 7); c.fill(); return; }
            const p = P(x, y, z), h = gap * .74 * g, w = h * .27, hot = wv > 0 ? wv : 0; const r = c.createRadialGradient(p[0], p[1], 0, p[0], p[1], S * .17); r.addColorStop(0, `rgba(216,80,255,${(.38 + hot * .5) * g})`); r.addColorStop(1, 'rgba(216,80,255,0)'); c.fillStyle = r; c.beginPath(); c.ellipse(p[0], p[1], S * .19, S * .1, 0, 0, 7); c.fill();
            c.fillStyle = '#c9c2da'; c.fillRect(p[0] - w * .5, p[1] - h * .13, w, h * .13); c.fillStyle = '#15101f'; c.fillRect(p[0] - w * .3, p[1] - h * .5, w * .6, h * .38); c.fillRect(p[0] - w * .5, p[1] - h, w, h * .54); c.fillStyle = hot > .25 ? '#ffd7ff' : '#9fc0ea'; c.fillRect(p[0] - w * .4, p[1] - h * .97, w * .8, h * .36); }); }
    if (vis && !document.hidden) raf = requestAnimationFrame(frame); };
const go = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }, set = () => { n = +input.value; out.textContent = n; };
input.addEventListener('input', set); root.querySelector('button').addEventListener('click', () => { wave = performance.now() / 1000; msg.textContent = tr('已同步到全部终端') + ' · ' + n; });
root.addEventListener('pointermove', e => { tx = (e.clientX / innerWidth - .5) * 2; }); new ResizeObserver(() => { size(); go(); }).observe(cv); new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis) go(); }).observe(cv); document.addEventListener('visibilitychange', go); size(); set(); go();
if (!still) { let k = 1; const t = setInterval(() => { if (k >= 9 || input.dataset.used) return clearInterval(t); input.value = ++k; set(); }, 260); ['pointerdown', 'keydown'].forEach(e => input.addEventListener(e, () => { input.dataset.used = 1; })); }

/* How much floor it takes: the camera climbs until it looks straight down at the paving, then comes back to eye level. */
const foot = document.getElementById('foot'), pins = Object.fromEntries([...foot.querySelectorAll('.pin')].map(e => [e.dataset.k, e])), dims = Object.fromEntries([...foot.querySelectorAll('.dim')].map(e => [e.dataset.d, e])), drag = foot.querySelector('.s3-drag'), hint = foot.querySelector('.s3-hint');
const say = captions(foot, [[0, .22], [.23, .6], [.61, 1]]); let S = null, tiles = null, NW = 0, NH = 0;
const dim = (el, at, o) => { const q = S.at(at); show(el, o, `translate3d(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px,0) translate(-50%,-50%)`); };
createAct(foot, { resize(w, h) { NW = w; NH = h; S && S.size(w, h); }, frame(p, dt) {
    say(p); if (!S) return; const sm = compact.matches, top = band(p, .2, .36, .5, .66), free = p > .7, asp = NW / NH; drag.classList.toggle('is-on', free); show(hint, seg(p, .74, .78));
    S.device.root.rotation.y = keys(p, [[0, -.55], [.2, -.3], [.34, 0], [.52, 0], [.72, .42], [1, .3]]) + S.spin(dt, !free);
    const fov = lerp(24, 7, top), tan = 2 * Math.tan(fov * Math.PI / 360), fit = lerp(1.72 / (sm ? .5 : .76), .95 / (sm ? .42 : .74), top), wide = lerp(.6 / (sm ? .6 : .3), 1.05 / (sm ? .84 : .33), top) / asp, d = Math.max(fit, wide) / tan, pitch = lerp(.1, Math.PI / 2 - .002, top), y = lerp(.86, .1, top);
    S.camera.fov = fov; S.camera.updateProjectionMatrix(); S.look(0, y + Math.sin(pitch) * d, Math.cos(pitch) * d, 0, y, 0); S.shift(sm ? 0 : -.17, sm ? -.17 : 0); tiles.material.opacity = lerp(.16, .55, top); tiles.userData.hot.material.opacity = .34 * top;
    S.render(); const o = band(p, .34, .38, .5, .55), e = band(p, .74, .78, 2, 3); dim(dims.w, [0, 0, .255], o); dim(dims.d, [.262, 0, 0], o); dim(dims.t, [0, 0, .345], o); pin(pins.camera, S, 'camera', e); pin(pins.ring, S, 'ring', e);
} });
soon(foot, async () => { try {
    S = await stage3d(foot.querySelector('canvas'), 'nano', { poster: posterURL(REC()), exposure: 1.3 }); const T = S.T, v = []; S.size(NW, NH); S.drag(drag, { min: -1.15, max: .55 }); S.play('real-' + REC()); addEventListener('site-language-change', () => S.play('real-' + REC())); // the back is undocumented, so the turn stops short of it
    for (let i = -1; i <= 2; i++) { const k = (i - .5) * .6; v.push(k, 0, -.9, k, 0, .9, -.9, 0, k, .9, 0, k); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); tiles = new T.LineSegments(g, new T.LineBasicMaterial({ color: 0x8a5be0, transparent: true, opacity: .3 })); tiles.position.y = .001; S.scene.add(tiles);
    const hot = new T.Mesh(new T.PlaneGeometry(.6, .6), new T.MeshBasicMaterial({ color: 0xc23cff, transparent: true, opacity: 0, depthWrite: false })); hot.rotation.x = -Math.PI / 2; hot.position.y = .0005; tiles.userData.hot = hot; S.scene.add(hot);
    new IntersectionObserver(([e]) => S.live(e.isIntersecting && !reduceMotion.matches)).observe(foot); } catch { S = null; foot.classList.add('no-3d'); } });
