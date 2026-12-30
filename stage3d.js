/* One terminal on a transparent canvas: renderer, light, live screen, drag to turn. Pages decide the camera moves. */
import { createDevice, studio } from './device3d.js?v=2';
import { clipURL, makeVideo } from './clip.js?v=5';
import { realURL } from './real.js?v=4';

export async function stage3d(canvas, name, { fov = 24, shadow = .22, exposure = 1.16, poster } = {}) {
    const T = await import('./vendor/three.module.min.js');
    const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(innerWidth < 821 ? 2 : 1.75, devicePixelRatio || 1)); renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = exposure; renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
    const scene = new T.Scene(), camera = new T.PerspectiveCamera(fov, 1, .05, 60); scene.environment = studio(T, renderer);
    const clear = name === 'robo', blank = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); blank.needsUpdate = true;
    const screenMat = clear ? new T.ShaderMaterial({ // OLED: black is clear glass, everything else is light
        transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { map: { value: blank }, on: { value: 1 } }, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
        fragmentShader: 'uniform sampler2D map; uniform float on; varying vec2 u; void main(){ vec2 q=vec2((u.x-.5)*.92+.5,u.y*.93+.04); float a=texture2D(map,vec2(q.x*.5+.5,q.y)).r; a=clamp((a-.02)*1.035,0.,1.); vec3 c=min(texture2D(map,vec2(q.x*.5,q.y)).rgb,vec3(a)); vec2 e=smoothstep(vec2(0.),vec2(.006),u)*smoothstep(vec2(0.),vec2(.006),1.-u); gl_FragColor=vec4(c*1.04+vec3(.035,.045,.075)*(1.-a),a*.95+.05)*on*vec4(1.); }',
        blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor
    }) : new T.MeshBasicMaterial({ map: blank, toneMapped: false });
    const device = createDevice(T, name, { screen: screenMat }); scene.add(device.root);
    const key = new T.DirectionalLight(0xffffff, 1.5); key.position.set(-2.2, 4.2, 3.2); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -1.6, right: 1.6, top: 2.4, bottom: -1.2 }); key.shadow.bias = -.0005; key.shadow.normalBias = .012; key.shadow.radius = 6; scene.add(key);
    const floor = new T.Mesh(new T.PlaneGeometry(9, 9), new T.ShadowMaterial({ opacity: shadow })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
    const url = n => n.startsWith('real-') ? realURL(n.slice(5)) : clipURL(n);
    let W = 1, H = 1, video = null, src = '', turn = 0, vel = 0, held = false, live = false; const v = new T.Vector3(), vids = new Map();
    const setMap = t => { if (clear) screenMat.uniforms.map.value = t; else { screenMat.map = t; screenMat.needsUpdate = true; } };
    if (poster && !clear) new T.TextureLoader().load(poster, t => { t.colorSpace = T.SRGBColorSpace; if (!video || video.readyState < 2) setMap(t); });
    addEventListener('site-language-change', () => vids.forEach((o, n) => { const u = url(n); if (o.el.getAttribute('src') === u) return; o.el.src = u; if (live && video === o.el) o.el.play().catch(() => {}); }));
    const S = {
        T, scene, camera, device, renderer, key, floor,
        size(w, h) { W = w; H = h; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); },
        /* recordings are plain video; the clear screen takes a character clip */
        play(n, { loop = true, from = 0 } = {}) {
            if (n === src) return; src = n; let o = vids.get(n);
            if (!o) { const el = makeVideo(url(n), loop), t = new T.VideoTexture(el); t.colorSpace = clear ? T.NoColorSpace : T.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = T.LinearFilter; vids.set(n, o = { el, t }); }
            const go = () => { if (src !== n) return; if (video && video !== o.el) video.pause(); video = o.el; setMap(o.t); if (live) video.play().catch(() => {}); };
            o.el.currentTime = from; if (o.el.readyState > 1) go(); else o.el.addEventListener('loadeddata', go, { once: true });
        },
        live(on) { live = on; if (video) on ? video.play().catch(() => {}) : video.pause(); },
        get video() { return video; },
        /* anchor name -> stage pixels, plus whether it faces the viewer */
        at(k, out = {}) { v.fromArray(Array.isArray(k) ? k : device.anchors[k]); device.root.localToWorld(v); v.project(camera); out.x = (v.x * .5 + .5) * W; out.y = (-v.y * .5 + .5) * H; out.z = v.z; return out; },
        look(x, y, z, tx, ty, tz) { camera.position.set(x, y, z); camera.lookAt(tx, ty, tz); },
        shift(x, y = 0) { camera.setViewOffset(W, H, x * W, y * H, W, H); },
        /* drag to turn, with a little inertia; vertical swipes still scroll the page */
        drag(el, { min = -Infinity, max = Infinity } = {}) {
            let x0 = 0; el.style.touchAction = 'pan-y'; el.style.cursor = 'grab';
            el.addEventListener('pointerdown', e => { held = true; x0 = e.clientX; vel = 0; el.setPointerCapture(e.pointerId); el.style.cursor = 'grabbing'; });
            el.addEventListener('pointermove', e => { if (!held) return; const d = (e.clientX - x0) * .0075; x0 = e.clientX; vel = d; turn = Math.min(max, Math.max(min, turn + d)); });
            for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, () => { held = false; el.style.cursor = 'grab'; });
            el.tabIndex = 0; el.addEventListener('keydown', e => { const k = { ArrowLeft: -.2, ArrowRight: .2 }[e.key]; if (k) { e.preventDefault(); turn = Math.min(max, Math.max(min, turn + k)); } });
            S.spin = (dt, home) => { if (!held) { vel *= Math.exp(-dt * 4); turn = Math.min(max, Math.max(min, turn + vel)); if (home) turn += (0 - turn) * (1 - Math.exp(-dt * 3)); } return turn; };
        },
        spin: () => 0,
        render() { renderer.render(scene, camera); }
    };
    return S;
}

/* HTML labels that stay attached to a point on the machine */
export function pin(el, S, key, o, edge) {
    const p = S.at(key); el.style.opacity = o.toFixed(3); el.style.visibility = o < .01 ? 'hidden' : 'visible'; if (o < .01) return;
    el.style.transform = `translate3d(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px,0)`; if (innerWidth < 821) { const s = el.firstElementChild, w = (s._w ||= s.offsetWidth) / 2 + 10; s.style.left = (Math.min(innerWidth - w, Math.max(w, p.x)) - p.x).toFixed(0) + 'px'; return; } // phones: a tag beside the point, kept inside the screen
    if (edge) el.style.setProperty('--len', (Math.abs(S.at(edge).x - p.x) + 46).toFixed(0) + 'px');
}
