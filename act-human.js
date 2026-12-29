/* Like a person: mesh -> light -> real -> talking -> any role, any brand. */
import { createAct, captions, show, seg, band, lerp, clamp, easeOut, reduceMotion, compact } from './act-core.js?v=3';

const section = document.getElementById('actHuman');
if (section) {
    const $ = s => section.querySelector(s), $$ = s => [...section.querySelectorAll(s)];
    const canvas = $('.hu-gl'), panel = $('.hu-panel'), video = $('.hu-panel video'), cast = $('.hu-cast'), roles = $$('.hu-cast img');
    const pickers = $('.hu-pick'), roleBtns = $$('[data-role]'), bgBtns = $$('[data-bg]'), mouth = $('.hu-mouth'), bars = $$('.hu-mouth i'), tag = $('.hu-tag');
    const caption = captions(section, [[0, .21], [.22, .4], [.41, .6], [.61, 1]]);
    let W = 0, H = 0, gl = null, loading = false, mx = 0, tx = 0, chosen = -1, shown = -1;
    addEventListener('pointermove', e => { tx = (e.clientX / innerWidth - .5) * 2; }, { passive: true });

    async function build() {
        if (gl || loading) return; loading = true;
        const T = await import('./vendor/three.module.min.js');
        const load = u => new T.TextureLoader().loadAsync(u);
        const [map, relief] = await Promise.all([load('assets/avatar-kiko-half.webp'), load('assets/avatar-relief.webp')]);
        map.colorSpace = T.SRGBColorSpace; relief.minFilter = T.LinearFilter; relief.generateMipmaps = false;
        const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
        renderer.setPixelRatio(Math.min(1.75, devicePixelRatio || 1));
        const scene = new T.Scene(), camera = new T.PerspectiveCamera(24, 1, .1, 50), ratio = map.image.width / map.image.height;
        const mat = new T.ShaderMaterial({
            transparent: true, side: T.DoubleSide,
            uniforms: { map: { value: map }, relief: { value: relief }, s1: { value: -.1 }, s2: { value: -.1 }, time: { value: 0 }, lift: { value: 0 }, small: { value: .5 } },
            vertexShader: `uniform sampler2D relief; uniform float lift; varying vec2 vUv; varying vec3 vP; varying mat3 vN;
                void main(){ vUv=uv; vN=normalMatrix; vec3 p=position; p.z += texture2D(relief,uv).r*.62*lift-.3; vec4 v=modelViewMatrix*vec4(p,1.); vP=v.xyz; gl_Position=projectionMatrix*v; }`,
            fragmentShader: `uniform sampler2D map,relief; uniform float s1,s2,time,small; varying vec2 vUv; varying vec3 vP; varying mat3 vN;
                float line(float x,float w){ float f=fwidth(x); return 1.-smoothstep(w*f,(w+1.)*f,abs(fract(x-.5)-.5)); }
                void main(){ vec4 d=texture2D(relief,vUv); if(d.b<.5) discard;
                    vec2 q=vec2(3.2/512.,3.2/1094.); float zx=texture2D(relief,vUv+vec2(q.x,0.)).r-texture2D(relief,vUv-vec2(q.x,0.)).r, zy=texture2D(relief,vUv+vec2(0.,q.y)).r-texture2D(relief,vUv-vec2(0.,q.y)).r;
                    vec3 n=normalize(vN*vec3(-zx*11.,-zy*11.,1.)); 
                    vec2 g=vUv*vec2(54.,115.); float w=max(max(line(g.x,.35),line(g.y,.35)),line(g.x+g.y,.25)*.6);
                    float rim=pow(1.-n.z,1.6), top=1.-vUv.y;
                    vec3 wire=mix(vec3(.28,.12,.62),vec3(1.,.42,.98),d.r*d.r)*(w*(.75+rim)+.045+rim*.25);
                    float li=max(dot(n,normalize(vec3(-.5,.65,.75))),0.); vec3 clay=vec3(.60,.57,.70)*(.16+li*.95)+vec3(.55,.18,1.)*rim*.8;
                    vec4 c=texture2D(map,vUv); vec3 real=pow(c.rgb,vec3(1./2.2));
                    float a1=smoothstep(s1+.004,s1-.004,top), a2=smoothstep(s2+.004,s2-.004,top);
                    vec3 col=mix(wire,clay,a1); col=mix(col,real,a2);
                    float e=exp(-pow((top-s1)*90.,2.))*step(-.02,s1)*step(s1,1.02)+exp(-pow((top-s2)*90.,2.))*step(-.02,s2)*step(s2,1.02);
                    col+=vec3(1.,.35,1.)*e*1.3; float al=mix(max(w*.95,.32),1.,max(a1,a2)); al*=mix(1.,c.a,a2); al*=1.-smoothstep(small,small+.13,top);
                    gl_FragColor=vec4(col,al); }`
        });
        const mesh = new T.Mesh(new T.PlaneGeometry(ratio * 4, 4, 150, 320), mat); scene.add(mesh);
        gl = { renderer, scene, camera, mesh, mat }; size();
    }
    function size() { if (!gl || !W) return; gl.renderer.setSize(W, H, false); gl.camera.aspect = W / H; gl.camera.updateProjectionMatrix(); }

    roleBtns.forEach((b, i) => b.addEventListener('click', () => { chosen = i; }));
    bgBtns.forEach(b => b.addEventListener('click', () => { panel.dataset.scene = b.dataset.bg; bgBtns.forEach(x => x.setAttribute('aria-pressed', String(x === b))); }));

    createAct(section, {
        resize(w, h) { W = w; H = h; size(); },
        frame(p, dt, t) {
            caption(p);
            const small = compact.matches, still = reduceMotion.matches, talk = seg(p, .4, .46);
            canvas.style.opacity = (1 - talk).toFixed(3);
            if (gl && talk < 1) {
                const { mesh, mat, camera } = gl; mx += (tx - mx) * (1 - Math.exp(-dt * 4));
                mesh.rotation.y = lerp(-.62, .02, seg(p, 0, .34)) + (still ? 0 : mx * .16 + Math.sin(t * .5) * .05);
                mesh.position.set(0, small ? -1.45 : -.98, 0);
                mat.uniforms.lift.value = lerp(.05, 1, seg(p, 0, .1, easeOut)) * lerp(1, .55, seg(p, .3, .4));
                mat.uniforms.s1.value = lerp(-.06, .74, seg(p, .15, .25, x => x)); mat.uniforms.s2.value = lerp(-.06, .74, seg(p, .27, .38, x => x)); mat.uniforms.time.value = t;
                camera.position.z = small ? 8.4 : lerp(6.5, 7.1, seg(p, 0, .4));
                camera.setViewOffset(W, H, small ? 0 : -W * .2, 0, W, H);
                gl.renderer.render(gl.scene, camera);
            }
            const open = seg(p, .4, .47, easeOut), change = seg(p, .6, .65);
            show(panel, open, small ? `translate3d(0,${((1 - open) * 40).toFixed(1)}px,0)` : `perspective(1500px) rotateY(${lerp(-16, -5, open).toFixed(1)}deg) scale(${lerp(.92, 1, open).toFixed(3)})`);
            video.style.opacity = (1 - change).toFixed(3); show(cast, change); show(mouth, band(p, .44, .48, .59, .62)); show(tag, 1 - change);
            bars.forEach((b, i) => { b.style.transform = `scaleY(${(still ? .5 : .16 + .84 * Math.abs(Math.sin(t * (5 + i % 5 * 1.7) + i * 1.3) * Math.sin(t * 2.3 + i * .4))).toFixed(3)})`; });
            show(pickers, seg(p, .63, .68));
            if (p < .62) chosen = -1;
            const now = chosen >= 0 ? chosen : clamp(Math.floor((p - .66) / .32 * roles.length), 0, roles.length - 1);
            if (now !== shown) { shown = now; roles.forEach((r, i) => r.classList.toggle('is-on', i === now)); roleBtns.forEach((b, i) => { b.classList.toggle('is-on', i === now); b.setAttribute('aria-pressed', String(i === now)); }); }
        }
    });
    new IntersectionObserver(([e]) => { if (e.isIntersecting) build().catch(() => section.classList.add('no-3d')); }, { rootMargin: '150% 0px' }).observe(section);
}
