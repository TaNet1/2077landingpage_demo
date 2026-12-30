/* Act 1 · 听懂你: noise -> one voice -> three needs -> one answer -> eleven languages */
import { reel } from './real.js?v=4';
import { createAct, captions, show, boxIn, seg, band, lerp, clamp, ease, easeOut, reduceMotion, compact } from './act-core.js?v=5';

const section = document.getElementById('actListen');
if (section) {
    const $ = s => section.querySelector(s), $$ = s => [...section.querySelectorAll(s)];
    const canvas = $('.al-field'), ctx = canvas.getContext('2d');
    const said = $('.al-said'), parts = $$('.al-said span'), tokens = $$('.al-token');
    const ambient = $$('.al-ambient span'), terminal = $('.tm'), page = $('.al-page'), marks = $$('.al-page i');
    const drum = $('.al-drum'), langs = $$('.al-drum li'), langPick = $$('.al-pick button');
    const caption = captions(section, [[0, .15], [.16, .34], [.35, .56], [.57, .73], [.74, 1]]);
    const screen = reel($('.tm-screen'));
    let W = 0, H = 0, D = 1, m = {}, drumPos = 0, chosen = -1;

    // Each line is one sound in the room. Fixed seeds keep the field stable between visits.
    const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(2077);
    const LINES = Array.from({ length: 44 }, (_, i) => ({
        y: (i + .5) / 44 + (rnd() - .5) * .02, a: .35 + rnd() * .95, f1: 2 + rnd() * 5, f2: 9 + rnd() * 17,
        s1: (rnd() - .5) * 1.7, s2: (rnd() - .5) * 3.4, ph: rnd() * 6.28, hue: rnd()
    }));

    const stage = $('.act-stage'), box = el => boxIn(stage, el);
    // The first language on show is the one the visitor is reading.
    const order = () => { const first = { 'zh-HK': 1, en: 2 }[document.documentElement.dataset.lang] || 0; return langs.map((_, i) => (i + first) % langs.length); };
    let slots = order();
    window.addEventListener('site-language-change', () => { slots = order(); lastLang = -1; });
    function resize(w, h) {
        W = w; H = h; D = Math.min(1.5, devicePixelRatio || 1);
        canvas.width = W * D; canvas.height = H * D;
        page.style.height = page.style.top = ''; if (!compact.matches) { /* the opened page sits below the text, never on it */ const cap = $('.act-cap'), y = cap.offsetTop + cap.children[3].offsetHeight + H * .03, ph = Math.min(page.offsetHeight, H * .96 - y); page.style.height = ph + 'px'; page.style.top = Math.max(H * .55, y + ph / 2) + 'px'; }
        m = { said: box(said), parts: parts.map(box), tokens: tokens.map(box), tm: box(terminal), drum: box(drum), page: box(page), marks: marks.map(box) };
        const gap = H * .026, y0 = Math.min(Math.max(H * .5, m.said.y + m.said.h + gap), H * .95 - m.tokens.reduce((s, k) => s + k.h + gap, -gap)); m.stack = m.tokens.map((k, i) => ({ x: m.said.x, cy: y0 + i * (k.h + gap) + k.h / 2 })); // where the three needs line up beside the page
    }

    function path(points, from = 0, to = 1) { // partial cubic from [x0,y0,x1,y1,x2,y2,x3,y3]
        const [x0, y0, x1, y1, x2, y2, x3, y3] = points, n = 36;
        ctx.beginPath();
        for (let i = 0; i <= n; i++) {
            const t = lerp(from, to, i / n), u = 1 - t;
            const x = u * u * u * x0 + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3;
            const y = u * u * u * y0 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3;
            i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
    }
    function glow(color, alpha, width = 2) {
        ctx.strokeStyle = color; ctx.lineCap = 'round';
        [[width * 7, .07], [width * 3, .16], [width, 1]].forEach(([w, a]) => { ctx.globalAlpha = alpha * a; ctx.lineWidth = w; ctx.stroke(); });
    }

    function draw(p, t) {
        ctx.setTransform(D, 0, 0, D, 0, 0);
        ctx.globalAlpha = 1; ctx.clearRect(0, 0, W, H);
        ctx.globalCompositeOperation = 'multiply';
        const small = compact.matches;
        const focus = seg(p, .14, .27), gone = seg(p, .3, .42), time = reduceMotion.matches ? 3 : t;
        const midY = m.said.y + m.said.h + (small ? 20 : 34);

        // the room
        if (gone < 1) LINES.forEach((l, i) => {
            const amp = (small ? 15 : 25) * l.a * (1 - focus * .95), step = small ? 5 : 6;
            ctx.beginPath();
            for (let x = -10; x <= W + 10; x += step) {
                const u = x / W, swell = .35 + .65 * Math.abs(Math.sin(u * l.f1 + time * l.s1 * .55 + l.ph));
                const y = l.y * H + amp * swell * (Math.sin(u * l.f2 * 4 + time * l.s2 * 2 + l.ph) + .5 * Math.sin(u * l.f2 * 9.3 - time * l.s2 * 3.1));
                x < 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
            }
            ctx.strokeStyle = l.hue > .72 ? '#9d7bff' : l.hue > .45 ? '#8fb2ee' : '#c3b8dc';
            ctx.globalAlpha = (.3 + l.a * .45) * (1 - focus * .86) * (1 - gone);
            ctx.lineWidth = 1.1; ctx.stroke();
        });

        // your voice
        const talk = seg(p, .19, .33, x => x), alive = seg(p, .13, .22) * (1 - seg(p, .56, .66));
        if (alive > .01) {
            const x0 = lerp(-20, m.said.x, seg(p, .17, .3)), x1 = small ? lerp(W + 20, m.said.x + m.said.w, seg(p, .17, .3)) : lerp(W + 20, m.tm.x + 8, seg(p, .15, .24));
            const speaking = lerp(.16, 1, band(p, .15, .22, .34, .42)), g = ctx.createLinearGradient(x0, 0, x1, 0);
            g.addColorStop(0, '#7000ff'); g.addColorStop(.55, '#ec00fa'); g.addColorStop(1, '#ff4fc4');
            ctx.beginPath();
            for (let x = x0; x <= x1; x += 4) {
                const u = (x - x0) / (x1 - x0), near = Math.exp(-Math.pow((u - talk * (small ? 1 : m.said.w / (x1 - x0))) * 5, 2));
                const env = Math.sin(Math.PI * clamp(u)) * (.25 + .95 * near) * speaking;
                const y = midY + (small ? 17 : 30) * env * (Math.sin(u * 58 - time * 7) * .7 + Math.sin(u * 117 + time * 11) * .45);
                x === x0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
            }
            glow(g, alive, 2.4);
        }

        // one sentence splits into three needs, then the needs converge on her
        const split = seg(p, .37, .48), join = seg(p, .56, .66);
        const colors = ['#8a4dff', '#d42bff', '#ff4fae'];
        const stacked = m.tokens[1].y > m.tokens[0].y + 10; // cards in a column: lines run down their left edge
        m.tokens.forEach((k, i) => {
            const s = m.parts[i];
            if (split > 0 && join < .4) {
                const sx = stacked ? k.x : clamp(s.cx, m.said.x, m.said.x + m.said.w), ey = stacked ? k.cy : k.y;
                path([sx, midY, sx, midY + 50, stacked ? k.x - 14 : k.cx, ey - 60, stacked ? k.x : k.cx, ey], 0, split);
                glow(colors[i], .85 * (1 - join * 2.5), 1.8);
            }
            if (!small && p > .62) { // a line from each need to its answer on the page
                const d = seg(p, .628 + i * .014, .655 + i * .014), o = 1 - seg(p, .705, .73), q = m.stack[i], b = m.marks[i], x0 = q.x + k.w, x1 = b.x, y1 = b.cy - m.page.h / 2;
                if (d > 0 && o > 0) { path([x0, q.cy, lerp(x0, x1, .5), q.cy, lerp(x0, x1, .5), y1, x1, y1], 0, d); glow(colors[i], o, 2.6); }
            }
        });

        // the line that carries every language
        const lang = seg(p, .745, .785);
        if (lang > .01) {
            const y = m.drum.cy + (small ? 64 : 70), x0 = m.drum.x, x1 = small ? m.drum.x + m.drum.w : m.tm.x + 4;
            const g = ctx.createLinearGradient(x0, 0, x1, 0);
            g.addColorStop(0, 'rgba(112,0,255,.2)'); g.addColorStop(.5, '#ec00fa'); g.addColorStop(1, '#ff4fc4');
            ctx.beginPath();
            const pace = 26 + 22 * Math.sin(Math.round(drumPos) * 2.4); // every language has its own rhythm
            for (let x = x0; x <= lerp(x0, x1, lang); x += 4) {
                const u = (x - x0) / (x1 - x0);
                const yy = y + 13 * Math.sin(Math.PI * u) * (Math.sin(u * pace - time * 6) + .5 * Math.sin(u * pace * 2.3 + time * 8));
                x === x0 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy);
            }
            glow(g, lang, 2.2);
        }
        ctx.globalCompositeOperation = 'source-over';
    }

    langPick.forEach((b, i) => b.addEventListener('click', () => { chosen = chosen === i ? -1 : i; }));
    let lastLang = -1;
    function frame(p, dt, t) {
        caption(p);
        const small = compact.matches, hush = seg(p, .13, .25);
        ambient.forEach((el, i) => {
            const drift = reduceMotion.matches ? 0 : Math.sin(t * (.35 + i % 4 * .13) + i * 1.7) * 9;
            show(el, (1 - hush) * (.34 + (i % 3) * .2), `translate3d(${(drift + hush * (i % 2 ? 60 : -60)).toFixed(1)}px,${(drift * .5).toFixed(1)}px,0) scale(${(1 - hush * .12).toFixed(3)})`);
            el.style.filter = `blur(${(hush * 9).toFixed(1)}px)`;
        });

        const talk = seg(p, .19, .33, x => x), leave = seg(p, small ? .54 : .57, .64);
        show(said, seg(p, .17, .2) * (1 - leave), `translate3d(0,${(-leave * 24).toFixed(1)}px,0)`);
        parts.forEach((el, i) => {
            el.style.setProperty('--r', clamp(talk * 3 - i).toFixed(3));
            el.classList.toggle('is-need', p > .355 + i * .025);
        });
        tokens.forEach((el, i) => {
            const v = seg(p, .42 + i * .025, .5 + i * .025, easeOut), k = m.tokens[i];
            if (small) { const out = seg(p, .565 + i * .012, .64 + i * .012); show(el, v * (1 - out), `translate3d(${((m.tm.cx - k.cx) * out * .75).toFixed(1)}px,${((1 - v) * -46 + (m.tm.y + m.tm.h * .42 - k.cy) * out * .75).toFixed(1)}px,0) scale(${(lerp(.86, 1, v) * (1 - out * .62)).toFixed(3)})`); return; }
            const go = seg(p, .555 + i * .01, .615 + i * .01), out = seg(p, .715, .745), q = m.stack[i];
            show(el, v * (1 - out), `translate3d(${((q.x - k.x) * go).toFixed(1)}px,${((1 - v) * -46 + (q.cy - k.cy) * go - out * 20).toFixed(1)}px,0) scale(${lerp(.86, 1, v).toFixed(3)})`);
        });
        // every need is answered somewhere on the page she opens
        const open = small ? 0 : band(p, .575, .635, .715, .75); show(page, open, `translate3d(${((1 - open) * 60).toFixed(1)}px,-50%,0) scale(${lerp(.94, 1, open).toFixed(4)})`);
        marks.forEach((el, i) => { const o = seg(p, .632 + i * .014, .65 + i * .014, easeOut); el.style.opacity = o.toFixed(3); el.style.transform = `scale(${lerp(1.25, 1, o).toFixed(3)})`; });

        const enter = small ? seg(p, .58, .67, easeOut) : seg(p, .12, .24, easeOut);
        const tuck = small ? seg(p, .73, .77) : 0;
        show(terminal, enter * (1 - tuck), small
            ? `translate3d(0,${((1 - enter) * 120 + tuck * 60).toFixed(1)}px,0)`
            : `perspective(1600px) translate3d(${((1 - enter) * 180).toFixed(1)}px,0,0) rotateY(${lerp(-34, -9, enter).toFixed(2)}deg)`);

        const many = seg(p, .745, .785), inLang = many;
        const auto = clamp((p - .79) / .19) * (langs.length - 1);
        if (p < .77) chosen = -1;
        const row = Math.floor(auto), want = chosen >= 0 ? slots.indexOf(chosen) : row + ease(clamp((auto - row - .3) / .4)); // rests on every language instead of stopping between two
        drumPos += (want - drumPos) * (reduceMotion.matches ? 1 : 1 - Math.exp(-dt * 8));
        show(drum, inLang);
        const gap = small ? 128 : 116;
        langs.forEach((el, i) => {
            const d = slots.indexOf(i) - drumPos, a = Math.abs(d);
            show(el, clamp(1 - a * (d > 0 ? 1.1 : .74)) * (a < .5 ? inLang : many), `translate3d(0,${(d * gap).toFixed(1)}px,0) scale(${(1 - Math.min(a, 1.4) * .12).toFixed(3)})`);
            el.style.filter = a > .5 ? `blur(${Math.min(3, (a - .5) * 2.4).toFixed(1)}px)` : 'none';
        });
        const active = slots[Math.round(drumPos)];
        if (active !== lastLang) {
            lastLang = active;
            langPick.forEach((b, i) => { b.classList.toggle('is-on', i === active); b.setAttribute('aria-pressed', String(i === active)); });
        }
        show($('.al-pick'), many);
        if (p > .57) screen.show('route', { ask: true, hold: true }); else screen.show('idle');
        draw(p, t);
    }
    new IntersectionObserver(([e]) => screen.live(e.isIntersecting)).observe(stage);
    createAct(section, { frame, resize });
}
