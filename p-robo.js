import { createAct, captions, show, seg, band, lerp, clamp, keys, soon, reduceMotion, compact } from './act-core.js?v=5';
import { actor } from './clip.js?v=5';
import { stage3d, pin } from './stage3d.js?v=6';
/* Tour seen from above, on a real laser map of an exhibition hall (assets/robo-map.png: 0 wall, 1 free floor, 2 not measured).
   The simulated 270 degree lidar uncovers exactly those walls as the robot walks; then it follows the route, yields, answers, resumes and goes home. */
const act = document.getElementById('tour'), cv = act.querySelector('canvas'), c = cv.getContext('2d'), bubs = [...act.querySelectorAll('.bub')], robot = act.querySelector('.rb-dv'), desk = act.querySelector('.rb-con'), row = desk.querySelector('i'), tr = s => window.__i18nTr ? window.__i18nTr(s) : s;
const caption = captions(act, [[0, .18], [.19, .32], [.33, .5], [.51, .63], [.64, .83], [.84, 1]]);
const GW = 272, GH = 245, DOCK = [56, 222], STOP = [[88, 165], [205, 162], [82, 62], [200, 62]], NAME = ['第一展区', '第二展区', '第三展区', '尾厅'];
const VIA = [DOCK, [62, 190], STOP[0], [140, 172], STOP[1], [150, 148], [74, 134], [58, 108], STOP[2], [140, 50], STOP[3], [150, 84], [78, 92], [54, 128], [52, 180], DOCK];
const PATH = []; VIA.slice(1).forEach((q, i) => { const A = VIA[Math.max(0, i - 1)], B = VIA[i], C = q, E = VIA[Math.min(VIA.length - 1, i + 2)]; for (let k = 0; k < 14; k++) { const u = k / 14, f = n => .5 * (2 * B[n] + (C[n] - A[n]) * u + (2 * A[n] - 5 * B[n] + 4 * C[n] - E[n]) * u * u + (3 * B[n] - A[n] - 3 * C[n] + E[n]) * u ** 3); PATH.push([f(0), f(1)]); } }); PATH.push(DOCK);
const cum = [0]; PATH.slice(1).forEach((q, i) => cum.push(cum[i] + Math.hypot(q[0] - PATH[i][0], q[1] - PATH[i][1]))); const tot = cum.at(-1);
const at = k => { const d = clamp(k) * tot; let lo = 0, hi = cum.length - 2; while (lo < hi) { const m = lo + hi + 1 >> 1; if (cum[m] <= d) lo = m; else hi = m - 1; } const a = PATH[lo], b = PATH[lo + 1], u = clamp((d - cum[lo]) / (cum[lo + 1] - cum[lo] || 1)); return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), Math.atan2(b[1] - a[1], b[0] - a[0])]; };
const M = STOP.map(q => cum[VIA.indexOf(q) * 14] / tot);

/* ---------- what the laser sees from each point of the walk ---------- */
const SCAN = 96, CELL = 5, base = document.createElement('canvas'), ink = base.getContext('2d'), seen = [], hits = []; base.width = GW * CELL; base.height = GH * CELL; let grid = null, drawn = -1;
const map = new Image(); map.src = 'assets/robo-map.png?v=1'; map.decode().then(() => {
    const k = document.createElement('canvas'); k.width = GW; k.height = GH; const x = k.getContext('2d', { willReadFrequently: true }); x.drawImage(map, 0, 0); const d = x.getImageData(0, 0, GW, GH).data, g = new Uint8Array(GW * GH).map((_, i) => d[i * 4] < 100 ? 0 : d[i * 4] > 250 ? 1 : 2), first = new Int16Array(GW * GH).fill(SCAN);
    for (let n = 0; n < SCAN; n++) { const [px, py, a] = at(n / (SCAN - 1)), out = []; for (let r = 0; r < 440; r++) { const w = a - 2.356 + r / 439 * 4.712, dx = Math.cos(w), dy = Math.sin(w); let s = 2; for (; s < 118; s++) { const ix = px + dx * s | 0, iy = py + dy * s | 0; if (ix < 0 || iy < 0 || ix >= GW || iy >= GH) break; const i = iy * GW + ix; if (first[i] > n) first[i] = n; if (!g[i]) break; } if (r % 7 === 0) out.push([px + dx * s, py + dy * s]); } hits.push(out); }
    for (let n = 0; n <= SCAN; n++) seen.push([]); first.forEach((n, i) => { if (g[i] < 2) seen[n].push(i); }); grid = g;
}).catch(() => {});
function uncover(n) { if (!grid || n === drawn) return; if (n < drawn) { ink.clearRect(0, 0, base.width, base.height); drawn = -1; } for (let s = drawn + 1; s <= n; s++) for (const i of seen[s]) { const w = !grid[i]; ink.fillStyle = w ? '#7328ea' : '#fff'; ink.fillRect(i % GW * CELL, (i / GW | 0) * CELL, CELL, CELL); } drawn = n; }

