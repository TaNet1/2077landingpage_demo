const wall = document.querySelector('.wall'), items = [...wall.children], bs = [...document.querySelectorAll('.cs-h .seg button')], calm = matchMedia('(prefers-reduced-motion: reduce)');
items.forEach((e, i) => { e.style.viewTransitionName = 'case-' + i; });
const pick = i => { const k = bs[i].dataset.k; bs.forEach((b, n) => b.setAttribute('aria-pressed', String(n === i))); items.forEach(e => { e.hidden = !(k === 'all' || e.dataset.k === k); }); wall.classList.toggle('is-few', k !== 'all'); };
bs.forEach((b, i) => b.addEventListener('click', () => document.startViewTransition && !calm.matches ? document.startViewTransition(() => pick(i)) : pick(i))); pick(0);
