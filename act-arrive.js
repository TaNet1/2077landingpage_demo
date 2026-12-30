/* Why on site: walk through the mall up to the terminal. The walk is a rendered camera move, one image per step,
   and recordings of the real client are mapped onto the rendered screen, so they share its perspective in every frame. */
import { reel } from './real.js?v=4';
import { createAct, captions, show, boxIn, seg, band, lerp, clamp, easeOut, soon, reduceMotion, compact } from './act-core.js?v=5';

/* CSS matrix3d that maps a w x h box onto four points (tl, tr, br, bl) */
function quadMatrix(w, h, [a, b, c, d]) {
    const dx1 = b[0] - c[0], dx2 = d[0] - c[0], dx3 = a[0] - b[0] + c[0] - d[0], dy1 = b[1] - c[1], dy2 = d[1] - c[1], dy3 = a[1] - b[1] + c[1] - d[1], q = dx1 * dy2 - dx2 * dy1;
    const g = (dx3 * dy2 - dx2 * dy3) / q, k = (dx1 * dy3 - dx3 * dy1) / q;
    return `matrix3d(${[(b[0] - a[0] + g * b[0]) / w, (b[1] - a[1] + g * b[1]) / w, 0, g / w, (d[0] - a[0] + k * d[0]) / h, (d[1] - a[1] + k * d[1]) / h, 0, k / h, 0, 0, 1, 0, a[0], a[1], 0, 1].map(v => +v.toFixed(8)).join(',')})`;
}

