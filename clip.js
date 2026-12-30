/* Transparent character clips.
   Each file in assets/clips/ holds the colour (already multiplied by alpha) on the left half and the matte on the right,
   so one plain H.264 file works in every browser. A single hidden WebGL canvas joins the halves and every on-page
   <canvas> receives a copy, which keeps the page at one GL context however many people are on it.

   <canvas data-clip="kiko-idle"></canvas>            loops by itself while on screen
   const her = actor(canvas); her.play('kiko-route')  plays once, then returns to the idle clip

   The site is silent: the files have no sound track.
   Clips with words exist once per language: kiko-route (Mandarin), kiko-route-hk (Cantonese), kiko-route-en. Pages always use the
   plain name; the file follows the language of the page, also when the visitor changes it while the clip is on.          */
const V = '3', still = matchMedia('(prefers-reduced-motion: reduce)');
const SPOKEN = new Set(['kiko-route', 'kiko-phone', 'kiko-parking', 'kiko-close', 'hero-kiko', 'mike-gov', 'mike-bank']);
export const langTail = () => ({ 'zh-HK': '-hk', en: '-en' })[document.documentElement.dataset.lang] || '';
export const clipURL = n => `assets/clips/${n}${SPOKEN.has(n) ? langTail() : ''}.mp4?v=${V}`;
const CROP = [.1, .07, .8, .885]; // the figure's box inside the 9:16 frame, so the canvas is as tall as the person
let G;

export function program(gl, frag) {
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, 'attribute vec2 a; varying vec2 v; void main(){ v=a*.5+.5; v.y=1.-v.y; gl_Position=vec4(a,0.,1.); }')); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, frag)); gl.linkProgram(p); gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); gl.useProgram(p); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); return p;
}
export function texture(gl, unit) {
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return t;
}
function shared() {
    if (G !== undefined) return G;
    const c = document.createElement('canvas'), gl = c.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false, preserveDrawingBuffer: true });
    if (!gl) return G = null;
    const p = program(gl, `precision mediump float; varying vec2 v; uniform sampler2D A,B; uniform vec4 r; uniform float k; uniform float px;
        vec4 at(sampler2D t, vec2 u){ float x=clamp(u.x,px,1.-px)*.5; float a=clamp((texture2D(t,vec2(x+.5,u.y)).r-.02)*1.035,0.,1.); return vec4(min(texture2D(t,vec2(x,u.y)).rgb,vec3(a)),a); }
        void main(){ vec2 u=r.xy+v*r.zw; vec4 a=at(A,u); gl_FragColor=k<.001?a:mix(a,at(B,u),k); }`);
    const u = n => gl.getUniformLocation(p, n); const t = [texture(gl, 0), texture(gl, 1)]; gl.uniform1i(u('A'), 0); gl.uniform1i(u('B'), 1);
    return G = { c, gl, t, r: u('r'), k: u('k'), px: u('px') };
}

export function makeVideo(src, loop) {
    const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.loop = !!loop; v.preload = 'auto'; v.disablePictureInPicture = true; v.src = src; return v;
}

