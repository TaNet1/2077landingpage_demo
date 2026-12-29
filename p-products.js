const seg = document.querySelectorAll('.pick .seg button'), on = (list, i) => list.forEach((e, n) => e.classList.toggle('is-on', n === i));
const bg = document.querySelectorAll('.pick-bg'), dev = document.querySelectorAll('.line-up .dv'), info = document.querySelectorAll('.pick-info article');
const pick = i => { seg.forEach((b, n) => b.setAttribute('aria-pressed', String(n === i))); on(bg, i); on(dev, i); on(info, i); };
seg.forEach((b, i) => b.addEventListener('click', () => pick(i)));
dev.forEach((d, i) => d.addEventListener('click', () => pick(i)));
pick(0);
