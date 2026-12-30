/* Getting things done, all with real material: recordings of the client in Olympian City answer eight questions (three in Cantonese and
   English, where the others are not recorded yet) while the page on her screen is
   enlarged beside her -> the same route on the real floor map -> the same route on the phone -> the venue's own systems. */
import { reel, film, pageOf } from './real.js?v=4';
import { createAct, captions, show, boxIn, seg, band, lerp, clamp, easeOut, keys, reduceMotion, compact } from './act-core.js?v=5';

const section = document.getElementById('actServe');
if (section) {
    const $ = s => section.querySelector(s), $$ = s => [...section.querySelectorAll(s)], stage = $('.act-stage');
    const pro = $('.sv-pro'), screen = reel($('.sv-pro .pro-s')), scan = $('.sv-scan'), lens = $('.sv-lens'), glass = lens.firstElementChild, g2 = glass.getContext('2d', { alpha: false }), beam = $('.sv-beam'), ray = $('.sv-beam polygon');
    const mapBox = $('.sv-map'), mapFilm = film(mapBox, 1680, 1120), map = mapFilm.video, credit = $('.sv-credit'), phone = $('.sv-phone'), navFilm = film(phone, 592, 1280), nav = navFilm.video, ask = $('.sv-ask'), note = $('.sv-note'), asks = $$('[data-v]');
    const steps = $$('.sv-steps li'), stepBox = $('.sv-steps'), facts = $$('.sv-facts li'), systems = $$('.sv-s'), wires = $('.sv-wires'), wirePaths = $$('.sv-wires path');
    const code = () => ({ 'zh-HK': 'hk', en: 'en' })[document.documentElement.dataset.lang] || 'zh';
    const A = .4, B = .64, C = .84, caption = captions(section, [[0, A - .005], [A + .005, B - .005], [B + .005, C - .005], [C + .005, 1]]);
    const asked = () => asks.filter(b => b.dataset.only !== 'zh' || code() === 'zh'), order = () => asked().map(b => b.dataset.v), story = () => code() === 'zh' ? ['phone', 'parking', 'bus'] : ['toilet', 'parking', 'route'], STEP = [.8, 1.7, 2.6, 3.3, 6.4];
    let W = 0, H = 0, pw = 0, ph = 0, top = 0, low = 0, zone = -1, sig = '', wired = '';

    /* ---------- which recording is on ---------- */
    const pick = (n, again) => { screen.show(n, { ask: true, again }); asks.forEach(b => { const on = b.dataset.v === n; b.setAttribute('aria-pressed', String(on)); if (on && compact.matches) ask.scrollTo({ left: b.offsetLeft - Math.min(...asked().map(a => a.offsetLeft)), behavior: reduceMotion.matches ? 'auto' : 'smooth' }); }); };
    asks.forEach(b => b.addEventListener('click', () => pick(b.dataset.v, true)));

    /* ---------- the map and the phone exist in each language ---------- */
    const local = (v, base) => (v === map ? mapFilm : navFilm).load(`assets/clips/${base}-${code()}.mp4?v=1`);
    const play = (v, base, on) => { if (on && !v.dataset.on) { v.dataset.on = 1; local(v, base); if (reduceMotion.matches) return; try { v.currentTime = 0; } catch { /* not loaded yet */ } v.play().catch(() => {}); } else if (!on && v.dataset.on) { delete v.dataset.on; v.pause(); } };
    const rest = (v, from) => v.addEventListener('ended', () => { v.currentTime = Math.max(0, v.duration - from); v.play().catch(() => {}); }); // arrive, then keep the arrows moving
    rest(map, 3); rest(nav, 3.6);
    window.addEventListener('site-language-change', () => { for (const [v, b] of [[map, 'map'], [nav, 'nav']]) if (v.getAttribute('src')) { local(v, b); if (v.dataset.on && !reduceMotion.matches) v.play().catch(() => {}); } wired = ''; zone = -1; });
    new IntersectionObserver(([e]) => { if (e.isIntersecting) { local(map, 'map'); local(nav, 'nav'); } }, { rootMargin: '30% 0px' }).observe(stage);
    new IntersectionObserver(([e]) => { screen.live(e.isIntersecting); if (!e.isIntersecting) { for (const v of [map, nav]) { v.pause(); delete v.dataset.on; } } }).observe(stage);

    function wire(cx) { // from every system card to the terminal
        const s = systems.map(el => boxIn(stage, el)), k = [W, H, cx | 0, s[0].w].join(); if (k === wired) return; wired = k; wires.setAttribute('viewBox', `0 0 ${W} ${H}`);
        s.forEach((b, i) => { const x = b.x + b.w, y = b.cy, tx = cx - pw / 2 + pw * .04, ty = H * (.38 + i * .1); wirePaths[i].setAttribute('d', `M${x} ${y} C${lerp(x, tx, .5)} ${y} ${lerp(x, tx, .5)} ${ty} ${tx} ${ty}`); const l = wirePaths[i].getTotalLength(); wirePaths[i].dataset.len = l; wirePaths[i].style.strokeDasharray = l; });
    }

    createAct(section, {
        resize(w, h) { W = w; H = h; pw = pro.offsetWidth; ph = pro.offsetHeight; sig = ''; wired = ''; /* phones: text, then the questions, then the terminal, whatever the length of the text */ const cap = $('.act-cap'), rows = [ask, stepBox, $('.sv-facts'), $('.sv-sys')]; rows.forEach((el, i) => { el.style.top = compact.matches ? cap.offsetTop + cap.children[i].offsetHeight + 16 + 'px' : ''; }); top = ask.offsetTop + ask.offsetHeight + 6; low = rows[3].offsetTop + rows[3].offsetHeight + 14; pro.style.setProperty('--cut', H - top + 'px'); beam.setAttribute('viewBox', `0 0 ${W} ${H}`); },
        frame(p) {
            caption(p); const small = compact.matches;
            /* 1 · eight questions */
            const z = p < A - .02 ? Math.min(2, Math.floor(p / (A - .02) * 3)) : p < C - .03 ? 3 : 4;
            if (z !== zone) { zone = z; if (z < 3) pick(story()[z]); else if (z === 3) screen.show('route', { ask: true, hold: true }); else screen.show('idle'); }
            else if (z < 3 && screen.ready && pageOf(screen.name) && screen.time > pageOf(screen.name).off + 1) { const all = order(); pick(all[(all.indexOf(screen.name) + 1) % all.length]); }
            const first = 1 - seg(p, A - .035, A + .005); show(ask, first); note.style.opacity = first.toFixed(3); ask.style.pointerEvents = first > .6 ? '' : 'none';

            /* the terminal */
            const whole = small && p > B; /* phones: large and cut off at the bottom, later small and complete */ const cx = small ? W * .5 : W * keys(p, [[0, .858], [A - .02, .858], [A + .05, .89], [C - .03, .89], [C + .05, .7]]), tall = Math.min(H * .52, H - low - 26), cy = whole ? low + tall / 2 : small ? top + ph / 2 : H * .535, sc = whole ? tall / ph : small ? 1 : keys(p, [[0, 1], [A - .02, 1], [A + .05, .88], [C - .03, .88], [C + .05, 1]]);
            pro.classList.toggle('is-cut', small && !whole); show(pro, small ? 1 - band(p, A - .02, A + .03, C - .04, C + .01) : 1, `translate3d(${(cx - pw / 2).toFixed(1)}px,${(cy - ph / 2).toFixed(1)}px,0) scale(${sc.toFixed(4)})`);

            /* the page on her screen, enlarged and in step with it */
            const info = pageOf(screen.name), { box, on, off } = info || pageOf('route'), t = screen.time, open = !screen.ready || !info ? 0 : first * Math.min(easeOut(clamp((t - on) / .55)), 1 - clamp((t - off + .3) / .3));
            const v = screen.video, ar = box[2] * 1080 / (box[3] * 1920), lt = top + (.0649 + .8305 * box[1]) * ph - 4, lh = small ? Math.min((W - 32) / ar, H - 48 - lt) : Math.min(H * .74, W * .315 / ar), lw = small ? W - 32 : lh * ar, lx = small ? W / 2 : W * .565, ly = small ? lt + lh / 2 : cy, bh = lw / lh > ar + .01 ? box[2] * 1080 * lh / lw / 1920 : box[3]; /* phones show the top of a long page */ const key = lw.toFixed(0) + lh.toFixed(0);
            if (key !== sig) { sig = key; const d = Math.min(1.5, devicePixelRatio || 1); glass.width = lw * d; glass.height = lh * d; lens.style.width = lw + 'px'; lens.style.height = lh + 'px'; }
            const gx = cx + (.0861 + .8267 * (box[0] + box[2] / 2) - .5) * pw * sc, gy = cy + (.0649 + .8305 * (box[1] + bh / 2) - .5) * ph * sc, gs = .8267 * box[2] * pw * sc / lw; // where the page sits on the terminal
            if (open > .001) g2.drawImage(v, box[0] * v.videoWidth, box[1] * v.videoHeight, box[2] * v.videoWidth, bh * v.videoHeight, 0, 0, glass.width, glass.height);
            const qx = lerp(gx, lx, open), qy = lerp(gy, ly, open), qs = lerp(gs, 1, open);
            show(lens, clamp(open * 3), `translate3d(${(qx - lw / 2).toFixed(1)}px,${(qy - lh / 2).toFixed(1)}px,0) scale(${qs.toFixed(4)})`);
            const px = gx - .8267 * box[2] * pw * sc / 2, py = .8305 * bh * ph * sc / 2; beam.style.opacity = open.toFixed(3);
            if (open > .001) ray.setAttribute('points', `${qx + lw * qs / 2 - 8},${qy - lh * qs / 2 + 10} ${px},${gy - py} ${px},${gy + py} ${qx + lw * qs / 2 - 8},${qy + lh * qs / 2 - 10}`);

            if (map.dataset.on) mapFilm.draw(); if (nav.dataset.on) navFilm.draw();
            /* 2 · the whole floor */
            const m = band(p, A - .01, A + .05, B - .005, B + .045); show(mapBox, m, `translate3d(${((1 - seg(p, A - .01, A + .06, easeOut)) * W * .05).toFixed(1)}px,-50%,0) scale(${lerp(.94, 1, m).toFixed(4)})`); credit.style.opacity = m.toFixed(2); play(map, 'map', p > A + .005 && p < B + .05);
            const mt = map.dataset.on ? (reduceMotion.matches ? 99 : map.currentTime) : p > B ? 99 : 0; show(stepBox, band(p, A + .015, A + .05, B - .025, B + .005)); steps.forEach((el, i) => { const o = mt >= STEP[i]; el.classList.toggle('is-on', o); el.classList.toggle('is-now', o && !(mt >= (STEP[i + 1] || 1e9))); });

            /* 3 · scanned, and on the phone */
            const code3 = band(p, B - .01, B + .02, C - .06, C - .03); scan.style.opacity = code3.toFixed(3);
            const up = seg(p, B + .01, B + .075, easeOut), gone = seg(p, C - .035, C + .015); play(nav, 'nav', p > B + .03 && p < C + .02);
            show(phone, clamp(up * 4) * (1 - gone), small ? `translate3d(-50%,${((1 - up) * H * .7 + gone * 60).toFixed(1)}px,0)` : `translate3d(-50%,${((1 - up) * H * .9 - gone * 70).toFixed(1)}px,0) rotate(${lerp(5, 0, up).toFixed(2)}deg)`);
            facts.forEach((el, i) => { const f = band(p, B + .04 + i * .012, B + .075 + i * .012, C - .03, C); show(el, f, `translate3d(0,${((1 - f) * 26).toFixed(1)}px,0)`); });

            /* 4 · one voice, every system in the venue */
            const live = clamp((p - C - .055) / .09) * systems.length; if (!small && p > C - .02) wire(W * .7);
            systems.forEach((el, i) => {
                const s = seg(p, C + .01 + i * .012, C + .05 + i * .012, easeOut), hot = clamp(live - i); show(el, s, `translate3d(${small ? 0 : ((1 - s) * -50).toFixed(1)}px,${small ? ((1 - s) * 20).toFixed(1) : 0}px,0)`); el.classList.toggle('is-live', hot > .5);
                const l = +wirePaths[i].dataset.len || 1; wirePaths[i].style.strokeDashoffset = (-l * (1 - clamp(hot * 1.6))).toFixed(1); wirePaths[i].style.opacity = hot > 0 ? 1 : 0;
            });
        }
    });
}
