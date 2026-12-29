import { createAct, captions, show, seg, band, lerp, clamp, keys, soon, reduceMotion, compact } from './act-core.js?v=4';
import { actor } from './clip.js?v=1';
import { stage3d, pin } from './stage3d.js?v=1';
/* Top-down tour. Laser hits build the map, then the robot follows it, yields, answers, resumes and goes home. */
const act = document.getElementById('tour'), cv = act.querySelector('canvas'), c = cv.getContext('2d'), bubs = [...act.querySelectorAll('.bub')];
const caption = captions(act, [[0, .18], [.19, .3], [.31, .5], [.51, .63], [.64, .83], [.84, 1]]);
const R = (x, y, w, h) => [[x, y, x + w, y], [x + w, y, x + w, y + h], [x + w, y + h, x, y + h], [x, y + h, x, y]];
const WALL = [...R(0, 0, 20, 12), ...R(3.2, 2.2, 3.2, 1.7), ...R(9, 0, .5, 4.4), ...R(12.4, 2.4, 2.2, 2.2), ...R(3, 7.4, 2.4, 2.4), ...R(8.4, 7.2, 3, 1.5), ...R(14.4, 7.4, 3, 2.2), ...R(17.6, 1.4, 1.2, 2.4)];
const STOP = [[4.8, 5.4], [11, 5.6], [16.2, 5.6], [12.9, 10.4]], DOCK = [1.1, 10.9], PATH = [DOCK, [1.6, 6], STOP[0], [7.4, 5.7], STOP[1], [13.4, 5.9], STOP[2], [18.6, 6.4], [18.6, 10.5], STOP[3], [7, 10.6], DOCK];
const len = PATH.slice(1).map((p, i) => Math.hypot(p[0] - PATH[i][0], p[1] - PATH[i][1])), tot = len.reduce((a, b) => a + b), at = k => { let d = clamp(k) * tot; for (let i = 0; i < len.length; i++) { if (d <= len[i] || i === len.length - 1) { const u = clamp(d / len[i]), a = PATH[i], b = PATH[i + 1]; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), Math.atan2(b[1] - a[1], b[0] - a[0])]; } d -= len[i]; } };
const mark = i => { const n = PATH.indexOf(STOP[i]); return len.slice(0, n).reduce((a, b) => a + b, 0) / tot; }, M = [0, 1, 2, 3].map(mark);
const ray = (x, y, a) => { const dx = Math.cos(a), dy = Math.sin(a); let t = 30; for (const [x1, y1, x2, y2] of WALL) { const ex = x2 - x1, ey = y2 - y1, den = dx * ey - dy * ex; if (Math.abs(den) < 1e-6) continue; const u = ((x1 - x) * ey - (y1 - y) * ex) / den, v = ((x1 - x) * dy - (y1 - y) * dx) / den; if (u > .01 && u < t && v >= 0 && v <= 1) t = u; } return [x + dx * t, y + dy * t]; };
const SCAN = 84, hits = Array.from({ length: SCAN }, (_, i) => { const [x, y, a] = at(i / (SCAN - 1)); return Array.from({ length: 74 }, (_, k) => ray(x, y, a - 2.356 + k / 73 * 4.712)); }); // 270 degree lidar
/* scroll -> position on the path */
const KEY = [[0, .09], [.17, 1], [.171, 0], [.3, 0], [.35, M[0]], [.4, M[0]], [.46, M[1]], [.5, M[1]], [.55, M[1] + .055], [.585, M[1] + .055], [.64, M[2]], [.8, M[2]], [.84, lerp(M[2], M[3], .8)], [.98, 1], [1, 1]];
const pos = p => { for (let i = 1; i < KEY.length; i++) if (p <= KEY[i][0]) return lerp(KEY[i - 1][1], KEY[i][1], (p - KEY[i - 1][0]) / (KEY[i][0] - KEY[i - 1][0])); return 1; }; let W = 0, H = 0, D = 1;
const her = actor(act.querySelector('.ck'));
createAct(act, { resize(w, h) { W = w; H = h; D = Math.min(1.75, devicePixelRatio || 1); cv.width = W * D; cv.height = H * D; }, frame(p, dt, t) {
    caption(p); if (p > .3 && p < .34) her.play('kiko-right'); else if (p > .36 && p < .5 || p > .72 && p < .785) her.play('kiko-phone'); else if (p > .66 && p < .72) her.play('kiko-listen'); else her.rest(); const small = compact.matches, s = small ? (W - 24) / 20 : Math.min(W * .6 / 20, H * .8 / 12), ox = small ? 12 : W - s * 20 - W * .035, oy = small ? H * .31 : (H - s * 12) * .56, X = v => ox + v * s, Y = v => oy + v * s;
    c.setTransform(D, 0, 0, D, 0, 0); c.clearRect(0, 0, W, H); const scan = p < .171, k = pos(p), [x, y, a] = at(k), n = scan ? Math.ceil(k * SCAN) : SCAN, solid = seg(p, .16, .24);
    c.fillStyle = `rgba(120,80,220,${.1 * solid})`; c.fillRect(X(0), Y(0), s * 20, s * 12); c.fillStyle = `rgba(150,110,255,${.28 * solid})`; for (let i = 4; i < WALL.length; i += 4) c.fillRect(X(WALL[i][0]), Y(WALL[i][1]), (WALL[i][2] - WALL[i][0]) * s, (WALL[i + 1][3] - WALL[i + 1][1]) * s);
    c.fillStyle = '#d2adff'; for (let i = 0; i < n; i++) for (const q of hits[i]) c.fillRect(X(q[0]) - 1.1, Y(q[1]) - 1.1, 2.2, 2.2);
    if (scan && n) { c.strokeStyle = 'rgba(255,120,250,.22)'; c.lineWidth = 1; c.beginPath(); for (const q of hits[Math.min(SCAN - 1, n - 1)]) { c.moveTo(X(x), Y(y)); c.lineTo(X(q[0]), Y(q[1])); } c.stroke(); }
    const line = (from, to, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.lineJoin = c.lineCap = 'round'; c.beginPath(); for (let i = 0; i <= 90; i++) { const q = at(lerp(from, to, i / 90)); i ? c.lineTo(X(q[0]), Y(q[1])) : c.moveTo(X(q[0]), Y(q[1])); } c.stroke(); };
    if (!scan) { const pl = seg(p, .21, .29); if (pl > .01) line(0, pl, 'rgba(200,160,255,.34)', 3); if (k > .002) line(0, k, '#ec3cff', 5); }
    STOP.forEach((q, i) => { const o = seg(p, .19 + i * .018, .215 + i * .018); if (o < .01) return; const near = !scan && Math.abs(k - M[i]) < .012; c.globalAlpha = o; if (near) { c.fillStyle = 'rgba(236,60,255,.22)'; c.beginPath(); c.arc(X(q[0]), Y(q[1]), s * (1.15 + Math.sin(t * 3) * .1), 0, 7); c.fill(); } c.fillStyle = near ? '#fff' : '#8f55ff'; c.beginPath(); c.arc(X(q[0]), Y(q[1]), Math.max(11, s * .36), 0, 7); c.fill(); c.fillStyle = near ? '#7000ff' : '#fff'; c.font = `700 ${Math.max(12, s * .38)}px Sora, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(i + 1, X(q[0]), Y(q[1]) + 1); c.globalAlpha = 1; });
    c.fillStyle = '#37d99b'; c.fillRect(X(DOCK[0]) - s * .5, Y(DOCK[1]) + s * .42, s, s * .22);
    const guest = band(p, .5, .515, .6, .63); if (guest > .01) { const q = at(M[1] + .1), g = seg(p, .52, .6, v => v), gx = q[0], gy = lerp(3.6, 9.2, g); c.globalAlpha = guest; c.fillStyle = '#ffcf7a'; c.beginPath(); c.arc(X(gx), Y(gy), s * .32, 0, 7); c.fill(); if (p > .545 && p < .59) { c.strokeStyle = '#ffcf7a'; c.lineWidth = 2.5; c.setLineDash([6, 6]); c.beginPath(); c.arc(X(x), Y(y), s * 1.25, a - .7, a + .7); c.stroke(); c.setLineDash([]); } c.globalAlpha = 1; }
    c.save(); c.translate(X(x), Y(y)); c.rotate(a); c.shadowColor = '#ec00fa'; c.shadowBlur = 24; c.fillStyle = '#fff'; c.beginPath(); c.roundRect(-s * .5, -s * .36, s, s * .72, s * .16); c.fill(); c.shadowBlur = 0; c.fillStyle = '#7000ff'; c.beginPath(); c.moveTo(s * .3, 0); c.lineTo(-s * .12, s * .2); c.lineTo(-s * .12, -s * .2); c.fill(); c.restore();
    [[.35, .365, .395, .405], [.46, .475, .5, .51], [.66, .675, .71, .72], [.725, .74, .775, .785], [.785, .795, .82, .83], [.93, .95, 2, 3]].forEach((b, i) => show(bubs[i], band(p, ...b)));
} });
/* The robot itself, in front of a real room so the clear screen has something to be clear against. */
const body = document.getElementById('body'), bg = body.querySelector('.glass-bg'), sh = body.querySelector('.glass-sh'), pins = Object.fromEntries([...body.querySelectorAll('.pin')].map(e => [e.dataset.k, e])), drag = body.querySelector('.s3-drag'), hint = body.querySelector('.s3-hint');
const say = captions(body, [[0, .2], [.21, .38], [.39, .6], [.61, .78], [.79, 1]]); let S = null, fan = null, BW = 0, BH = 0, mx = 0, tx = 0;
addEventListener('pointermove', e => { tx = (e.clientX / innerWidth - .5) * 2; }, { passive: true });
createAct(body, { resize(w, h) { BW = w; BH = h; S && S.size(w, h); }, frame(p, dt, t) {
    say(p); const small = compact.matches, still = reduceMotion.matches, free = p > .8, dark = seg(p, .16, .26); mx += ((still ? 0 : tx) - mx) * (1 - Math.exp(-dt * 4)); drag.classList.toggle('is-on', free); show(hint, seg(p, .83, .87));
    bg.style.transform = `translate3d(${(-mx * 3.2).toFixed(2)}%,0,0) scale(${lerp(1, 1.12, seg(p, 0, .3)).toFixed(3)})`; bg.style.opacity = lerp(1, .16, dark).toFixed(3); sh.style.opacity = (1 - dark * .4).toFixed(3); if (!S) return;
    const tan = 2 * Math.tan(12 * Math.PI / 180), asp = BW / BH, up = band(p, .2, .27, .34, .41), low = band(p, .36, .44, .7, .8);
    S.device.root.rotation.y = keys(p, [[0, -.12], [.18, -.3], [.27, .42], [.36, .34], [.46, -.95], [.58, -.62], [.68, 1.15], [.76, 1.3], [.88, -.5], [1, -.5]]) + (p < .2 ? mx * .22 : 0) + S.spin(dt, !free);
    const d = Math.max(1.82 / ((small ? .5 : .8) * tan), .95 / ((small ? .72 : .36) * tan * asp)), k = d * (1 - up * .52 - low * (small ? .04 : .42)), y = lerp(lerp(.92, 1.42, up), small ? .86 : .46, low);
    S.look(0, y + k * lerp(.05, small ? .14 : .2, low), k, 0, y, 0); S.shift(small ? 0 : -.17, small ? -.17 : .0);
    fan.visible = p > .38 && p < .63; fan.material.uniforms.o.value = band(p, .4, .45, .57, .62); fan.material.uniforms.t.value = still ? .4 : (t * .32) % 1;
    S.render(); pin(pins.camera, S, 'camera', band(p, .25, .28, .34, .375)); pin(pins.mic, S, 'mic', band(p, .265, .295, .34, .375));
    const o = band(p, .45, .48, .55, .59), b = band(p, .68, .71, .755, .785); pin(pins.lidar, S, 'lidar', o, [.4, .15, -.28]); pin(pins.stop, S, 'stop', o); pin(pins.charge, S, 'charge', b);
} });
soon(body, async () => { try {
    S = await stage3d(body.querySelector('canvas'), 'robo', { shadow: .55 }); const T = S.T; S.size(BW, BH); S.drag(drag); S.play('kiko-idle');
    const g = new T.RingGeometry(.06, 1.9, 120, 1, -Math.PI * .75, Math.PI * 1.5); g.rotateX(-Math.PI / 2);
    fan = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { o: { value: 0 }, t: { value: 0 } }, vertexShader: 'varying vec3 q; void main(){ q=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
        fragmentShader: 'varying vec3 q; uniform float o,t; void main(){ float r=length(q.xz)/1.9, a=(atan(q.z,q.x)/6.28318+.375)/.75; float d=fract(t-a); float s=pow(1.-d,7.); float ring=smoothstep(.985,1.,sin(r*46.))*.35; float k=(.05+s*.5+ring*.5)*(1.-r*r)*smoothstep(.0,.3,r)*o; gl_FragColor=vec4(vec3(.25,.92,1.)*k,k*.25); }',
        blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor })); fan.position.set(.336, .15, 0); fan.renderOrder = 1; S.device.root.add(fan);
    new IntersectionObserver(([e]) => S.live(e.isIntersecting && !reduceMotion.matches)).observe(body); } catch { S = null; body.classList.add('no-3d'); } });
