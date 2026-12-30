/* Hero: three virtual employees take turns to speak. Each clip runs eight seconds; its question, answer and result follow the clip's own clock,
   and a sweep of light hands over to the next person. Before that, once per browser session, the opening runs the year from 2026 to 2077. */
import { actor } from './clip.js?v=5';
const hero = document.getElementById('hero'), media = document.getElementById('heroVisual'), layers = [...media.querySelectorAll('.hc')], talks = [...hero.querySelectorAll('.ht')].map(e => [...e.children]);
const calm = matchMedia('(prefers-reduced-motion: reduce)'), AT = [.35, 1.25, 3.2], SWEEP = 1.05;
const cast = [], person = i => cast[i] || (cast[i] = actor(layers[i].firstElementChild)); // created one ahead, so the first view only loads one clip
let now = 0, next = -1, began = 0, raf = 0, seen = false, last = 0, mx = 0, my = 0, tx = 0, ty = 0;
const say = (i, t) => talks.forEach((list, k) => list.forEach((el, n) => el.classList.toggle('is-on', k === i && t >= AT[n])));

function handover(t) {
    next = (now + 1) % layers.length; const p = person(next); p.live(true); if (p.video) p.video.currentTime = 0;
    began = t; say(-1, 0); layers[now].classList.add('is-out'); layers[next].classList.add('is-on', 'is-in');
}
function settle() {
    layers[now].classList.remove('is-on', 'is-out'); layers[next].classList.remove('is-in'); cast[now].live(false); now = next; next = -1; media.style.setProperty('--beam', 0); person((now + 1) % layers.length).live(false);
}
function frame(t) {
    raf = 0; if (!seen || document.hidden) return; const dt = Math.min(.05, (t - last) / 1000 || 0); last = t;
    const a = person(now), v = a.video, clock = a.time;
    if (next >= 0) {
        const k = Math.min(1, (t - began) / (SWEEP * 1000)), e = k * k * (3 - 2 * k); media.style.setProperty('--w', (e * 1.24 - .12).toFixed(4)); media.style.setProperty('--beam', Math.sin(Math.PI * k).toFixed(3)); if (k === 1) settle();
    } else if (v && v.readyState > 1) {
        say(now, clock); const n = person((now + 1) % layers.length); if (clock > 1.5) n.live(false);
        if (v.duration - clock < SWEEP + .1 && n.video && n.video.readyState > 1) handover(t);
    }
    mx += (tx - mx) * Math.min(1, dt * 3.5); my += (ty - my) * Math.min(1, dt * 3.5); hero.style.setProperty('--mx', mx.toFixed(4)); hero.style.setProperty('--my', my.toFixed(4));
    raf = requestAnimationFrame(frame);
}
const run = () => { if (seen && !raf && !document.hidden && !calm.matches) { last = performance.now(); raf = requestAnimationFrame(frame); } };
function start() {
    person(0); if (calm.matches) { say(0, 9); return; }
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }, { threshold: .05 }).observe(hero); document.addEventListener('visibilitychange', run);
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) hero.addEventListener('pointermove', e => { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; }, { passive: true });
}

/* the opening can be skipped with any key, click or scroll and is not used with reduced motion */
function opening(done) {
    let shown = true; try { shown = sessionStorage.getItem('gate-2077') === '1'; sessionStorage.setItem('gate-2077', '1'); } catch { /* storage blocked: no opening */ }
    if (shown || scrollY > 40 || location.hash || calm.matches) return done();
    const gate = document.createElement('div'); gate.className = 'year-gate'; gate.setAttribute('aria-hidden', 'true'); gate.innerHTML = '<i></i><i></i><b>2026</b>'; document.body.append(gate);
    const digits = gate.querySelector('b'), LENGTH = 1250, from = performance.now(); let open = false;
    const finish = () => { if (open) return; open = true; digits.textContent = '2077'; gate.classList.add('is-open'); ['keydown', 'wheel', 'touchmove'].forEach(n => removeEventListener(n, finish)); setTimeout(() => gate.remove(), 1050); done(); };
    ['keydown', 'wheel', 'touchmove'].forEach(n => addEventListener(n, finish, { passive: true })); gate.addEventListener('click', finish);
    (function step(t) { if (open) return; const k = Math.min(1, Math.max(0, t - from) / LENGTH), e = k < .5 ? 8 * k ** 4 : 1 - (-2 * k + 2) ** 4 / 2; digits.textContent = Math.round(2026 + 51 * e); gate.style.setProperty('--k', e.toFixed(3)); if (k < 1) requestAnimationFrame(step); else setTimeout(finish, 260); })(from);
}
opening(start);