const section = document.getElementById('pain');
if (section) {
    const $ = s => section.querySelector(s), $$ = s => [...section.querySelectorAll(s)];
    const stage = $('.act-stage'), canvas = $('.ar-cv'), ctx = canvas.getContext('2d'), glass = $('.ar-scr'), veil = $('.ar-veil'), said = [...$('.ar-say').children];
    const asks = $$('.ar-ask'), olds = $$('.ar-old li'), cards = $$('.ar-card'), count = $('.ar-count'), num = $('.ar-count b');
    const caption = captions(section, [[0, .19], [.2, .4], [.41, .59], [.6, .79], [.8, 1]]);
    const N = 72, FW = 1600, FH = 900, frames = new Array(N), screen = reel(glass);
    let W = 0, H = 0, D = 1, m = { asks: [], cards: [] }, last = -1, quad = null, drawn = '', V = { s: 1, x: 0, y: 0 }, tm = { cx: 0, cy: 0 };

    async function load() {
        quad = await (await fetch('assets/walk/quad.json?v=1')).json();
        const order = [...new Set([0, 71, 36, 18, 54, 9, 27, 45, 63, ...Array.from({ length: N }, (_, i) => i)])]; let next = 0;
        const pull = async () => { while (next < order.length) { const i = order[next++], im = new Image(); im.decoding = 'async'; im.src = `assets/walk/${String(i).padStart(3, '0')}.webp?v=1`; try { await im.decode(); frames[i] = im; drawn = ''; } catch { /* a missing step is covered by its neighbour */ } } };
        await Promise.all([pull(), pull(), pull(), pull()]);
    }
    const nearest = i => { for (let k = 0; k < N; k++) { if (frames[i - k]) return i - k; if (frames[i + k]) return i + k; } return -1; };
    const place = i => { // wide screens fill the stage; phones keep the machine centred under the caption
        const small = compact.matches, b = quad[i].b, mid = (b[0][0] + b[1][0]) / 2, end = quad[N - 1].b, s = small ? Math.max(W / FW, H * .84 / FH) : Math.max(W / FW, H / FH);
        const x = small ? clamp(W * .5 - mid * FW * s, W - FW * s, 0) : (W - FW * s) * clamp((end[0][0] + end[1][0]) / 2, 0, 1), y = small ? H - FH * s : (H - FH * s) * .5; return { s, x, y };
    };
    const px = ([u, v]) => [V.x + u * FW * V.s, V.y + v * FH * V.s];

    createAct(section, {
        resize(w, h) { W = w; H = h; D = Math.min(1.5, devicePixelRatio || 1); canvas.width = W * D; canvas.height = H * D; drawn = ''; m = { asks: asks.map(e => boxIn(stage, e)), cards: cards.map(e => boxIn(stage, e)) }; },
        frame(p, dt, t) {
            caption(p);
            const small = compact.matches, still = reduceMotion.matches, walk = still ? (p < .1 ? 0 : 1) : clamp((p - .012) / .4), i = Math.round(walk * (N - 1));
            if (p > .405 && p < .6) screen.show(document.documentElement.dataset.lang === 'zh-CN' ? 'hours' : 'toilet', { ask: true }); else if (p >= .6 && p < .79) screen.show('route', { ask: true, hold: true }); else screen.show('idle'); // the opening hours are only recorded in Mandarin
            if (quad) {
                const n = nearest(i); V = place(n < 0 ? i : n); const key = n + ':' + W + ':' + H;
                if (n >= 0 && key !== drawn) { drawn = key; ctx.setTransform(D, 0, 0, D, 0, 0); ctx.clearRect(0, 0, W, H); ctx.drawImage(frames[n], V.x, V.y, FW * V.s, FH * V.s); }
                if (n >= 0) { glass.style.transform = quadMatrix(540, 960, quad[n].s.map(px)); glass.style.visibility = 'visible'; }
                const e = quad[N - 1].b.map(px); tm = { cx: (e[0][0] + e[1][0]) / 2, y: e[0][1], h: e[2][1] - e[0][1] };
            }
            veil.style.opacity = lerp(small ? .9 : .5, 1, seg(p, .16, .28)).toFixed(3);

            const zoom = lerp(1, 1.9, walk);
            asks.forEach((el, k) => {
                const b = m.asks[k], v = seg(p, k * .013, .03 + k * .013, easeOut), away = seg(p, .17, .27), home = seg(p, .8 + k * .009, .87 + k * .009);
                const dx = clamp(b.cx + (b.cx - W * .5) * (zoom - 1) * .9, b.w / 2 + 14, W - b.w / 2 - 14) - b.cx, dy = clamp(b.cy + (b.cy - H * .53) * (zoom - 1) * .9, 112, H - 40) - b.cy, fl = still ? 0 : Math.sin(t * .8 + k * 1.9) * 5;
                if (p < .5) show(el, v * (1 - away), `translate3d(${dx.toFixed(1)}px,${(dy + fl).toFixed(1)}px,0) scale(${lerp(.7, 1, v).toFixed(3)})`);
                else show(el, band(p, .775 + k * .009, .8 + k * .009, .85 + k * .009, .875 + k * .009), `translate3d(${((tm.cx - b.cx) * home).toFixed(1)}px,${((tm.y + tm.h * .4 - b.cy) * home).toFixed(1)}px,0) scale(${(1 - home * .75).toFixed(3)})`);
            });
            olds.forEach((el, k) => {
                const inn = seg(p, .205 + k * .012, .235 + k * .012, easeOut), cut = seg(p, .255 + k * .022, .285 + k * .022), drop = seg(p, .295 + k * .022, .36 + k * .022, x => x * x);
                el.style.setProperty('--cut', cut.toFixed(3));
                show(el, inn * (1 - drop), `translate3d(0,${((1 - inn) * 26 + drop * 240).toFixed(1)}px,0) rotate(${(drop * (k % 2 ? 16 : -13)).toFixed(1)}deg)`);
            });
            said.forEach((el, k) => { const v = band(p, .425 + k * .03, .455 + k * .03, .575, .6); show(el, v, `translate3d(0,${((1 - v) * 24).toFixed(1)}px,0)`); });
            cards.forEach((el, k) => {
                const b = m.cards[k], v = seg(p, .61 + k * .022, .68 + k * .022, easeOut), out = seg(p, .785, .83), fx = tm.cx - b.cx, fy = tm.y + tm.h * .5 - b.cy, q = 1 - v + out;
                show(el, v * (1 - out), small ? `translate3d(${(fx * q).toFixed(1)}px,${(fy * q).toFixed(1)}px,0) scale(${(1 - q * .7).toFixed(3)})`
                    : `perspective(1400px) translate3d(${(fx * q).toFixed(1)}px,${(fy * q).toFixed(1)}px,0) rotateY(${lerp(0, 11, v).toFixed(1)}deg) scale(${(1 - q * .7).toFixed(3)})`);
            });
            show(count, seg(p, .84, .88));
            const n = Math.round(561 * seg(p, .84, .95, x => 1 - Math.pow(1 - x, 2)));
            if (n !== last) { last = n; num.textContent = n; }
        }
    });
    new IntersectionObserver(([e]) => screen.live(e.isIntersecting)).observe(stage);
    soon(section, () => load().catch(() => section.classList.add('no-3d')), '120% 0px');
}