export function actor(canvas, { idle = canvas.dataset.clip || 'kiko-idle', crop = canvas.dataset.crop ? canvas.dataset.crop.split(',').map(Number) : CROP, res = +canvas.dataset.res || 0, auto = true } = {}) {
    const ctx = canvas.getContext('2d'), store = new Map(); let now = null, old = null, mix = 1, on = false, live = true, raf = 0, last = 0, seen = -1, near = false, want = idle, done = null, asked = false; // asked: started by a click, so it moves even with reduced motion
    const over = () => { const f = done; done = null; if (f) f(); };
    // data-ar: width / height of the picture in the file; the drawing size follows the size on screen, up to the 1360 lines of the source
    const ratio = +canvas.dataset.ar || (canvas.dataset.wide ? 16 / 9 : 9 / 16); if (!res) { const h = canvas.clientHeight * Math.min(2, devicePixelRatio || 1); res = h > 60 ? Math.round(Math.min(1360, Math.max(480, h * 1.1))) : 1360; }
    canvas.height = res; canvas.width = Math.round(res * crop[2] / crop[3] * ratio);
    const poster = new Image(); poster.decoding = 'async';
    const showPoster = n => { poster.onload = () => { if (seen < 0) { ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.drawImage(poster, crop[0] * poster.width, crop[1] * poster.height, crop[2] * poster.width, crop[3] * poster.height, 0, 0, canvas.width, canvas.height); canvas.classList.add('is-ready'); } }; poster.src = `assets/clips/${n}.webp?v=${V}`; };
    const get = n => { if (!store.has(n)) { const v = makeVideo(clipURL(n), n === idle); v.addEventListener('ended', () => { if (now && now.v === v) { swap(idle); over(); } }); store.set(n, { n, v }); } return store.get(n); };
    const upload = (i, v) => { const { gl, t } = G; gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t[i]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, v); };
    const draw = () => {
        const g = shared(), a = now && now.v; if (!g || !a || a.readyState < 2) return;
        const fade = old && mix < 1 && old.v.readyState > 1; if (!fade && a.currentTime === seen) return; seen = a.currentTime;
        const { gl, c } = g, w = canvas.width, h = canvas.height; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } gl.viewport(0, 0, w, h);
        upload(0, fade ? old.v : a); if (fade) upload(1, a); gl.uniform4f(g.r, ...crop); gl.uniform1f(g.k, fade ? mix : 0); gl.uniform1f(g.px, 1.5 / (a.videoWidth / 2 || 864)); gl.drawArrays(gl.TRIANGLES, 0, 3);
        ctx.clearRect(0, 0, w, h); ctx.drawImage(c, 0, 0); canvas.classList.add('is-ready');
    };
    const tick = t => { raf = 0; if (!on || !live || document.hidden) return; const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; if (old) { mix = Math.min(1, mix + dt / .24); if (mix >= 1) { old.v.pause(); old = null; } } draw(); raf = requestAnimationFrame(tick); };
    const run = () => { if (!on || !live || document.hidden || still.matches && !asked || !now) return; if (!now.v.ended) now.v.play().catch(() => {}); if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    const halt = () => { if (now) now.v.pause(); };
    function swap(n, { asked: click = false, from = 0 } = {}) {
        want = n; asked = click; const c = get(n); if (now === c) { if (n !== idle || from) c.v.currentTime = from; run(); return c; }
        if (now) { if (old && old !== c && old !== now) old.v.pause(); old = now; mix = now.v.readyState > 1 ? 0 : 1; } now = c; try { c.v.currentTime = from; } catch { /* metadata not loaded yet */ } if (c.v.readyState < 2 && old) { /* still loading, or on its way back to the start: the old clip stays until there is a picture */ now = old; old = null; const go = () => { c.v.removeEventListener('loadeddata', go); c.v.removeEventListener('seeked', go); if (want === n && now !== c) { old = now; mix = 0; now = c; run(); } }; c.v.addEventListener('loadeddata', go); c.v.addEventListener('seeked', go); if (!c.v.readyState) c.v.load(); }
        run(); return c;
    }
    showPoster(idle);
    if (auto) {
        new IntersectionObserver(([e]) => { if (e.isIntersecting && !near && !still.matches) { near = true; swap(want); } }, { rootMargin: '60% 0px' }).observe(canvas);
        new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) run(); else halt(); }).observe(canvas);
        document.addEventListener('visibilitychange', () => document.hidden ? halt() : run());
    }
    addEventListener('site-language-change', () => store.forEach(c => { const u = clipURL(c.n); if (c.v.getAttribute('src') === u) return; c.v.src = u; if (now === c) { seen = -1; run(); } }));
    return {
        canvas,
        /* play once and come back to idle; calling again with the same name while it plays does nothing. onend runs when it has finished or something else takes over; asked: a click started it */
        play(n, o = {}) { if (still.matches && !o.asked) return; if (want === n && !o.restart) return; over(); get(idle); /* ready for the way back */ done = o.onend || null; if (o.asked && still.matches) near = true; swap(n, o); },
        rest() { if (want !== idle) { over(); swap(idle); } },
        /* clip: what was asked for; playing: what is on screen, which is still the old clip while the new one loads */
        get clip() { return want; }, get playing() { return now ? now.n : ''; }, get time() { return now ? now.v.currentTime : 0; }, get video() { return now && now.v; },
        warm(...names) { names.forEach(get); },
        live(v) { if (live === v) return; live = v; v ? run() : halt(); },
        base(n, sync) { const t = sync && now ? now.v.currentTime : 0; idle = n; get(n).v.loop = true; if (near) swap(n, { from: t }); else { want = n; showPoster(n); } }
    };
}
document.querySelectorAll('canvas[data-clip]').forEach(c => { if (!c.dataset.manual) actor(c); });
