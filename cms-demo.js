import { actor } from './clip.js?v=1';
/* Try-it console: every control changes the terminal beside it. A short demo plays until someone takes over. */
(function () {
    const root = document.querySelector('.cm-app');
    if (!root) return;
    const $ = s => root.querySelector(s), $$ = s => Array.from(root.querySelectorAll(s));
    const tr = s => (window.__i18nTr ? window.__i18nTr(s) : s);
    const screen = $('.cm-screen'), hero = $('.cm-role'), say = $('.cm-say'), ask = $('.cm-ask'), logo = $('.cm-logo'), field = $('#cmAnswer'), done = $('.cm-done'), cursor = $('.cm-cursor');
    const tabs = $$('[role="tab"]'), panes = $$('[role="tabpanel"]');
    let touched = false, timers = [], visible = false, doneTimer = 0;

    function open(i, focus) {
        tabs.forEach((t, n) => { t.setAttribute('aria-selected', String(n === i)); t.tabIndex = n === i ? 0 : -1; });
        panes.forEach((p, n) => { p.hidden = n !== i; });
        if (focus) tabs[i].focus();
    }
    tabs.forEach((t, i) => {
        t.addEventListener('click', () => open(i));
        t.addEventListener('keydown', e => {
            const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
            if (d) { e.preventDefault(); open((i + d + tabs.length) % tabs.length, true); }
        });
    });
    const group = (attr, fn) => $$(`[data-${attr}]`).forEach((b, _, all) => b.addEventListener('click', e => {
        all.forEach(x => x.setAttribute('aria-pressed', String(x === b))); fn(b.dataset[attr], b, e); flash();
    }));
    function flash() { screen.classList.remove('is-new'); void screen.offsetWidth; screen.classList.add('is-new'); }
    function speak(text, question, lang) {
        ask.hidden = !question; if (question) ask.textContent = question;
        say.textContent = text; if (lang) say.lang = lang; else say.removeAttribute('lang');
    }
    const CLIP = { kiko: 'kiko-tech', shirt: 'kiko-shirt', suit: 'kiko-suit', mike: 'mike-idle' }, bodies = $$('.cm-role'), her = actor(hero), fur = actor(bodies[1]);
    const role = v => { const n = v === 'panda' ? 1 : v === 'casual' ? 2 : 0; bodies.forEach((b, i) => { b.hidden = i !== n; }); if (!n) her.base(CLIP[v], v !== 'mike'); fur.live(n === 1); };
    fur.live(false); group('cmrole', role);
    group('cmbg', v => { screen.dataset.scene = v; });
    group('cmpos', v => { screen.dataset.pos = v; });
    group('cmlogo', v => { logo.dataset.at = v; });
    group('cmvoice', (v, b, e) => { speak(b.dataset.line, '', v); $$('[data-cmrole]').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.cmrole === 'kiko'))); role('kiko'); her.play('kiko-' + v, { restart: true, sound: !!(e && e.isTrusted) }); }); // a real click is heard, the demo stays silent
    function publish() {
        const text = field.value.trim(); if (!text) { field.focus(); return; }
        speak(text, tr('你们几点关门？')); flash();
        done.hidden = false; clearTimeout(doneTimer); doneTimer = setTimeout(() => { done.hidden = true; }, 2600);
    }
    $('.cm-publish').addEventListener('click', publish);
    let edited = false; field.addEventListener('input', () => { edited = true; });
    const localise = () => { if (!edited) field.value = tr(field.dataset.zh); if (!touched) speak(tr(say.dataset.zh)); };
    window.addEventListener('site-language-change', localise);

    /* demo */
    const wait = (ms, fn) => timers.push(setTimeout(fn, ms));
    function stop() { touched = true; timers.forEach(clearTimeout); timers = []; cursor.classList.remove('is-on'); }
    ['pointerdown', 'keydown', 'focusin'].forEach(n => root.addEventListener(n, e => { if (e.isTrusted) stop(); }));
    function point(el, then) {
        const a = root.getBoundingClientRect(), b = el.getBoundingClientRect();
        cursor.style.transform = `translate(${b.left - a.left + b.width * .6}px,${b.top - a.top + b.height * .6}px)`; cursor.classList.add('is-on');
        wait(850, () => { cursor.classList.add('is-down'); then(); wait(180, () => cursor.classList.remove('is-down')); });
    }
    function type(text) { field.value = ''; [...text].forEach((c, i) => wait(i * 55, () => { field.value += c; })); return text.length * 55; }
    function play() {
        if (touched || !visible || timers.length) return;
        const q = s => $(s), click = s => point(q(s), () => q(s).click());
        const line = tr('今晚 11 点关门，影院那层开到凌晨 1 点。');
        let t = 500; const at = (gap, fn) => { wait(t, fn); t += gap; };
        at(1900, () => click('[data-cmrole="shirt"]')); at(1900, () => click('[data-cmbg="violet"]')); at(1900, () => click('[data-cmrole="kiko"]'));
        at(1500, () => click('#cmTab1')); at(900 + line.length * 55, () => type(line)); at(3600, () => click('.cm-publish'));
        at(1500, () => click('#cmTab2')); at(1800, () => click('[data-cmpos="right"]')); at(1800, () => click('[data-cmpos="left"]'));
        at(1500, () => click('#cmTab3')); at(2600, () => click('[data-cmvoice="yue"]')); at(2800, () => click('[data-cmvoice="en"]'));
        at(1800, () => click('#cmTab0')); at(400, () => { speak(tr(say.dataset.zh)); screen.dataset.scene = 'steel'; timers = []; play(); });
    }
    new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        if (!visible) { if (!touched) { timers.forEach(clearTimeout); timers = []; cursor.classList.remove('is-on'); } }
        else if (!matchMedia('(prefers-reduced-motion: reduce)').matches) play();
    }, { threshold: .45 }).observe(root);
    open(0); localise();
})();