/* scroll -> position on the path */
const KEY = [[0, .05], [.17, 1], [.171, 0], [.33, 0], [.375, M[0]], [.42, M[0]], [.475, M[1]], [.51, M[1]], [.555, M[1] + .055], [.59, M[1] + .055], [.645, M[2]], [.8, M[2]], [.84, lerp(M[2], M[3], .8)], [.98, 1], [1, 1]];
const pos = p => { for (let i = 1; i < KEY.length; i++) if (p <= KEY[i][0]) return lerp(KEY[i - 1][1], KEY[i][1], (p - KEY[i - 1][0]) / (KEY[i][0] - KEY[i - 1][0])); return 1; }; let W = 0, H = 0, D = 1, u = 1, face = 'sans-serif';
const her = actor(act.querySelector('.ck'));
createAct(act, { resize(w, h) { W = w; H = h; D = Math.min(1.75, devicePixelRatio || 1); cv.width = W * D; cv.height = H * D; u = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16; face = getComputedStyle(document.body).fontFamily; }, frame(p, dt, t) {
    caption(p); if (p > .33 && p < .37) her.play('kiko-right'); else if (p > .38 && p < .51 || p > .72 && p < .785) her.play('kiko-phone'); else if (p > .66 && p < .72) her.play('kiko-listen'); else her.rest();
    const small = compact.matches, cs = small ? (W - 24) / GW : Math.min(W * .48 / GW, H * .83 / GH), s = cs * (small ? 17 : 14), ox = small ? 12 : W - cs * GW - W * .035, oy = small ? H * .3 : (H - cs * GH) * .62, X = v => ox + v * cs, Y = v => oy + v * cs;
    c.setTransform(D, 0, 0, D, 0, 0); c.clearRect(0, 0, W, H); const scan = p < .171, k = pos(p), [x, y, a] = at(k), n = scan ? Math.min(SCAN - 1, Math.floor(k * SCAN)) : SCAN;
    uncover(n); c.imageSmoothingEnabled = true; c.drawImage(base, ox, oy, cs * GW, cs * GH);
    if (scan && hits[n]) { const g = c.createRadialGradient(X(x), Y(y), 0, X(x), Y(y), cs * 118); g.addColorStop(0, 'rgba(214,0,240,.34)'); g.addColorStop(1, 'rgba(214,0,240,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(X(x), Y(y)); for (const q of hits[n]) c.lineTo(X(q[0]), Y(q[1])); c.fill(); c.fillStyle = '#ea00ff'; for (const q of hits[n]) { c.beginPath(); c.arc(X(q[0]), Y(q[1]), Math.max(1.6, cs * .62), 0, 7); c.fill(); } }
    const line = (from, to, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.lineJoin = c.lineCap = 'round'; c.beginPath(); for (let i = 0; i <= 160; i++) { const q = at(lerp(from, to, i / 160)); i ? c.lineTo(X(q[0]), Y(q[1])) : c.moveTo(X(q[0]), Y(q[1])); } c.stroke(); };
    if (!scan) { const pl = seg(p, .235, .315); if (pl > .01) line(0, pl, 'rgba(122,60,230,.32)', 4 * u); if (k > .002) line(0, k, '#ea2cff', 6 * u); }
    STOP.forEach((q, i) => { const o = seg(p, .205 + i * .022, .23 + i * .022, v => v); if (o < .01) return; const near = !scan && Math.abs(k - M[i]) < .012; c.globalAlpha = o; if (near) { c.fillStyle = 'rgba(236,60,255,.2)'; c.beginPath(); c.arc(X(q[0]), Y(q[1]), s * (1.15 + Math.sin(t * 3) * .1), 0, 7); c.fill(); } const r = Math.max(11, s * .4) * lerp(1.7, 1, o); c.fillStyle = near ? '#7000ff' : '#9353ff'; c.beginPath(); c.arc(X(q[0]), Y(q[1]), r, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = `700 ${Math.max(12, s * .42)}px Sora, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(i + 1, X(q[0]), Y(q[1]) + 1); if (!small) { c.fillStyle = '#1a1230'; c.font = `700 ${17 * u}px ${face}`; c.fillText(tr(NAME[i]), X(q[0]), Y(q[1]) - s * .95); } c.globalAlpha = 1; });
    c.fillStyle = '#37d99b'; c.fillRect(X(DOCK[0]) - s * .5, Y(DOCK[1]) + s * .5, s, s * .24);
    const guest = band(p, .5, .515, .605, .63); if (guest > .01) { const q = at(M[1] + .1), g = seg(p, .52, .6, v => v), gx = q[0], gy = lerp(212, 124, g); c.globalAlpha = guest; c.fillStyle = '#ff8a3c'; c.beginPath(); c.arc(X(gx), Y(gy), s * .34, 0, 7); c.fill(); if (p > .55 && p < .592) { c.strokeStyle = '#ff8a3c'; c.lineWidth = 3 * u; c.setLineDash([7 * u, 7 * u]); c.beginPath(); c.arc(X(x), Y(y), s * 1.3, a - .7, a + .7); c.stroke(); c.setLineDash([]); } c.globalAlpha = 1; }
    c.save(); c.translate(X(x), Y(y)); c.rotate(a); c.shadowColor = '#ea00ff'; c.shadowBlur = 26 * u; c.fillStyle = '#fff'; c.beginPath(); c.roundRect(-s * .56, -s * .42, s * 1.12, s * .84, s * .2); c.fill(); c.shadowBlur = 0; c.fillStyle = '#7000ff'; c.beginPath(); c.moveTo(s * .34, 0); c.lineTo(-s * .14, s * .24); c.lineTo(-s * .14, -s * .24); c.fill(); c.restore();
    // the same stations in the console, one row per stop
    const con = band(p, .185, .215, .315, .34); show(desk, con, `translate3d(${((1 - con) * -40).toFixed(1)}px,0,0)`); show(robot, 1 - (small ? con : seg(con, 0, .6))); const r = clamp(Math.floor((p - .205) / .022), 0, 3), en = document.documentElement.dataset.lang === 'en', T = en ? [24.7, 40.5, 49.8, 65.1, 74.4] : [19.1, 34.3, 44, 59.2, 68.8]; row.style.top = T[r] + '%'; row.style.height = T[r + 1] - T[r] + '%'; row.style.opacity = p > .205 ? 1 : 0;
    [[.375, .39, .415, .425], [.475, .488, .505, .515], [.66, .675, .71, .72], [.725, .74, .775, .785], [.785, .795, .82, .83], [.93, .95, 2, 3]].forEach((q, i) => show(bubs[i], band(p, ...q)));
} });
/* The robot itself, in front of a real room so the clear screen has something to be clear against. */
const body = document.getElementById('body'), bg = body.querySelector('.glass-bg'), sh = body.querySelector('.glass-sh'), pins = Object.fromEntries([...body.querySelectorAll('.pin')].map(e => [e.dataset.k, e])), drag = body.querySelector('.s3-drag'), hint = body.querySelector('.s3-hint');
const say = captions(body, [[0, .2], [.21, .38], [.39, .6], [.61, .78], [.79, 1]]); let S = null, fan = null, BW = 0, BH = 0, mx = 0, tx = 0;
addEventListener('pointermove', e => { tx = (e.clientX / innerWidth - .5) * 2; }, { passive: true });
createAct(body, { resize(w, h) { BW = w; BH = h; S && S.size(w, h); }, frame(p, dt, t) {
    say(p); const small = compact.matches, still = reduceMotion.matches, free = p > .8, dark = seg(p, .16, .26); mx += ((still ? 0 : tx) - mx) * (1 - Math.exp(-dt * 4)); drag.classList.toggle('is-on', free); show(hint, seg(p, .83, .87));
    bg.style.transform = `translate3d(${(-mx * 3.2).toFixed(2)}%,0,0) scale(${lerp(1, 1.12, seg(p, 0, .3)).toFixed(3)})`; bg.style.opacity = lerp(1, .34, dark).toFixed(3); sh.style.opacity = (1 - dark * .4).toFixed(3); if (!S) return;
    const tan = 2 * Math.tan(12 * Math.PI / 180), asp = BW / BH, up = band(p, .2, .27, .34, .41), low = band(p, .36, .44, .7, .8);
    S.device.root.rotation.y = keys(p, [[0, -.12], [.18, -.3], [.27, .42], [.36, .34], [.46, -.95], [.58, -.62], [.68, 1.15], [.76, 1.3], [.88, -.5], [1, -.5]]) + (p < .2 ? mx * .22 : 0) + S.spin(dt, !free);
    const d = Math.max(1.82 / ((small ? .5 : .8) * tan), .95 / ((small ? .72 : .36) * tan * asp)), k = d * (1 - up * .52 - low * (small ? .04 : .42)), y = lerp(lerp(.92, 1.42, up), small ? .86 : .46, low);
    S.look(0, y + k * lerp(.05, small ? .14 : .2, low), k, 0, y, 0); S.shift(small ? 0 : -.17, small ? -.17 : .0);
    fan.visible = p > .38 && p < .63; fan.material.uniforms.o.value = band(p, .4, .45, .57, .62); fan.material.uniforms.t.value = still ? .4 : (t * .32) % 1;
    S.render(); pin(pins.camera, S, 'camera', band(p, .25, .28, .34, .375)); pin(pins.mic, S, 'mic', band(p, .265, .295, .34, .375));
    const o = band(p, .45, .48, .55, .59), b = band(p, .68, .71, .755, .785); pin(pins.lidar, S, 'lidar', o, [.4, .15, -.28]); pin(pins.stop, S, 'stop', o); pin(pins.charge, S, 'charge', b);
} });
soon(body, async () => { try {
    S = await stage3d(body.querySelector('canvas'), 'robo', { shadow: .3 }); const T = S.T; S.size(BW, BH); S.drag(drag); S.play('kiko-idle');
    const g = new T.RingGeometry(.06, 1.9, 120, 1, -Math.PI * .75, Math.PI * 1.5); g.rotateX(-Math.PI / 2);
    fan = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { o: { value: 0 }, t: { value: 0 } }, vertexShader: 'varying vec3 q; void main(){ q=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
        fragmentShader: 'varying vec3 q; uniform float o,t; void main(){ float r=length(q.xz)/1.9, a=(atan(q.z,q.x)/6.28318+.375)/.75; float d=fract(t-a); float s=pow(1.-d,7.); float ring=smoothstep(.985,1.,sin(r*46.))*.35; float k=(.06+s*.42+ring*.5)*(1.-r*r)*smoothstep(.0,.3,r)*o; gl_FragColor=vec4(vec3(.55,.12,1.)*k,k); }',
        blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor })); fan.position.set(.336, .15, 0); fan.renderOrder = 1; S.device.root.add(fan);
    new IntersectionObserver(([e]) => S.live(e.isIntersecting && !reduceMotion.matches)).observe(body); } catch { S = null; body.classList.add('no-3d'); } });
