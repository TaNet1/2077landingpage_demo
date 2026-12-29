/* Act 3 · 办成事: the screen follows the talk -> the building unfolds -> the route moves to
   the phone -> the same voice drives the venue's own systems. */
import { actor } from './clip.js?v=1';
import { createAct, captions, show, boxIn, seg, band, lerp, clamp, easeOut, reduceMotion, compact } from './act-core.js?v=4';

const section = document.getElementById('actServe');
if (section) {
    const $ = s => section.querySelector(s), $$ = s => [...section.querySelectorAll(s)];
    const canvas = $('.as-world'), terminal = $('.tm'), phone = $('.as-phone'), qr = $('.as-qr');
    const her = actor(section.querySelector('.tm-her'));
    const asks = $$('[data-q]'), cards = $$('[data-a]'), mapHint = $('.tm-map'), done = $('.tm-done');
    const pins = $$('.as-pin'), systems = $$('.as-sys'), wires = $('.as-wires'), wirePaths = $$('.as-wires path');
    const route = $('.ph-route'), dot = $('.ph-dot'), steps = $$('.ph-step');
    const routeLen = route.getTotalLength();
    route.style.strokeDasharray = routeLen;
    const caption = captions(section, [[0, .21], [.22, .53], [.54, .77], [.78, 1]]);
    // The first beat carries four questions, so it gets more scroll than its share of the timeline.
    const FIRST = .3, retime = p => p < FIRST ? p / FIRST * .205 : .205 + (p - FIRST) / (1 - FIRST) * .795;
    let W = 0, H = 0, world = null, loading = false;

    /* ---------- the building ---------- */
    async function build() {
        if (world || loading) return;
        loading = true;
        const T = await import('./vendor/three.module.min.js');
        const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
        renderer.setPixelRatio(Math.min(1.75, devicePixelRatio || 1));
        const scene = new T.Scene(), camera = new T.PerspectiveCamera(34, 1, .1, 200), root = new T.Group();
        scene.add(root, new T.HemisphereLight(0xbfaeff, 0x140a24, 1.5));
        const key = new T.DirectionalLight(0xffffff, 1.7); key.position.set(6, 14, 8); scene.add(key);
        const rim = new T.DirectionalLight(0x7a5cff, .9); rim.position.set(-10, 5, -8); scene.add(rim);

        const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(77);
        const R = a => 1 + .07 * Math.sin(a * 2 + .6) + .045 * Math.sin(a * 3 + 1.9); // soft, non-circular footprint
        const at = (a, r, y = 0) => new T.Vector3(Math.cos(a) * r * 1.42 * R(a), y, Math.sin(a) * r * R(a));
        const ring = (a0, a1, r0, r1, n) => {
            const s = new T.Shape();
            for (let i = 0; i <= n; i++) { const v = at(lerp(a0, a1, i / n), r1); i ? s.lineTo(v.x, -v.z) : s.moveTo(v.x, -v.z); }
            for (let i = n; i >= 0; i--) { const v = at(lerp(a0, a1, i / n), r0); s.lineTo(v.x, -v.z); }
            return s;
        };
        const slab = (shape, h) => new T.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false, curveSegments: 4 }).rotateX(-Math.PI / 2);
        const OUT = 5, IN = 1.75, WALK = 2.55, GAP = 3.1, TARGET = 16;
        const floors = [0, 1, 2].map(k => {
            const g = new T.Group(), mats = [];
            const own = m => { m.userData.o = m.opacity; mats.push(m); return m; };
            const plate = own(new T.MeshStandardMaterial({ color: 0x241a3d, roughness: .55, metalness: .25, transparent: true, opacity: .93 }));
            const edge = own(new T.LineBasicMaterial({ color: 0x9a6bff, transparent: true, opacity: .55 }));
            const base = slab(ring(0, Math.PI * 2, IN, OUT + .16, 110), .1);
            g.add(new T.Mesh(base, plate));
            [IN, OUT + .16].forEach(r => {
                const pts = Array.from({ length: 161 }, (_, i) => at(i / 160 * Math.PI * 2, r, .11));
                g.add(new T.Line(new T.BufferGeometry().setFromPoints(pts), edge));
            });
            const shopMat = own(new T.MeshStandardMaterial({ color: 0x4a3c74, roughness: .5, metalness: .15, transparent: true, opacity: .94 }));
            const shopAlt = own(new T.MeshStandardMaterial({ color: 0x6b58a4, emissive: 0x5a2fb8, emissiveIntensity: .38, roughness: .45, metalness: .15, transparent: true, opacity: .94 }));
            const line = own(new T.LineBasicMaterial({ color: 0xc3a6ff, transparent: true, opacity: .26 }));
            const N = 21; let target = null;
            for (let i = 0; i < N; i++) {
                if (i === 5 || i === 14) continue; // corridors to the outside
                const a0 = i / N * Math.PI * 2 + .018, a1 = (i + 1) / N * Math.PI * 2 - .018, hit = k === 2 && i === TARGET;
                const h = hit ? .74 : .34 + rnd() * .34, inner = 3.12 + rnd() * .28;
                const geo = slab(ring(a0, a1, inner, OUT, 7), h);
                const mat = hit ? own(new T.MeshStandardMaterial({ color: 0xec00fa, emissive: 0xd400ff, emissiveIntensity: .1, roughness: .35, transparent: true, opacity: .97 })) : (rnd() > .7 ? shopAlt : shopMat);
                const mesh = new T.Mesh(geo, mat); mesh.position.y = .1; g.add(mesh);
                const e = new T.LineSegments(new T.EdgesGeometry(geo, 30), line); e.position.y = .1; g.add(e);
                if (hit) target = mat;
            }
            root.add(g);
            return { g, mats, target };
        });
        const link = new T.MeshStandardMaterial({ color: 0xa98bff, roughness: .3, metalness: .5, transparent: true, opacity: 0 });
        const LIFT = .62, shaft = at(LIFT, 1.98), glass = new T.MeshStandardMaterial({ color: 0xc9b4ff, roughness: .15, metalness: .1, transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false });
        const tube = new T.Mesh(new T.CylinderGeometry(.46, .46, GAP * 2 + 1.2, 28, 1, true), glass); tube.position.set(shaft.x, GAP + .7, shaft.z); root.add(tube);
        [.12, GAP + .12, GAP * 2 + .12, GAP * 2 + 1.3].forEach(y => { const r = new T.Mesh(new T.TorusGeometry(.46, .025, 8, 40), link); r.rotation.x = Math.PI / 2; r.position.set(shaft.x, y, shaft.z); root.add(r); });

        // start in front of the terminal, walk to the lift, ride up, walk, arrive
        const Y = k => k * GAP + .24, pts = [];
        const walk = (a0, a1, k) => { const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * 7)); for (let i = 0; i <= n; i++) pts.push(at(lerp(a0, a1, i / n), WALK, Y(k))); };
        const mark = {}, stamp = n => { mark[n] = pts.length - 1; };
        walk(1.78, LIFT + .12, 0); pts.push(new T.Vector3(shaft.x, Y(0), shaft.z)); stamp('up1');
        for (let i = 1; i <= 8; i++) pts.push(new T.Vector3(shaft.x, lerp(Y(0), Y(2), i / 8), shaft.z));
        const goal = ((TARGET + .5) / 21 - 1) * Math.PI * 2;
        walk(LIFT - .14, goal, 2); pts.push(at(goal, 3.25, Y(2)));
        const curve = new T.CatmullRomCurve3(pts, false, 'centripetal', .2);
        const SEG = 420, solid = new T.TubeGeometry(curve, SEG, .062, 8), halo = new T.TubeGeometry(curve, SEG, .17, 8);
        const solidMat = new T.MeshBasicMaterial({ color: 0xff7bf5, transparent: true, depthTest: false });
        const haloMat = new T.MeshBasicMaterial({ color: 0xd400ff, transparent: true, opacity: .26, blending: T.AdditiveBlending, depthWrite: false, depthTest: false });
        const path = new T.Mesh(solid, solidMat), aura = new T.Mesh(halo, haloMat); path.renderOrder = 5; aura.renderOrder = 4; root.add(aura, path);
        const you = new T.Mesh(new T.SphereGeometry(.17, 24, 16), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthTest: false })); you.renderOrder = 6;
        const lamp = new T.PointLight(0xff5cf4, 16, 5, 1.6); root.add(you, lamp);

        world = { T, renderer, scene, camera, root, floors, link, glass, curve, solid, halo, solidMat, haloMat, you, lamp, SEG, GAP,
            anchors: [pts[0].clone(), pts[mark.up1].clone(), pts[pts.length - 1].clone()], marks: [0, mark.up1 / (pts.length - 1), 1],
            v: new T.Vector3(), look: new T.Vector3(0, 3, 0) };
        size();
    }
    function size() {
        if (!world || !W) return;
        world.renderer.setSize(W, H, false);
        world.camera.aspect = W / H; world.camera.updateProjectionMatrix();
    }
    function drawWorld(p, dt, t) {
        const on = band(p, .2, .27, .63, .67);
        canvas.style.opacity = on.toFixed(3);
        if (!world) return;
        if (on < .005) { pins.forEach(e => show(e, 0)); return; }
        const small = compact.matches, w = world, { camera, root } = w;
        const open = seg(p, .21, .34, easeOut), go = seg(p, .32, .53, x => x), fly = seg(p, .575, .665);
        w.floors.forEach((f, k) => {
            f.g.position.y = k * w.GAP * open;
            const o = clamp(open * 2.2 - k * .45);
            f.mats.forEach(m => { m.opacity = m.userData.o * o; });
            if (f.target) f.target.emissiveIntensity = lerp(.08, 1.25 + (reduceMotion.matches ? 0 : Math.sin(t * 3.4) * .25), seg(go, .86, 1));
        });
        w.link.opacity = seg(open, .8, 1) * .9; w.glass.opacity = seg(open, .8, 1) * .2;
        const n = Math.floor(go * w.SEG) * 48; // 8 radial segments x 6 indices
        w.solid.setDrawRange(0, n); w.halo.setDrawRange(0, n);
        const alive = seg(p, .3, .33); w.solidMat.opacity = alive; w.haloMat.opacity = .26 * alive; w.you.material.opacity = alive;
        w.curve.getPointAt(clamp(go, .001, .999), w.v);
        w.you.position.copy(w.v); w.lamp.position.copy(w.v).y += .5; w.lamp.intensity = 16 * alive;
        const pulse = reduceMotion.matches ? 1 : 1 + Math.sin(t * 5) * .12; w.you.scale.setScalar(pulse);

        // the camera climbs with her
        const ang = reduceMotion.matches ? .5 : lerp(1.62, -.62, seg(p, .22, .56, x => x)), dist = small ? 37 : 26.5;
        const focusY = lerp(.6, 3.4, open), lookY = lerp(focusY, w.v.y + .8, go * .45);
        camera.position.set(Math.cos(ang) * dist, lerp(16, 10.5, open) + go * 2.6, Math.sin(ang) * dist);
        w.look.set(0, lookY, 0); camera.lookAt(w.look);
        root.scale.setScalar(lerp(1, .16, fly));
        // keep the building on the right on wide screens, lower on phones; finally drop it into the phone
        const ox = small ? 0 : lerp(-W * .205, phoneX(), fly), oy = small ? lerp(-H * .12, -H * .13, fly) : 0;
        camera.setViewOffset(W, H, ox, oy, W, H);
        w.renderer.render(w.scene, camera);

        pins.forEach((el, i) => {
            const q = w.anchors[i], floor = Math.round(q.y / w.GAP - .05);
            w.v.set(q.x, q.y - floor * w.GAP + floor * w.GAP * open, q.z).multiplyScalar(root.scale.x).project(camera);
            const o = (i ? seg(go, w.marks[i] - .05, w.marks[i] + .01) : seg(p, .29, .33)) * (1 - seg(p, .555, .58)) * (i === 1 ? 1 - seg(go, w.marks[i] + .28, w.marks[i] + .36) : 1);
            show(el, o, `translate3d(${((w.v.x + 1) / 2 * W).toFixed(1)}px,${((1 - w.v.y) / 2 * H).toFixed(1)}px,0)`);
        });
    }
    const phoneX = () => W * .5 - (phone.offsetLeft + phone.offsetWidth / 2);

    const termLang = $('.tm-lang'), nameLang = () => { termLang.textContent = { 'zh-HK': '繁體中文', en: 'English' }[document.documentElement.dataset.lang] || '简体中文'; };
    window.addEventListener('site-language-change', nameLang); nameLang();

    function resize(w, h) {
        W = w; H = h; size();
        wires.setAttribute('viewBox', `0 0 ${W} ${H}`);
        const s = compact.matches, tm = boxIn($('.act-stage'), terminal), tx = tm.cx, ty = tm.y + tm.h * .42;
        systems.forEach((el, i) => {
            const b = boxIn($('.act-stage'), el), x = s ? b.cx : b.x + b.w, y = s ? b.y + b.h : b.cy;
            wirePaths[i].setAttribute('d', s ? `M${x} ${y} C${x} ${y + 40} ${tx} ${tm.y - 30} ${tx} ${tm.y}` : `M${x} ${y} C${x + 120} ${y} ${tm.x - 130} ${ty} ${tm.x + 6} ${ty}`);
            const len = wirePaths[i].getTotalLength(); wirePaths[i].dataset.len = len; wirePaths[i].style.strokeDasharray = len;
        });
    }

    function frame(raw, dt, t) {
        const p = retime(raw);
        caption(p);
        const small = compact.matches;
        // 1 · the screen keeps up with the conversation
        asks.forEach((el, i) => { // each question swaps in, then its answer follows
            const a = .006 + i * .05, v = seg(p, a, a + .01, easeOut), out = i < 3 ? seg(p, a + .042, a + .05) : seg(p, .27, .3);
            show(el, v * (1 - out), `translate3d(0,${((1 - v) * 18 - out * 14).toFixed(1)}px,0)`);
        });
        cards.forEach((el, i) => {
            const a = .017 + i * .05, v = seg(p, a, a + .013, easeOut), out = seg(p, a + .031, a + .04);
            show(el, v * (1 - out), `translate3d(${((1 - v) * 70).toFixed(1)}px,${(-out * 26).toFixed(1)}px,0) scale(${(lerp(.92, 1, v)).toFixed(3)})`);
        });
        show(mapHint, band(p, .21, .24, .7, .74));

        if (p > .016 && p < .05) her.play('kiko-phone'); else if (p > .066 && p < .1) her.play('kiko-parking'); else if (p > .1 && p < .15) her.play('kiko-route'); else if (p > .2 && p < .3) her.play('kiko-right'); else if (p > .83) her.play('kiko-zh'); else her.rest();

        // the terminal hands the stage to the building, then comes back for the finale
        const away = seg(p, .225, .315), back = seg(p, .765, .835, easeOut), out = away * (1 - back);
        show(terminal, 1 - out, small
            ? `translate3d(0,${(out * 70).toFixed(1)}px,0) scale(${(1 - out * .3).toFixed(3)})`
            : `perspective(1600px) translate3d(${(out * 60).toFixed(1)}px,${(out * 120).toFixed(1)}px,${(-out * 500).toFixed(0)}px) rotateY(-9deg) rotateX(${(out * 48).toFixed(1)}deg)`);

        drawWorld(p, dt, t);

        // 3 · the route leaves with you
        const code = seg(p, .535, .565, easeOut) * (1 - seg(p, .635, .665));
        show(qr, code, `translate3d(0,${((1 - code) * 20).toFixed(1)}px,0)`);
        const up = seg(p, .575, .65, easeOut), gone = seg(p, .765, .81);
        show(phone, clamp(up * 5) * (1 - gone), `perspective(1400px) translate3d(0,${((1 - up) * H * .95 - gone * 90).toFixed(1)}px,0) rotateY(${lerp(26, -7, up).toFixed(1)}deg) rotateZ(${lerp(7, 1.5, up).toFixed(1)}deg)`);
        const lead = seg(p, .665, .755, x => x), pt = route.getPointAtLength(routeLen * lead);
        route.style.strokeDashoffset = (routeLen * (1 - lead)).toFixed(1);
        dot.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`);
        const at = lead < .34 ? 0 : lead < .72 ? 1 : lead < .985 ? 2 : 3;
        steps.forEach((s, i) => s.classList.toggle('is-on', i === at));

        // 4 · one voice, every system in the venue
        const live = clamp((p - .865) / .11) * systems.length;
        systems.forEach((el, i) => {
            const v = seg(p, .8 + i * .014, .845 + i * .014, easeOut), hot = clamp(live - i);
            show(el, v, `translate3d(${small ? 0 : ((1 - v) * -50).toFixed(1)}px,${small ? ((1 - v) * 20).toFixed(1) : 0}px,0)`);
            el.classList.toggle('is-live', hot > .55);
            const len = +wirePaths[i].dataset.len || 1;
            wirePaths[i].style.strokeDashoffset = (-len * (1 - clamp(hot * 1.8))).toFixed(1); // drawn from the terminal outwards
            wirePaths[i].style.opacity = hot > 0 ? 1 : 0;
        });
        show(done, seg(p, .86, .89, easeOut));
    }
    new IntersectionObserver(([e]) => { if (e.isIntersecting) build().catch(() => section.classList.add('no-3d')); }, { rootMargin: '150% 0px' }).observe(section);
    createAct(section, { frame, resize });
}
