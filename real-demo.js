/* Eight questions answered by the actual client. Recordings load only when asked for. */
const root = document.getElementById('realDemo'), v = root.querySelector('video'), qs = [...root.querySelectorAll('[data-v]')], snd = root.querySelector('.rl-s'), label = snd.querySelector('span'), tr = s => window.__i18nTr ? window.__i18nTr(s) : s;
let i = 1, on = false, picked = false; const still = matchMedia('(prefers-reduced-motion: reduce)');
const load = n => { i = n; const k = qs[n].dataset.v; qs.forEach((b, x) => b.setAttribute('aria-pressed', String(x === n))); v.style.opacity = 0; v.poster = `assets/clips/real-${k}.webp?v=1`; v.src = `assets/clips/real-${k}.mp4?v=1`; v.onloadeddata = () => { v.style.opacity = 1; }; setTimeout(() => { v.style.opacity = 1; }, 600); if (on && (!still.matches || picked)) v.play().catch(() => {}); };
qs.forEach((b, n) => b.addEventListener('click', () => { picked = true; load(n); }));
v.addEventListener('ended', () => load((i + 1) % qs.length));
const text = () => { label.textContent = tr(v.muted ? '打开声音' : '关闭声音'); };
snd.addEventListener('click', () => { v.muted = !v.muted; snd.setAttribute('aria-pressed', String(!v.muted)); text(); if (!v.muted) { if (!v.src) load(i); v.currentTime = 0; v.play().catch(() => {}); } });
addEventListener('site-language-change', text);
new IntersectionObserver(([e]) => { on = e.isIntersecting; if (!on) return v.pause(); if (!v.src) load(i); else if (!still.matches || picked) v.play().catch(() => {}); }, { threshold: .3 }).observe(root);
