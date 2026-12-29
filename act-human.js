/* Like a person: mesh -> light -> real -> talking -> any role, any brand.
   Mesh, clay and final are three passes of the same UE animation, frame for frame, revealed from the head down. */
import { actor, makeVideo, clipURL, program, texture } from './clip.js?v=1';
import { createAct, captions, show, seg, band, lerp, clamp, easeOut, soon, reduceMotion, compact } from './act-core.js?v=4';

const section = document.getElementById('actHuman');
if (section) {
    const $ = s => section.querySelector(s), $$ = s => [...section.querySelectorAll(s)];
    const canvas = $('.hu-gl'), panel = $('.hu-panel'), cast = $('.hu-cast'), bodies = $$('.hu-cast > canvas, .hu-cast > img');
    const pickers = $('.hu-pick'), roleBtns = $$('[data-role]'), bgBtns = $$('[data-bg]'), mouth = $('.hu-mouth'), bars = $$('.hu-mouth i'), tag = $('.hu-tag'), sound = $('.hu-sound');
    const caption = captions(section, [[0, .21], [.22, .4], [.41, .6], [.61, 1]]);
    const close = actor($('.hu-close')), her = actor(bodies[0]), fur = actor(bodies[1]);
    const CLIP = { kiko: 'kiko-tech', shirt: 'kiko-shirt', suit: 'kiko-suit', mike: 'mike-idle' }, PASS = ['kiko-wire', 'kiko-clay', 'kiko-tech'];
    let W = 0, H = 0, gl = null, mx = 0, tx = 0, chosen = -1, shown = -1, loud = false, playing = false;
    addEventListener('pointermove', e => { tx = (e.clientX / innerWidth - .5) * 2; }, { passive: true });

    function build() {
        const g = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false }); if (!g) return section.classList.add('no-3d');
        const p = program(g, `precision highp float; varying vec2 v; uniform sampler2D A,B,C; uniform vec4 box; uniform float s1,s2,cut,ready;
            vec4 at(sampler2D t, vec2 u){ float a=clamp((texture2D(t,vec2(u.x*.5+.5,u.y)).r-.02)*1.035,0.,1.); return vec4(min(texture2D(t,vec2(u.x*.5,u.y)).rgb,vec3(a)),a); }
            void main(){ vec2 u=(v-box.xy)/box.zw; if(u.x<.002||u.x>.998||u.y<0.||u.y>1.||ready<.5){ gl_FragColor=vec4(0.); return; }
                float y=(u.y-.079)/.87; vec4 w=at(A,u), c=at(B,u), r=at(C,u); float l=dot(w.rgb,vec3(.3,.5,.2));
                vec4 wire=vec4(mix(vec3(.52,.24,1.),vec3(1.,.36,.98),clamp(1.-y*2.4,0.,1.))*l*(.35+dot(c.rgb,vec3(.33))*2.1),max(w.a*.8,l));
                float a1=smoothstep(s1+.004,s1-.004,y), a2=smoothstep(s2+.004,s2-.004,y);
                vec4 o=mix(wire,c,a1); o=mix(o,r,a2);
                float e=(exp(-pow((y-s1)*80.,2.))*step(-.02,s1)*step(s1,1.05)+exp(-pow((y-s2)*80.,2.))*step(-.02,s2)*step(s2,1.05))*max(r.a,w.a);
                o.rgb+=vec3(1.,.35,1.)*e*1.2; o*=1.-smoothstep(cut,cut+.1,v.y); gl_FragColor=o; }`);
        const U = n => g.getUniformLocation(p, n), vids = PASS.map(n => makeVideo(clipURL(n), true)), tex = PASS.map((_, i) => texture(g, i)); ['A', 'B', 'C'].forEach((n, i) => g.uniform1i(U(n), i));
        gl = { g, vids, tex, u: { box: U('box'), s1: U('s1'), s2: U('s2'), cut: U('cut'), ready: U('ready') } }; size();
    }
    function size() { if (!gl || !W) return; const d = Math.min(1.75, devicePixelRatio || 1); canvas.width = W * d; canvas.height = H * d; gl.g.viewport(0, 0, canvas.width, canvas.height); }
    const run = on => { if (!gl || playing === on) return; playing = on; gl.vids.forEach(v => on && !reduceMotion.matches ? v.play().catch(() => {}) : v.pause()); };

    roleBtns.forEach((b, i) => b.addEventListener('click', () => { chosen = i; }));
    bgBtns.forEach(b => b.addEventListener('click', () => { panel.dataset.scene = b.dataset.bg; bgBtns.forEach(x => x.setAttribute('aria-pressed', String(x === b))); }));
    const hush = v => { loud = v; close.sound(v); sound.setAttribute('aria-pressed', String(v)); }; sound.addEventListener('click', () => hush(!loud));
    new IntersectionObserver(([e]) => { if (!e.isIntersecting) { run(false); if (loud) hush(false); } }).observe(section);

    createAct(section, {
        resize(w, h) { W = w; H = h; size(); },
        frame(p, dt, t) {
            caption(p);
            const small = compact.matches, still = reduceMotion.matches, talk = seg(p, .4, .46);
            canvas.style.opacity = (1 - talk).toFixed(3); run(talk < 1);
            if (gl && talk < 1) {
                const { g, vids, tex, u } = gl, base = vids[2], ok = vids.every(v => v.readyState > 1); mx += (tx - mx) * (1 - Math.exp(-dt * 4));
                if (ok) vids.forEach((v, i) => { if (i < 2 && Math.abs(v.currentTime - base.currentTime) > .05 && Math.abs(v.currentTime - base.currentTime) < 5.5) v.currentTime = base.currentTime; g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, tex[i]); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, v); });
                const h = (small ? 1.02 : 1.62) * lerp(1.12, 1, seg(p, 0, .4)), w = h * H / W * 9 / 16, x = (small ? .5 : .7) - (still ? 0 : mx * .012), y = small ? .36 : .1;
                g.uniform4f(u.box, x - w / 2, y - h * .079, w, h); g.uniform1f(u.s1, lerp(-.06, small ? .72 : .6, seg(p, .15, .25, k => k))); g.uniform1f(u.s2, lerp(-.06, small ? .72 : .6, seg(p, .27, .38, k => k))); g.uniform1f(u.cut, .88); g.uniform1f(u.ready, ok ? 1 : 0); g.drawArrays(g.TRIANGLES, 0, 3);
            }
            const open = seg(p, .4, .47, easeOut), change = seg(p, .6, .65), speak = band(p, .44, .48, .59, .62);
            show(panel, open, small ? `translate3d(0,${((1 - open) * 40).toFixed(1)}px,0)` : `perspective(1500px) rotateY(${lerp(-16, -5, open).toFixed(1)}deg) scale(${lerp(.92, 1, open).toFixed(3)})`);
            show(close.canvas, 1 - change); close.live(p > .36 && change < 1); show(cast, change); show(mouth, speak); show(sound, speak); show(tag, 1 - change); if (loud && speak < .1) hush(false);
            bars.forEach((b, i) => { b.style.transform = `scaleY(${(still ? .5 : .16 + .84 * Math.abs(Math.sin(t * (5 + i % 5 * 1.7) + i * 1.3) * Math.sin(t * 2.3 + i * .4))).toFixed(3)})`; });
            show(pickers, seg(p, .63, .68));
            if (p < .62) chosen = -1;
            const now = chosen >= 0 ? chosen : clamp(Math.floor((p - .66) / .32 * roleBtns.length), 0, roleBtns.length - 1); her.live(p > .56);
            if (now !== shown) {
                shown = now; const k = roleBtns[now].dataset.role, n = k === 'panda' ? 1 : k === 'casual' ? 2 : 0; bodies.forEach((b, i) => b.classList.toggle('is-on', i === n)); fur.live(n === 1);
                if (!n) her.base(CLIP[k], k !== 'mike'); // same frame, different clothes
                roleBtns.forEach((b, i) => { b.classList.toggle('is-on', i === now); b.setAttribute('aria-pressed', String(i === now)); });
            }
        }
    });
    soon(section, () => { try { build(); } catch { section.classList.add('no-3d'); } }, '150% 0px');
}
