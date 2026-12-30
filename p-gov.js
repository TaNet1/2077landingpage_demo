import { actor } from './clip.js?v=5';
/* He answers while the list prints. The paper follows his words: it starts at "I'll print you a list", where he also points at it, and the
   counter lights up when he says its number. Seconds in the clip, per language. */
const CUE = { 'zh-CN': [1.7, 5.05], 'zh-HK': [1.7, 5.5], en: [1.4, 4.7] }, SPOKEN = 0, calm = matchMedia('(prefers-reduced-motion: reduce)');
const root = document.querySelector('.gv'), mike = actor(root.querySelector('.mk')), tabs = [...root.querySelectorAll('.seg button')], parts = [...root.querySelectorAll('[data-task]')], papers = tabs.map((_, i) => root.querySelector(`.slip [data-task="${i}"] .paper`));
let at = 0, raf = 0, began = 0;
const print = p => { p.classList.remove('is-out', 'is-wait', 'is-call'); void p.offsetWidth; p.classList.add('is-out'); p.querySelectorAll('input').forEach(x => { x.checked = false; }); };
const follow = t => {
    raf = 0; const p = papers[at]; if (at !== SPOKEN) return; const cue = CUE[document.documentElement.dataset.lang] || CUE['zh-CN'], on = mike.clip === 'mike-gov', s = mike.playing === 'mike-gov' ? mike.time : 0;
    if (p.classList.contains('is-wait') && (s >= cue[0] || t - began > 3600)) print(p); // the paper comes even when the clip cannot play
    if (s >= cue[1]) p.classList.add('is-call'); if (on || p.classList.contains('is-wait')) raf = requestAnimationFrame(follow);
};
const wait = () => { const p = papers[SPOKEN]; p.classList.remove('is-out', 'is-call'); p.classList.add('is-wait'); began = performance.now(); if (!raf) raf = requestAnimationFrame(follow); };
const pick = (i, click) => {
    at = i; tabs.forEach((b, n) => b.setAttribute('aria-pressed', String(n === i))); parts.forEach(s => { s.hidden = +s.dataset.task !== i; });
    if (i === SPOKEN && (click || !calm.matches)) { mike.play('mike-gov', { asked: click, restart: true }); wait(); } else { mike.play('mike-talk', { asked: click, restart: true }); print(papers[i]); }
};
tabs.forEach((b, i) => b.addEventListener('click', () => pick(i, true))); pick(0);
