/* The three 幻真 terminals, built to scale in metres from the engineering drawings.
   Pro   1040 x 230 x 1996 mm, base 517 mm deep   (company deck p.14)
   Robo  796.5 x 562 x 1820.3 mm                   (VTS-MINI55-MT drawing)
   Nano  450 x 400 x 1720 mm                       (front photo; the back is not documented, so pages must not show it)
   createDevice(T, name) returns { root, parts, anchors, screen } and nothing about cameras or pages. */

const rr = (T, w, h, r, S = T.Shape) => {
    const s = new S(), x = w / 2, y = h / 2, q = Math.min(r, x, y);
    s.moveTo(-x + q, -y); s.lineTo(x - q, -y); s.absarc(x - q, -y + q, q, -Math.PI / 2, 0); s.lineTo(x, y - q); s.absarc(x - q, y - q, q, 0, Math.PI / 2);
    s.lineTo(-x + q, y); s.absarc(-x + q, y - q, q, Math.PI / 2, Math.PI); s.lineTo(-x, -y + q); s.absarc(-x + q, -y + q, q, Math.PI, Math.PI * 1.5);
    return s;
};

export function createDevice(T, name, opt = {}) {
    const root = new T.Group(), parts = {}, anchors = {};
    const M = (color, roughness, metalness = 0, extra = {}) => new T.MeshPhysicalMaterial({ color, roughness, metalness, ...extra });
    const glow = (color, k = 1) => new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(k), toneMapped: false });
    const mat = {
        shell: M(0xf3f4f7, .42, 0, { clearcoat: .35, clearcoatRoughness: .4 }), trim: M(0xd9dbe2, .5), seam: M(0x15161b, .7), black: M(0x0c0d11, .3, .1, { clearcoat: .6, clearcoatRoughness: .25 }),
        rubber: M(0x17181c, .85), metal: M(0xaeb2ba, .3, .9), silver: M(0xa4a7b0, .36, .62), dark: M(0x1d222c, .46, .55), glass: M(0x07080c, .08, 0, { clearcoat: 1, clearcoatRoughness: .05 }),
        lens: M(0x05060a, .05, .2, { clearcoat: 1 }), red: M(0xc31a20, .32, 0, { clearcoat: .8 }), cyan: glow(0x35f0ff, 1.35), violet: glow(0x9a3cff, 1.5)
    };
    const part = (key, parent = root) => { const g = new T.Group(); g.userData.home = g.position.clone(); parent.add(g); parts[key] = g; return g; };
    const put = (g, geo, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); g.add(o); return o; };
    const cyl = (r, d, n = 36, r2 = r) => new T.CylinderGeometry(r, r2, d, n);
    /* upright slab facing +z: w x h, d deep, centred on z = 0 */
    const slab = (w, h, d, r = .01, b = .004, hole) => {
        const s = rr(T, w - b * 2, h - b * 2, Math.max(.001, r - b)); if (hole) s.holes.push(hole);
        const g = new T.ExtrudeGeometry(s, { depth: d - b * 2, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 14 }); g.translate(0, 0, -d / 2 + b); return g;
    };
    /* flat plate lying on the floor plane from y0 to y1 */
    const plate = (shape, y0, y1, b = .004) => {
        const g = new T.ExtrudeGeometry(shape, { depth: y1 - y0 - b * 2, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: 3, curveSegments: 18 });
        g.rotateX(-Math.PI / 2); g.translate(0, y0 + b, 0); return g;
    };
    const hole = (w, h, r, x = 0, y = 0) => { const p = rr(T, w, h, r, T.Path); if (x || y) p.curves.forEach(c => { ['v1', 'v2'].forEach(k => c[k] && c[k].add(new T.Vector2(x, y))); if (c.aX !== undefined) { c.aX += x; c.aY += y; } }); return p; };
    const caster = (g, x, z, r, m = mat.shell, turn = 0) => {
        const c = new T.Group(); c.position.set(x, 0, z); c.rotation.y = turn; g.add(c);
        for (const s of [-1, 1]) { put(c, cyl(r, .018, 40), mat.rubber, .012, r, s * .014).rotation.x = Math.PI / 2; put(c, cyl(r * .5, .02, 30), mat.metal, .012, r, s * .0145).rotation.x = Math.PI / 2; }
        put(c, slab(r * 1.9, r * 1.1, .058, r * .4, .004), m, 0, r * 1.75, 0); put(c, cyl(.014, r * .8, 20), mat.metal, 0, r * 2.5, 0); return c;
    };
    const screenMat = opt.screen || new T.MeshBasicMaterial({ color: 0x6d8bb3, toneMapped: false });
    let screen;

    if (name === 'pro') {
        const yb = .148, ht = 1.996 - yb, cy = yb + ht / 2, sw = .934, sh = 1.660, sy = .199 + .838, FZ = .115; // front face at z = .115
        // screen module
        const front = part('front'), disp = part('display'), glassP = part('glass'), sense = part('sensor'), ears = part('ears'), back = part('back'), base = part('base'), light = part('light');
        put(front, slab(1.04, ht, .1, .014, .005, hole(.972, 1.676, .004, 0, sy - cy)), mat.shell, 0, cy, FZ - .05);
        put(disp, slab(.968, 1.672, .03, .004, .002), mat.black, 0, sy, FZ - .035);
        screen = put(disp, new T.PlaneGeometry(sw, sh), screenMat, 0, sy, FZ - .0185);
        put(glassP, slab(.97, 1.674, .004, .004, .001), M(0xffffff, .04, 0, { transparent: true, opacity: .07, clearcoat: 1 }), 0, sy, FZ - .004);
        // light strip wraps the front module and the cabinet
        put(light, new T.BoxGeometry(1.042, .011, .1), mat.cyan, 0, 1.996 - .037, FZ - .0492); put(back, new T.BoxGeometry(.962, .011, .126), mat.cyan, 0, 1.996 - .037, -.051);
        put(sense, slab(.142, .046, .02, .012, .004), mat.shell, 0, 1.917, FZ + .008); put(sense, slab(.128, .032, .004, .008, .001), M(0x5a5e68, .4), 0, 1.917, FZ + .0185);
        for (const x of [-.045, -.016, .016, .045]) put(sense, cyl(.0052, .004, 20), mat.lens, x, 1.917, FZ + .021).rotation.x = Math.PI / 2;
        for (const [s, y] of [[-1, 1.195], [1, 1.394]]) { put(ears, slab(.05, .086, .022, .012, .004), mat.shell, s * .545, y, FZ - .002); put(ears, slab(.03, .062, .003, .008, .001), mat.trim, s * .545, y, FZ + .0098); put(ears, cyl(.0052, .004, 20), mat.lens, s * .545, y, FZ + .0125).rotation.x = Math.PI / 2; put(ears, slab(.012, .05, .07, .003, .002), mat.shell, s * .5235, y, FZ - .036); }
        // cabinet
        put(back, slab(.96, ht, .13, .014, .005), mat.shell, 0, cy, -.05);
        const bz = -.1155, slot = (x, y, w, h = .0045) => put(back, new T.BoxGeometry(w, h, .002), mat.seam, x, y, bz);
        for (const [y0, n] of [[1.86, 8], [1.36, 4], [.72, 9]]) for (let i = 0; i < n; i++) for (const x of [-.28, -.14, 0, .14, .28]) slot(x, y0 - i * .024, .095);
        slot(0, 1.1, .86, .0025); slot(0, .29, .86, .0025); slot(0, 1.9, .86, .0025); for (const x of [-.43, .43]) put(back, new T.BoxGeometry(.0025, 1.61, .002), mat.seam, x, 1.095, bz);
        for (const x of [-.3, -.26, -.225, -.19]) put(back, new T.BoxGeometry(.018, .011, .003), mat.black, x, .235, bz); put(back, slab(.044, .022, .003, .005, .001), mat.black, -.345, .235, bz); put(back, new T.BoxGeometry(.012, .15, .012), mat.dark, .415, .33, bz);
        for (const s of [-1, 1]) { put(back, slab(.03, 1.17, .002, .015, 0), mat.trim, s * .481, 1.15, -.055).rotation.y = Math.PI / 2; for (let i = 0; i < 14; i++) put(back, new T.BoxGeometry(.002, .004, .026), mat.seam, s * .4812, .47 - i * .013, -.055); }
        // base tray and casters
        put(base, plate(rr(T, 1.04, .517, .03), .097, .148, .006), mat.shell); put(base, plate(rr(T, .985, .465, .02), .1482, .1492, 0), mat.trim);
        for (const x of [-.43, .43]) for (const z of [-.2, .2]) caster(base, x, z, .036, mat.shell, z > 0 ? Math.PI / 2 : -Math.PI / 2);
        Object.assign(anchors, { light: [.36, 1.96, .117], camera: [0, 1.917, .14], mic: [.545, 1.394, .13], screen: [-.1, 1.15, .1], back: [-.2, 1.5, -.116], ports: [-.3, .235, -.117], caster: [.43, .06, .24], side: [-.482, 1.2, -.055] });
        parts.shellMat = mat.shell; parts.trimMat = mat.trim; Object.assign(root.userData, { h: 1.996, w: 1.04, d: .517 });
    }

    if (name === 'nano') {
        const front = part('head'), arm = part('arm'), stem = part('stem'), base = part('base'), ring = part('ring');
        const HZ = .06; // front of the head
        put(front, slab(.386, .83, .05, .02, .006), mat.black, 0, 1.305, HZ - .025); put(front, slab(.376, .816, .002, .016, 0), mat.glass, 0, 1.306, HZ + .0012);
        screen = put(front, new T.PlaneGeometry(.324, .576), screenMat, 0, 1.383, HZ + .0032);
        put(front, slab(.094, .026, .003, .013, .001), M(0x1b1c22, .5), 0, 1.695, HZ + .0025); for (const x of [-.015, .015]) { put(front, cyl(.0075, .003, 26), mat.metal, x, 1.695, HZ + .0045).rotation.x = Math.PI / 2; put(front, cyl(.0055, .004, 26), mat.lens, x, 1.695, HZ + .005).rotation.x = Math.PI / 2; }
        // housing that carries the screen
        put(arm, slab(.41, .52, .07, .014, .005), mat.dark, 0, 1.058, HZ - .066); put(arm, slab(.396, .07, .1, .012, .005), mat.black, 0, .862, HZ - .04); put(arm, slab(.402, .054, .108, .01, .004), mat.silver, 0, .8, HZ - .04); put(arm, slab(.402, .015, .108, .004, .002), mat.black, 0, .7655, HZ - .04);
        // stem with the see-through slot
        put(stem, slab(.24, .54, .075, .004, .002, hole(.122, .454, .061, 0, .005)), mat.black, 0, .493, 0); put(stem, slab(.124, .456, .079, .062, .002, hole(.07, .402, .035)), mat.silver, 0, .498, 0);
        put(ring, slab(.071, .403, .008, .0355, 0, hole(.062, .394, .031)), mat.violet, 0, .498, .036);
        put(base, plate(rr(T, .45, .4, .022), 0, .24, .006), mat.silver, 0, 0, 0); put(base, plate(rr(T, .43, .38, .016), .2402, .2412, 0), M(0x8f8aa0, .25, .8));
        Object.assign(anchors, { camera: [0, 1.695, .07], screen: [0, 1.4, .07], ring: [.03, .5, .05], base: [.2, .12, .2] }); Object.assign(root.userData, { h: 1.72, w: .45, d: .4 });
    }

    if (name === 'robo') {
        const L = .7965, D = .562, H = 1.8203;
        const foot = (x1 = L / 2) => { // plan view: rounded box whose nose (+x) bows outward a little
            const s = new T.Shape(), x0 = -L / 2, z = D / 2, r = .078; const full = x1 >= L / 2 - .001;
            s.moveTo(x0 + r, -z); if (full) { s.lineTo(x1 - r - .02, -z); s.quadraticCurveTo(x1 - .016, -z, x1 - .012, -z + r * .95); s.quadraticCurveTo(x1 + .006, 0, x1 - .012, z - r * .95); s.quadraticCurveTo(x1 - .016, z, x1 - r - .02, z); } else { s.lineTo(x1, -z); s.lineTo(x1, z); }
            s.lineTo(x0 + r, z); s.absarc(x0 + r, z - r, r, Math.PI / 2, Math.PI); s.lineTo(x0, -z + r); s.absarc(x0 + r, -z + r, r, Math.PI, Math.PI * 1.5); return s;
        };
        const chassis = part('chassis'), deck = part('deck'), post = part('post'), pane = part('pane'), lidar = part('lidar'), sonar = part('speaker'), stop = part('stop'), strip = part('light'), wheels = part('wheels'), ports = part('ports');
        // lower body with the 270 degree lidar slot cut into the nose
        put(chassis, plate(foot(), .198, .288, .006), mat.shell); put(chassis, plate(foot(.054), .06, .282, 0), mat.shell); put(chassis, plate(foot(), .054, .084, .006), mat.shell);
        const core = new T.Shape(); core.moveTo(.05, -.17); core.lineTo(.16, -.17); core.lineTo(.23, -.06); core.lineTo(.23, .06); core.lineTo(.16, .17); core.lineTo(.05, .17); put(chassis, plate(core, .08, .2, 0), mat.trim);
        const ramp = new T.Shape(); ramp.moveTo(-.235, 0); ramp.lineTo(.235, 0); ramp.lineTo(.2, .03); ramp.lineTo(-.2, .03); const rg = new T.ExtrudeGeometry(ramp, { depth: .16, bevelEnabled: false }); rg.rotateY(Math.PI / 2); put(chassis, rg, mat.trim, .2, .083, 0);
        const inset = foot(); put(chassis, plate(inset, .286, .3, .008), mat.seam);
        put(deck, plate(foot(), .299, .396, .006), mat.shell); put(deck, plate(foot(), .396, .4003, .0015), mat.dark); put(deck, new T.BoxGeometry(L - .02, .0006, .0016), mat.seam, 0, .4005, 0);
        // display post and clear pane
        const px = -L / 2 + .015; put(post, slab(.07, H - .4, .076, .006, .003), mat.dark, px + .035, .4 + (H - .4) / 2, -.038);
        put(post, cyl(.0075, .004, 26), M(0x20346e, .1, .3, { clearcoat: 1 }), px + .029, 1.5406, .001).rotation.x = Math.PI / 2; put(post, cyl(.0105, .003, 26), mat.black, px + .029, 1.5406, .0002).rotation.x = Math.PI / 2;
        for (let i = 1; i < 9; i++) put(post, cyl(.0036, .003, 14), mat.black, px + .029, 1.5406 - .0423 * i, .0006).rotation.x = Math.PI / 2;
        put(post, slab(.767, .014, .03, .003, .002), mat.dark, px + .3835, H - .007, -.012);
        const gw = .697, gx = px + .07 + gw / 2, gy = .4 + (H - .414) / 2, gm = new T.MeshPhysicalMaterial({ color: 0xc9d4e6, roughness: .04, transparent: true, opacity: .13, clearcoat: 1, side: T.DoubleSide, depthWrite: false });
        put(pane, slab(gw, H - .414, .01, .003, .001), gm, gx, gy, -.007).renderOrder = 2;
        const em = new T.MeshBasicMaterial({ color: 0xdfe9ff, transparent: true, opacity: .55 }); for (const e of [[gx + gw / 2, gy, .0016, H - .414], [gx, .402, gw, .0016]]) put(pane, new T.BoxGeometry(e[2], e[3], .0105), em, e[0], e[1], -.007);
        screen = put(pane, new T.PlaneGeometry(.6804, 1.2096), screenMat, gx, H - .0175 - .6048, .0002); screen.renderOrder = 3;
        // lidar, speakers, emergency stops, status lights
        put(lidar, cyl(.03, .02, 40), mat.black, .336, .19, 0); put(lidar, cyl(.026, .044, 40, .023), mat.lens, .336, .158, 0); put(lidar, cyl(.0262, .003, 40), mat.cyan, .336, .15, 0);
        for (const z of [-.12, .12]) { const o = put(sonar, cyl(.022, .004, 30), mat.black, L / 2 - .006, .348, z); o.rotation.z = Math.PI / 2; }
        for (const s of [-1, 1]) { put(stop, cyl(.031, .006, 40), mat.trim, -.219, .194, s * D / 2).rotation.x = Math.PI / 2; put(stop, cyl(.018, .024, 36, .021), mat.red, -.219, .194, s * (D / 2 + .011)).rotation.x = s * Math.PI / 2; }
        const arc = (cx, cz, r, a0, a1) => { const c = new T.CatmullRomCurve3(Array.from({ length: 12 }, (_, i) => { const a = a0 + (a1 - a0) * i / 11; return new T.Vector3(cx + Math.cos(a) * r, .148, cz + Math.sin(a) * r); })); const g = new T.TubeGeometry(c, 24, .0075, 8); return g; };
        for (const s of [-1, 1]) { put(strip, arc(-L / 2 + .078, s * (D / 2 - .078), .0765, s * Math.PI / 2 - s * .1, s * Math.PI), mat.cyan); }
        for (const s of [-1, 1]) { const q = new T.QuadraticBezierCurve3(new T.Vector3(L / 2 - .098, .2365, s * D / 2), new T.Vector3(L / 2 - .016, .2365, s * D / 2), new T.Vector3(L / 2 - .012, .2365, s * (D / 2 - .0741))); put(strip, new T.TubeGeometry(q, 24, .0075, 8), mat.cyan); }
        // charging end
        const bx = -L / 2 - .0012, face = (w, h, m, y, z, r = .004) => { const o = put(ports, slab(w, h, .003, r, .001), m, bx, y, z); o.rotation.y = -Math.PI / 2; return o; };
        face(.13, .068, M(0xe4e6ea, .55), .19, -.13); face(.105, .046, mat.trim, .19, -.13); for (let i = 0; i < 9; i++) face(.004, .036, mat.seam, .19, -.172 + i * .0105, .001).position.x -= .001; face(.062, .042, mat.black, .182, -.012); face(.13, .068, M(0xe4e6ea, .55), .19, .11);
        { const a = put(ports, cyl(.02, .02, 34), mat.red, bx - .009, .19, .135); a.rotation.z = Math.PI / 2; const b = put(ports, cyl(.012, .006, 30), mat.black, bx - .003, .19, .085); b.rotation.z = Math.PI / 2; } for (const y of [.128, .108]) face(.09, .013, mat.metal, y, -.012, .006); for (const z of [-.028, .004]) { const o = put(ports, cyl(.012, .004, 26), mat.dark, bx - .002, .086, z); o.rotation.z = Math.PI / 2; }
        { const o = put(ports, cyl(.021, .006, 34), mat.trim, bx - .002, .352, .16); o.rotation.z = Math.PI / 2; const q = put(ports, cyl(.012, .005, 30), mat.lens, bx - .002, .352, .11); q.rotation.z = Math.PI / 2; for (const y of [.332, .372]) { const k = put(ports, cyl(.012, .005, 30), mat.lens, bx - .002, y, -.168); k.rotation.z = Math.PI / 2; } }
        // drive wheels in the middle, casters at the corners
        for (const s of [-1, 1]) { put(wheels, cyl(.062, .034, 48), mat.rubber, -.004, .062, s * .222).rotation.x = Math.PI / 2; put(wheels, cyl(.045, .037, 40), mat.metal, -.004, .062, s * .222).rotation.x = Math.PI / 2; for (const x of [-.262, .28]) caster(wheels, x, s * .19, .024, mat.rubber); }
        Object.assign(anchors, { lidar: [.36, .165, .03], camera: [px + .029, 1.5406, .003], mic: [px + .029, 1.37, .003], stop: [-.219, .194, .3], screen: [gx, 1.3, .001], light: [.355, .2365, .265], charge: [bx, .118, -.012], wheel: [0, .06, .24], pane: [gx + .2, .5, 0] });
        parts.roboGlass = gm; Object.assign(root.userData, { h: H, w: L, d: D });
    }

    root.traverse(o => { if (o.isMesh && !o.material.transparent && !o.material.isMeshBasicMaterial) { o.castShadow = true; o.receiveShadow = true; } });
    return { root, parts, anchors, screen, mat };
}

/* Soft studio reflections without an HDR file. */
export function studio(T, renderer, tint = 0xe6dcff) {
    const s = new T.Scene(), box = (c, k, w, h, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
    s.background = new T.Color(0x17142a); box(0xffffff, 5, 4, 7, -5, 3, 4); box(0xeef3ff, 3.2, 3, 7, 6, 2, 3); box(0xffffff, 4.5, 7, 3, 0, 7, 1); box(tint, 2.6, 6, 6, 2, 2, -7); box(0xb9a4ff, 1.5, 4, 6, -7, 1, -4); box(0x7a4dff, 1.2, 3, 6, 8, 0, -3); box(0x2a2440, 1, 14, 14, 0, -4, 0);
    const g = new T.PMREMGenerator(renderer), t = g.fromScene(s, .035).texture; g.dispose(); return t;
}
