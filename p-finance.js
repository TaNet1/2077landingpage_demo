import { actor } from './clip.js?v=5';
/* Every sentence goes to one of three lanes, and he says what he does with it. For one of them his lips follow the words in all three languages. */
const root = document.querySelector('.fin'), mike = actor(root.querySelector('.mk')), pool = root.querySelector('.pool'), lanes = [...root.querySelectorAll('.lane')], start = [...pool.children], SPOKEN = start[4];
const card = root.querySelector('.fin-say'), line = card.querySelector('p'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, tr = s => window.__i18nTr ? window.__i18nTr(s) : s;
let now = null, own = false, timer = 0;
const write = () => { line.textContent = now ? tr(now.dataset.a) : ''; window.__typeset?.(line); };
const say = b => { now = b; write(); card.classList.remove('is-on'); void card.offsetWidth; card.classList.add('is-on'); mike.play(b === SPOKEN ? 'mike-bank' : 'mike-talk', { asked: own, restart: own || b === SPOKEN }); };
const send = b => {
    if (b.parentElement !== pool) return; const lane = lanes[+b.dataset.lane], from = b.getBoundingClientRect(); say(b);
    b.querySelector('span').hidden = false; lane.querySelector('div').append(b); const to = b.getBoundingClientRect(); if (!calm) b.animate([{ transform: `translate(${from.left - to.left}px,${from.top - to.top}px)` }, { transform: 'none' }], { duration: 760, easing: 'cubic-bezier(.3,.9,.3,1)' }); lanes.forEach(l => l.classList.toggle('is-hot', l === lane));
};
start.forEach(b => b.addEventListener('click', () => { own = true; b.parentElement === pool ? send(b) : say(b); }));
root.querySelector('.fin-r button').addEventListener('click', () => { own = true; start.forEach(b => { b.querySelector('span').hidden = true; pool.append(b); }); lanes.forEach(l => l.classList.remove('is-hot')); card.classList.remove('is-on'); mike.rest(); });
addEventListener('site-language-change', write);
/* one example for each lane, until the visitor takes over */
const show = [0, 1, 4]; const next = () => { if (own || !show.length) return; send(start[show.shift()]); timer = setTimeout(next, 3400); };
if (calm) { now = SPOKEN; write(); card.classList.add('is-on'); } else timer = setTimeout(next, 900);
