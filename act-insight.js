/* Learning: 561 real questions, one dot each, settle into the hours they were asked. */
import { createAct, captions, show, seg, lerp, clamp, easeOut, reduceMotion, compact } from './act-core.js?v=5';

const section = document.getElementById('insight');
if (section) {
    const $ = s => section.querySelector(s), $$ = s => [...section.querySelectorAll(s)];
    const stage = $('.act-stage'), canvas = $('.in-field'), ctx = canvas.getContext('2d');
    const words = $$('.in-words li'), list = $('.in-words'), tips = $$('.in-tips li'), report = $('.in-report'), tr = s => window.__i18nTr ? window.__i18nTr(s) : s;
    const HOURS = [5, 24, 39, 16, 43, 53, 66, 84, 52, 47, 54, 44, 31, 3], FIRST = 9; // 09:00 to 23:00, from the operations report
    const caption = captions(section, [[0, .2], [.21, .47], [.48, .73], [.74, 1]]);
    const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(561);
    const dots = []; HOURS.forEach((n, h) => { for (let i = 0; i < n; i++) dots.push({ h, i, x: rnd(), y: rnd(), d: rnd(), s: .6 + rnd() * .9 }); });
    const INK = ['#ea00ff', '#c423ff', '#9353ff', '#6f76ff'], NAMES = [['无线网络', .18, .2, 34], ['洗手间', .7, .13, 15], ['礼宾处', .47, .46, 12], ['麦当劳', .86, .42, 11], ['停车', .24, .72, 10], ['MARKET PLACE', .62, .78, 6], ['会员', .9, .8, 5]]; // what the questions were about, larger = asked more often
    let W = 0, H = 0, D = 1, u = 1, face = 'sans-serif';

    createAct(section, {
        resize(w, h) { W = w; H = h; u = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16; face = getComputedStyle(document.body).fontFamily; D = Math.min(1.75, devicePixelRatio || 1); canvas.width = W * D; canvas.height = H * D; },
        frame(p, dt, t) {
            caption(p);
            const small = compact.matches, still = reduceMotion.matches, day = 1, sort = seg(p, .17, .36, x => x), hot = seg(p, .35, .42), aside = seg(p, .47, .55), end = seg(p, .7, .75);
            stage.style.setProperty('--day', day.toFixed(3)); stage.classList.toggle('is-day', day > .5);
            const X0 = small ? W * .07 : lerp(W * .4, W * .5, aside), X1 = small ? W * .93 : W * .955, base = small ? H * .9 : H * .87, cw = (X1 - X0) / HOURS.length, per = small ? 2 : 3, g = Math.min(cw / (per + .9), H * (small ? .44 : .6) / Math.ceil(84 / per)), top = base - Math.ceil(84 / per) * g;
            ctx.setTransform(D, 0, 0, D, 0, 0); ctx.clearRect(0, 0, W, H);
            const fade = 1 - end - (small ? aside : 0) * .95, hotInk = ctx.createLinearGradient(0, top, 0, base); hotInk.addColorStop(0, '#ea00ff'); hotInk.addColorStop(.6, '#c423ff'); hotInk.addColorStop(1, '#6f76ff');
            if (fade > .01) {
                dots.forEach(o => {
                    const k = easeOut(clamp(sort * 1.5 - o.d * .5)), col = o.i % per, row = Math.floor(o.i / per), sway = still ? 0 : Math.sin(t * .6 * o.s + o.x * 20) * 8 * (1 - k);
                    const sx = (small ? .04 : .36) * W + o.x * (small ? .92 : .62) * W + sway, sy = (small ? .32 : .1) * H + ((o.y + (still ? 0 : t * .012 * o.s)) % 1) * H * (small ? .62 : .82);
                    const x = lerp(sx, X0 + o.h * cw + (cw - per * g) / 2 + (col + .5) * g, k), y = lerp(sy, base - (row + .5) * g, k), peak = o.h === 7, r = lerp((1.8 + o.s * 2.3) * u, g * .38, k);
                    ctx.globalAlpha = fade * lerp(.35 + o.s * .4, peak ? 1 : lerp(.9, .3, hot), k);
                    ctx.fillStyle = peak && hot > .02 ? hotInk : INK[Math.min(3, o.y * 4 | 0)];
                    ctx.beginPath(); ctx.arc(x, y, peak ? r * (1 + hot * .12) : r, 0, 6.2832); ctx.fill();
                });
                const lab = seg(p, .32, .37) * fade; ctx.globalAlpha = lab; ctx.fillStyle = '#5b5270'; ctx.textAlign = 'center'; ctx.font = `600 ${small ? 11 : 14 * u}px Sora, sans-serif`;
                HOURS.forEach((n, h) => { if (h % (small ? 3 : 2) === 1) ctx.fillText(`${FIRST + h}:00`, X0 + (h + .5) * cw, base + 26 * u); });
                ctx.globalAlpha = lab * hot; ctx.fillStyle = '#d400f0'; ctx.font = `800 ${small ? 26 : 58 * u}px Sora, sans-serif`; ctx.fillText('84', X0 + 7.5 * cw, top - 16 * u);
                const word = seg(p, .02, .06) * (1 - seg(p, .15, .21)); if (word > .01 && !small) NAMES.forEach(([s, x, y, n], i) => { ctx.globalAlpha = word; ctx.fillStyle = '#1a1230'; ctx.font = `700 ${(17 + n * .75) * u}px ${face}`; ctx.fillText(tr(s), (.4 + x * .55) * W + (still ? 0 : Math.sin(t * .5 + i * 1.7) * 12 * u), (.12 + y * .8) * H + (still ? 0 : Math.cos(t * .4 + i * 2.3) * 9 * u)); });
            }
            show(list, aside * (1 - end));
            words.forEach((el, i) => { const v = seg(p, .5 + i * .018, .57 + i * .018, easeOut); el.style.setProperty('--v', v.toFixed(3)); show(el, v); });
            const r = seg(p, .745, .82, easeOut); show(report, r, small ? '' : `perspective(1800px) translate3d(0,${((1 - r) * H * .12).toFixed(1)}px,0) rotateX(${((1 - r) * 16).toFixed(2)}deg)`);
            tips.forEach((el, i) => { const v = seg(p, .81 + i * .03, .87 + i * .03, easeOut); show(el, v, `translate3d(0,${((1 - v) * 46).toFixed(1)}px,0)`); });
        }
    });
}
