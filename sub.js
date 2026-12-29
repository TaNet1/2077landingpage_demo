/* Headings break at punctuation first. If one phrase is wider than its column, let that heading wrap normally so no lone mark is left on a line. */
(function () {
    const list = [...document.querySelectorAll('main :is(h1, h2, h3), main .end p, main .set .big')];
    const fit = () => { list.forEach(e => e.classList.remove('wrap-any')); list.forEach(e => { e.style.overflowWrap = 'normal'; }); const wide = list.filter(e => e.clientWidth && (e.scrollWidth > e.clientWidth + 1 || e.offsetWidth > e.parentElement.clientWidth - 2 * parseFloat(getComputedStyle(e.parentElement).paddingLeft) + 1 || e.getBoundingClientRect().right > innerWidth - 8)); list.forEach(e => { e.style.overflowWrap = ''; }); wide.forEach(e => e.classList.add('wrap-any')); };
    let w = 0; fit(); if (document.fonts) document.fonts.ready.then(fit);
    window.addEventListener('load', fit); window.addEventListener('resize', () => { if (innerWidth !== w) { w = innerWidth; fit(); } }); window.addEventListener('site-language-change', () => requestAnimationFrame(fit));
})();
