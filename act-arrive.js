/* Why on site: walk up to the terminal. Questions appear in the space, setup steps fall away,
   she answers, the screen explains, and every question is kept. */
import { actor } from './clip.js?v=1';
import { createAct, captions, show, boxIn, seg, band, lerp, clamp, easeOut, reduceMotion, compact } from './act-core.js?v=4';

const section = document.getElementById('pain');
if (section) {
    const $ = s => section.querySelector(s), $$ = s => [...section.querySelectorAll(s)];
    const stage = $('.act-stage'), bg = $('.ar-bg'), tm = $('.tm'), hello = $('.tm-hello');
    const asks = $$('.ar-ask'), olds = $$('.ar-old li'), cards = $$('.ar-card'), count = $('.ar-count'), num = $('.ar-count b');
    const caption = captions(section, [[0, .19], [.2, .4], [.41, .59], [.6, .79], [.8, 1]]);
    const her = actor($('.tm-her'));
    let W = 0, H = 0, m = { asks: [], cards: [] }, last = -1;
    const VX = .5, VY = .53; // vanishing point of the concourse photo

    createAct(section, {
        resize(w, h) { W = w; H = h; m = { tm: boxIn(stage, tm), asks: asks.map(e => boxIn(stage, e)), cards: cards.map(e => boxIn(stage, e)) }; },
        frame(p, dt, t) {
            caption(p);
            if (p > .42 && p < .6) her.play('kiko-hello'); else if (p > .62 && p < .79) her.play('kiko-right'); else her.rest();
            const small = compact.matches, walk = seg(p, .02, .43, x => 1 - Math.pow(1 - x, 1.7)), zoom = lerp(1, 2.05, walk), bob = reduceMotion.matches ? 0 : Math.sin(walk * 34) * 3 * (1 - walk);
            bg.style.transform = `translate3d(0,${bob.toFixed(2)}px,0) scale(${zoom.toFixed(4)})`;
            bg.style.filter = `brightness(${lerp(.92, .34, seg(p, .2, .46)).toFixed(3)}) blur(${(seg(p, .3, .46) * (small ? 3 : 7)).toFixed(1)}px)`;

            // the terminal starts far down the hall, standing on the floor
            const far = small ? .3 : .17, s = lerp(far, 1, walk), c = m.tm;
            const x0 = W * VX - c.cx, y0 = H * (VY + .075) - (c.y + c.h);
            show(tm, 1, `translate3d(${lerp(x0, 0, walk).toFixed(1)}px,${(lerp(y0, 0, walk) + bob).toFixed(1)}px,0) perspective(1600px) rotateY(${(-9 * seg(p, .2, .43)).toFixed(2)}deg) scale(${s.toFixed(4)})`);

            asks.forEach((el, i) => {
                const b = m.asks[i], v = seg(p, i * .013, .03 + i * .013, easeOut), away = seg(p, .17, .27), home = seg(p, .8 + i * .009, .87 + i * .009);
                const dx = clamp(b.cx + (b.cx - W * VX) * (zoom - 1) * .9, b.w / 2 + 14, W - b.w / 2 - 14) - b.cx, dy = clamp(b.cy + (b.cy - H * VY) * (zoom - 1) * .9, 112, H - 40) - b.cy, fl = reduceMotion.matches ? 0 : Math.sin(t * .8 + i * 1.9) * 5;
                if (p < .5) show(el, v * (1 - away), `translate3d(${dx.toFixed(1)}px,${(dy + fl).toFixed(1)}px,0) scale(${lerp(.7, 1, v).toFixed(3)})`);
                else show(el, band(p, .775 + i * .009, .8 + i * .009, .85 + i * .009, .875 + i * .009), `translate3d(${((m.tm.cx - b.cx) * home).toFixed(1)}px,${((m.tm.y + m.tm.h * .4 - b.cy) * home).toFixed(1)}px,0) scale(${(1 - home * .75).toFixed(3)})`);
            });
            olds.forEach((el, i) => {
                const inn = seg(p, .205 + i * .012, .235 + i * .012, easeOut), cut = seg(p, .255 + i * .022, .285 + i * .022), drop = seg(p, .295 + i * .022, .36 + i * .022, x => x * x);
                el.style.setProperty('--cut', cut.toFixed(3));
                show(el, inn * (1 - drop), `translate3d(0,${((1 - inn) * 26 + drop * 240).toFixed(1)}px,0) rotate(${(drop * (i % 2 ? 16 : -13)).toFixed(1)}deg)`);
            });
            show(hello, band(p, .42, .45, .6, .63));
            cards.forEach((el, i) => {
                const b = m.cards[i], v = seg(p, .61 + i * .022, .68 + i * .022, easeOut), out = seg(p, .785, .83);
                const fx = m.tm.cx - b.cx, fy = m.tm.y + m.tm.h * .5 - b.cy, k = 1 - v + out;
                show(el, v * (1 - out), small ? `translate3d(${(fx * k).toFixed(1)}px,${(fy * k).toFixed(1)}px,0) scale(${(1 - k * .7).toFixed(3)})`
                    : `perspective(1400px) translate3d(${(fx * k).toFixed(1)}px,${(fy * k).toFixed(1)}px,0) rotateY(${lerp(0, 11, v).toFixed(1)}deg) scale(${(1 - k * .7).toFixed(3)})`);
            });
            show(count, seg(p, .84, .88));
            const n = Math.round(561 * seg(p, .84, .95, x => 1 - Math.pow(1 - x, 2)));
            if (n !== last) { last = n; num.textContent = n; }
        }
    });
}
