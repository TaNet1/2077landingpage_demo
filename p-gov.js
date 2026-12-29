import { actor } from './clip.js?v=1';
const mike = actor(document.querySelector('.mk')); let first = true;
const T = [...document.querySelectorAll('.gv .seg button')], S = [...document.querySelectorAll('[data-task]')], pick = i => { if (!first) mike.play('mike-talk', { restart: true }); first = false; T.forEach((b, n) => b.setAttribute('aria-pressed', String(n === i))); S.forEach(s => { const on = +s.dataset.task === i; s.hidden = !on; if (on) { const p = s.querySelector('.paper'); if (p) { p.classList.remove('is-out'); void p.offsetWidth; p.classList.add('is-out'); p.querySelectorAll('input').forEach(x => { x.checked = false; }); } } }); };
T.forEach((b, i) => b.addEventListener('click', () => pick(i))); pick(0);
