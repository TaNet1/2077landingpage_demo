/* Learning: 561 real questions, one dot each, settle into the hours they were asked. */
import { createAct, captions, show, seg, lerp, clamp, easeOut, reduceMotion, compact } from './act-core.js?v=4';

const section = document.getElementById('insight');
if (section) {
    const $ = s => section.querySelector(s), $$ = s => [...section.querySelectorAll(s)];
    const stage = $('.act-stage'), canvas = $('.in-field'), ctx = canvas.getContext('2d');
    const words = $$('.in-words li'), list = $('.in-words'), tips = $$('.in-tips li');
    const HOURS = [5, 24, 39, 16, 43, 53, 66, 84, 52, 47, 54, 44, 31, 3], FIRST = 9; // 09:00 to 23:00, from the operations report
    const caption = captions(section, [[0, .2], [.21, .47], [.48, .73], [.74, 1]]);
    const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(561);
    const dots = []; HOURS.forEach((n, h) => { for (let i = 0; i < n; i++) dots.push({ h, i, x: rnd(), y: rnd(), d: rnd(), s: .6 + rnd() * .9 }); });
    let W = 0, H = 0, D = 1;

    createAct(section, {
        resize(w, h) { W = w; H = h; D = Math.min(1.75, devicePixelRatio || 1); canvas.width = W * D; canvas.height = H * D; },
        frame(p, dt, t) {
            caption(p);
            const small = compact.matches, still = reduceMotion.matches, day = seg(p, .17, .3), sort = seg(p, .17, .36, x => x), hot = seg(p, .35, .42), aside = seg(p, .47, .55), end = seg(p, .73, .8);
            stage.style.setProperty('--day', day.toFixed(3)); stage.classList.toggle('is-day', day > .5);
            const X0 = small ? W * .07 : lerp(W * .42, W * .56, aside), X1 = small ? W * .93 : W * .955, base = small ? H * .9 : H * .84, cw = (X1 - X0) / HOURS.length, per = small ? 2 : 3, g = Math.min(cw / (per + .9), 13.5, H * (small ? .44 : .5) / Math.ceil(84 / per));
            ctx.setTransform(D, 0, 0, D, 0, 0); ctx.clearRect(0, 0, W, H);
            const fade = 1 - end * (small ? 1 : .82) - (small ? aside : 0) * .95;
            if (fade > .01) {
                dots.forEach(o => {
                    const k = easeOut(clamp(sort * 1.5 - o.d * .5)), col = o.i % per, row = Math.floor(o.i / per), sway = still ? 0 : Math.sin(t * .6 * o.s + o.x * 20) * 8 * (1 - k);
                    const sx = (small ? .04 : .36) * W + o.x * (small ? .92 : .62) * W + sway, sy = (small ? .32 : .1) * H + ((o.y + (still ? 0 : t * .012 * o.s)) % 1) * H * (small ? .62 : .82);
                    const x = lerp(sx, X0 + o.h * cw + (cw - per * g) / 2 + (col + .5) * g, k), y = lerp(sy, base - (row + .5) * g, k), peak = o.h === 7, r = lerp(1.5 + o.s * 1.9, g * .37, k);
                    ctx.globalAlpha = fade * lerp(.4 + o.s * .35, peak ? 1 : lerp(.85, .34, hot), k);
                    ctx.fillStyle = peak && hot > .02 ? '#c400ee' : day > .5 ? '#6f3bff' : '#c9a6ff';
                    ctx.beginPath(); ctx.arc(x, y, peak ? r * (1 + hot * .12) : r, 0, 6.2832); ctx.fill();
                });
                const lab = seg(p, .32, .37) * fade; ctx.globalAlpha = lab; ctx.fillStyle = '#5b5270'; ctx.textAlign = 'center'; ctx.font = `600 ${small ? 11 : 13}px Sora, sans-serif`;
                HOURS.forEach((n, h) => { if (h % (small ? 3 : 2) === 1) ctx.fillText(`${FIRST + h}:00`, X0 + (h + .5) * cw, base + 24); });
                ctx.globalAlpha = lab * hot; ctx.fillStyle = '#a800e0'; ctx.font = `800 ${small ? 24 : 38}px Sora, sans-serif`; ctx.fillText('84', X0 + 7.5 * cw, base - Math.ceil(84 / per) * g - 14);
            }
            show(list, aside * (1 - end));
            words.forEach((el, i) => { const v = seg(p, .5 + i * .018, .57 + i * .018, easeOut); el.style.setProperty('--v', v.toFixed(3)); show(el, v); });
            tips.forEach((el, i) => { const v = seg(p, .77 + i * .035, .84 + i * .035, easeOut); show(el, v, `translate3d(${small ? 0 : ((1 - v) * 90).toFixed(1)}px,${small ? ((1 - v) * 40).toFixed(1) : 0}px,0)`); });
        }
    });
}
