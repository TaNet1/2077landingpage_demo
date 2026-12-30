/* Three pinned scenes that need no canvas: the system taken apart, one person in four bodies,
   and the walk past real sites. */
import { createAct, captions, show, seg, band, lerp, clamp, ease, easeOut, reduceMotion, compact } from './act-core.js?v=5';

/* ---------- the system, layer by layer ---------- */
const system = document.getElementById('capabilities');
if (system) {
    const plates = [...system.querySelectorAll('.sy-plate')], notes = [...system.querySelectorAll('.sy-note')], stack = system.querySelector('.sy-stack'), tip = system.querySelector('.sy-tip'), N = plates.length;
    let W = 0;
    createAct(system, {
        resize(w, h) { W = stack.offsetWidth || w; /* the list starts below the text and always fits the screen */ const cap = system.querySelector('.act-cap'), list = system.querySelector('.sy-notes'); list.style.top = ''; if (!compact.matches) list.style.top = Math.max(cap.offsetTop + cap.firstElementChild.offsetHeight + h * .025, Math.min(h * .45, h * .95 - list.offsetHeight)) + 'px'; },
        frame(p, dt, t) {
            // first a stack seen from above; then it turns to face the reader and the layers come forward one at a time
            const flat = seg(p, .1, .24), iso = 1 - flat, open = seg(p, 0, .07), raw = clamp((p - .24) / .74) * N, i0 = Math.min(N - 1, Math.floor(raw)), at = Math.min(N - 1, i0 === 0 ? 0 : i0 - 1 + ease(clamp((raw - i0) / .34)));
            const sway = reduceMotion.matches ? 0 : Math.sin(t * .45) * 1.6 * iso, gap = W * .17 * lerp(.55, 1, open);
            const small = compact.matches; stack.style.transform = `translate3d(0,${(W * (small ? -.03 : .035) * iso).toFixed(1)}px,0) rotateX(${(56 * iso).toFixed(2)}deg) rotateZ(${(-37 * iso + sway).toFixed(2)}deg) scale(${lerp(1, small ? .62 : .74, iso).toFixed(4)})`;
            plates.forEach((el, i) => {
                const d = i - at, back = Math.max(0, d), gone = Math.max(0, -d);
                const x = flat * (back * W * .034 - gone * W * .2), y = flat * (-back * W * .042 + gone * W * .03), z = iso * ((N - 1) / 2 - i) * -gap + flat * (-back * W * .12 + gone * W * .05);
                el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,${z.toFixed(1)}px) rotateY(${(flat * gone * 24).toFixed(2)}deg)`;
                el.style.opacity = lerp(1, clamp(1 - gone * 1.5) * clamp(1.25 - back * .22), flat).toFixed(3); el.style.visibility = gone > .68 && flat > .9 ? 'hidden' : 'visible'; el.style.zIndex = flat > .5 ? N - i : i;
            });
            const now = flat > .5 ? Math.round(at) : -1;
            notes.forEach((el, i) => { el.classList.toggle('is-on', i === now); el.style.setProperty('--k', (now < 0 ? 0 : i < now ? 1 : i > now ? 0 : clamp((raw - i) / .92)).toFixed(3)); });
            tip.style.opacity = seg(at, 1.6, 1.9).toFixed(2);
        }
    });
}

/* ---------- one person, four bodies ---------- */
const bodies = document.getElementById('products');
if (bodies) {
    const $$ = s => [...bodies.querySelectorAll(s)];
    const stage = bodies.querySelector('.act-stage'), devs = $$('.bd-dev'), screens = $$('.bd-screen'), who = bodies.querySelector('.bd-who'), infos = $$('.bd-info'), tabs = $$('.bd-tabs button'), ghost = $$('.bd-ghost');
    // height relative to 幻真 Pro (1996 mm); screen box in % of the frame image
    const SPEC = [
        { k: 1, ar: .5649, s: [8.61, 6.49, 82.67, 83.05], fit: .9, x: .26 },
        { k: .862, ar: .2617, s: [13.89, 2.85, 72.01, 33.5], fit: .9, x: .26 },
        { k: .912, ar: .4413, s: [12.09, 1.17, 84.58, 66.16], fit: .92 },
        { k: .74, ar: .485, s: [3.4, 1.7, 93.2, 96.6], fit: .8, lift: .07 }
    ];
    let W = 0, H = 0, box = [], shown = -1;
    const place = () => {
        const small = compact.matches, full = (small ? .52 : .745) * H, floor = (small ? .93 : .9) * H, cx = W * .5;
        box = SPEC.map((d, i) => {
            const h = full * d.k, w = h * d.ar, x = cx - w / 2, y = floor - h - (d.lift || 0) * H, sx = x + w * d.s[0] / 100, sy = y + h * d.s[1] / 100, sw = w * d.s[2] / 100, sh = h * d.s[3] / 100;
            Object.assign(devs[i].style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
            Object.assign(screens[i].style, { left: sx + 'px', top: sy + 'px', width: sw + 'px', height: sh + 'px' });
            return { x, w, mid: sx + sw * (d.x || .5), h: sh * d.fit, bottom: sy + sh * (i === 3 ? .99 : .985) };
        });
    };
    const act = createAct(bodies, {
        resize(w, h) { W = w; H = h; place(); },
        frame(p, dt, t) {
            const small = compact.matches, n = SPEC.length, raw = clamp((p - .03) / .94) * n, i0 = Math.min(n - 1, Math.floor(raw)), f = raw - i0;
            const pos = i0 === 0 ? 0 : i0 - 1 + ease(clamp(f / .5)), a = Math.floor(pos), b = Math.min(n - 1, a + 1), k = pos - a, mid = Math.sin(Math.PI * k);
            devs.forEach((el, i) => {
                const x = (i - pos) * W * (small ? 1.02 : .66), far = Math.abs(i - pos);
                const o = clamp(1.35 - far * 1.1), tf = `translate3d(${x.toFixed(1)}px,0,0)`;
                show(el, o, tf); show(screens[i], o, tf);
            });
            const h = lerp(box[a].h, box[b].h, k), y = lerp(box[a].bottom, box[b].bottom, k) - mid * H * .02, step = reduceMotion.matches ? 0 : Math.sin(k * Math.PI * 6) * mid * 4;
            who.style.height = h.toFixed(1) + 'px';
            who.style.transform = `translate3d(${lerp(box[a].mid, box[b].mid, k).toFixed(1)}px,${(y - h + step).toFixed(1)}px,0) translateX(-50%)`;
            who.style.filter = `drop-shadow(0 0 ${(mid * 46).toFixed(0)}px rgba(214,80,255,${(mid * .8).toFixed(2)}))`;
            const now = Math.round(pos);
            infos.forEach((el, i) => { const d = Math.abs(i - pos), o = clamp(1 - d * 2.6); show(el, o, `translate3d(${((i - pos) * 60).toFixed(1)}px,0,0)`); el.toggleAttribute('inert', o < .5); });
            ghost.forEach((el, i) => show(el, clamp(1 - Math.abs(i - pos) * 1.7) * .9, `translate3d(${((i - pos) * W * .34).toFixed(1)}px,0,0)`));
            if (now !== shown) { shown = now; tabs.forEach((el, i) => { el.classList.toggle('is-on', i === now); el.setAttribute('aria-pressed', String(i === now)); }); }
        }
    });
    tabs.forEach((b, i) => b.addEventListener('click', () => {
        const r = bodies.getBoundingClientRect(), len = r.height - act.stage.offsetHeight, y = scrollY + r.top + len * (.03 + .94 * (i + (i ? .78 : .3)) / SPEC.length);
        if (window.__siteLenis) window.__siteLenis.scrollTo(y, { duration: 1.4 }); else scrollTo({ top: y, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
    }));
}

/* ---------- walking past real sites ---------- */
const cases = document.getElementById('cases');
if (cases) {
    const track = cases.querySelector('.cs-track'), view = cases.querySelector('.cs-view'), pics = [...cases.querySelectorAll('.cs-item img')], bar = cases.querySelector('.cs-bar i');
    let run = 0, W = 0;
    createAct(cases, {
        resize(w) {
            W = w; run = Math.max(0, track.scrollWidth - w);
            if (!compact.matches) cases.style.height = `calc(100svh + ${Math.round(run * 1.05)}px)`; else cases.style.height = '';
        },
        frame(p) {
            if (compact.matches) { track.style.transform = ''; pics.forEach(i => { i.style.transform = ''; }); return; }
            const x = -run * p; track.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`; bar.style.transform = `scaleX(${p.toFixed(4)})`;
            pics.forEach(img => { const f = img.parentElement, c = (f.offsetLeft + f.offsetWidth / 2 + x) / W - .5; img.style.transform = `translate3d(${(clamp(c, -1.2, 1.2) * -7).toFixed(2)}%,0,0) scale(1.16)`; });
        }
    });
    view.addEventListener('focusin', e => { // keep keyboard focus visible in the moving track
        const item = e.target.closest('.cs-item'); if (!item || compact.matches) return;
        view.scrollLeft = 0; const r = cases.getBoundingClientRect(), k = clamp((item.offsetLeft - W * .25) / Math.max(1, run));
        scrollTo({ top: scrollY + r.top + k * (r.height - innerHeight), behavior: 'auto' });
    });
}
