/* Three pinned scenes that need no canvas: the system taken apart, one person in four bodies,
   and the walk past real sites. */
import { createAct, captions, show, seg, band, lerp, clamp, ease, easeOut, reduceMotion, compact } from './act-core.js?v=3';

/* ---------- the system, layer by layer ---------- */
const system = document.getElementById('capabilities');
if (system) {
    const plates = [...system.querySelectorAll('.sy-plate')], notes = [...system.querySelectorAll('.sy-note')], stack = system.querySelector('.sy-stack');
    let H = 0;
    createAct(system, {
        resize(w, h) { H = h; },
        frame(p, dt, t) {
            const small = compact.matches, open = seg(p, .04, .5), gap = (small ? .082 : .165) * H, at = clamp(Math.floor((p - .22) / .19), -1, 3);
            const sway = reduceMotion.matches ? 0 : Math.sin(t * .45) * 1.6;
            stack.style.transform = `rotateX(${lerp(22, 58, open).toFixed(2)}deg) rotateZ(${(lerp(-8, -36, open) + sway).toFixed(2)}deg)`;
            plates.forEach((el, i) => {
                el.style.transform = `translateZ(${((i - 1.5) * gap * open).toFixed(1)}px)`;
                el.classList.toggle('is-on', i === at);
            });
            notes.forEach((el, i) => { const v = seg(p, .2 + i * .19, .27 + i * .19, easeOut); show(el, .28 + .72 * v); el.classList.toggle('is-on', i === at); });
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
        { k: 1, ar: .5609, s: [7.3, 5.86, 84.99, 83.11], fit: .9 },
        { k: .862, ar: .2429, s: [11.29, 3.03, 77.18, 33.89], fit: .9 },
        { k: .931, ar: .4418, s: [14.55, 1.79, 79.37, 62.33], fit: .92 },
        { k: .74, ar: .485, s: [3.4, 1.7, 93.2, 96.6], fit: .8, lift: .07 }
    ];
    let W = 0, H = 0, box = [], shown = -1;
    const place = () => {
        const small = compact.matches, full = (small ? .52 : .725) * H, floor = (small ? .93 : .93) * H, cx = W * .5;
        box = SPEC.map((d, i) => {
            const h = full * d.k, w = h * d.ar, x = cx - w / 2, y = floor - h - (d.lift || 0) * H, sx = x + w * d.s[0] / 100, sy = y + h * d.s[1] / 100, sw = w * d.s[2] / 100, sh = h * d.s[3] / 100;
            Object.assign(devs[i].style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
            Object.assign(screens[i].style, { left: sx + 'px', top: sy + 'px', width: sw + 'px', height: sh + 'px' });
            devs[i].style.setProperty('--u', sw / 100 + 'px');
            return { x, w, h: sh * d.fit, bottom: sy + sh * (i === 3 ? .99 : .985) };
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
            who.style.transform = `translate3d(${(W * .5).toFixed(1)}px,${(y - h + step).toFixed(1)}px,0) translateX(-50%)`;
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
