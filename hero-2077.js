/* Hero prompts and the opening year counter. The counter plays once per browser session,
   can be skipped with any key, click or scroll, and is not used with reduced motion. */
(function () {
    const hero = document.getElementById('hero');
    if (!hero) return;
    const buttons = Array.from(hero.querySelectorAll('[data-ask]'));
    const mark = i => buttons.forEach((b, n) => b.classList.toggle('is-on', n === i));
    buttons.forEach((b, i) => b.addEventListener('click', () => {
        mark(i);
        hero.dispatchEvent(new CustomEvent('hero-ask', { detail: i }));
    }));
    hero.addEventListener('hero-scene', e => mark(e.detail));
    mark(0);

    let seen = true;
    try { seen = sessionStorage.getItem('gate-2077') === '1'; sessionStorage.setItem('gate-2077', '1'); } catch (e) { /* storage blocked: skip the opening */ }
    if (seen || scrollY > 40 || location.hash || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const gate = document.createElement('div');
    gate.className = 'year-gate';
    gate.setAttribute('aria-hidden', 'true');
    gate.innerHTML = '<i></i><i></i><b>2026</b>';
    document.body.appendChild(gate);
    const digits = gate.querySelector('b'), LENGTH = 1250, began = performance.now();
    let open = false;
    const finish = () => {
        if (open) return;
        open = true;
        digits.textContent = '2077';
        gate.classList.add('is-open');
        ['keydown', 'wheel', 'touchmove'].forEach(n => removeEventListener(n, finish));
        setTimeout(() => gate.remove(), 1050);
    };
    ['keydown', 'wheel', 'touchmove'].forEach(n => addEventListener(n, finish, { passive: true }));
    gate.addEventListener('click', finish);
    (function step(now) {
        if (open) return;
        const t = Math.min(1, Math.max(0, now - began) / LENGTH), k = t < .5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2;
        digits.textContent = Math.round(2026 + 51 * k);
        gate.style.setProperty('--k', k.toFixed(3));
        if (t < 1) requestAnimationFrame(step); else setTimeout(finish, 260);
    })(began);
})();
