/* Native, progressively enhanced grouped FAQ. No runtime dependency. */
(function () {
    const root = document.getElementById('faq');
    if (!root || root.hasAttribute('data-faq-ready')) return;
    const groups = Array.from(root.querySelectorAll('.faq-group'));
    const panels = Array.from(root.querySelectorAll('.faq-answer-shell'));
    let refreshFrame = 0;
    const refreshLayout = () => {
        if (refreshFrame) return;
        refreshFrame = requestAnimationFrame(() => {
            refreshFrame = 0;
            // Rapid reversals can finish at different times. Wait for every
            // height transition before refreshing the page's scroll geometry.
            if (panels.some(panel => panel.getAnimations?.().some(animation =>
                animation.transitionProperty === 'grid-template-rows' && animation.playState === 'running'
            ))) return;
            if (window.__siteLenis) window.__siteLenis.resize();
            if (window.ScrollTrigger) window.ScrollTrigger.refresh();
        });
    };
    groups.forEach((group) => {
        const buttons = Array.from(group.querySelectorAll('.faq-question'));
        const setStates = new Map();
        buttons.forEach((button, index) => {
            const item = button.closest('.faq-item');
            const panel = document.getElementById(button.getAttribute('aria-controls'));
            if (!panel) return;
            const setOpen = (open) => {
                if (!open && panel.contains(document.activeElement)) button.focus({ preventScroll: true });
                button.setAttribute('aria-expanded', String(open));
                panel.setAttribute('aria-hidden', String(!open));
                panel.inert = !open;
                item.classList.toggle('is-open', open);
            };
            setStates.set(button, setOpen);
            setOpen(false);
            button.addEventListener('click', () => {
                const shouldOpen = button.getAttribute('aria-expanded') !== 'true';
                setStates.forEach((update, other) => update(shouldOpen && other === button));
                refreshLayout();
            });
            button.addEventListener('keydown', (event) => {
                let next;
                if (event.key === 'ArrowDown') next = (index + 1) % buttons.length;
                else if (event.key === 'ArrowUp') next = (index - 1 + buttons.length) % buttons.length;
                else if (event.key === 'Home') next = 0;
                else if (event.key === 'End') next = buttons.length - 1;
                if (next !== undefined) { event.preventDefault(); buttons[next].focus(); }
            });
        });
    });
    // Wide screens show one topic at a time beside a list of topics; small screens keep the full list.
    const wide = matchMedia('(min-width: 821px)'), tabs = document.createElement('div');
    tabs.className = 'faq-tabs'; tabs.setAttribute('role', 'tablist'); tabs.setAttribute('aria-orientation', 'vertical'); tabs.setAttribute('data-i18n-skip', '');
    const topics = groups.map((group, i) => {
        const b = document.createElement('button'); b.type = 'button'; b.id = `faq-tab-${i + 1}`; b.setAttribute('role', 'tab'); group.id = group.id || `faq-topic-${i + 1}`; b.setAttribute('aria-controls', group.id);
        b.addEventListener('click', () => pickTopic(i)); b.addEventListener('keydown', event => { const step = { ArrowDown: 1, ArrowUp: -1 }[event.key]; if (!step) return; event.preventDefault(); const n = (i + step + groups.length) % groups.length; pickTopic(n); topics[n].focus(); });
        tabs.append(b); return b;
    });
    let topic = 0;
    const nameTopics = () => topics.forEach((b, i) => { b.textContent = groups[i].querySelector('.faq-group-name').textContent.trim(); });
    function pickTopic(i) {
        topic = i; topics.forEach((b, n) => { b.setAttribute('aria-selected', String(n === i)); b.tabIndex = n === i ? 0 : -1; });
        groups.forEach((g, n) => { g.hidden = wide.matches && n !== i; if (wide.matches) { g.setAttribute('role', 'tabpanel'); g.setAttribute('aria-labelledby', topics[n].id); } else { g.removeAttribute('role'); g.setAttribute('aria-labelledby', `faq-group-${n + 1}`); } });
        const first = groups[i].querySelector('.faq-question'); if (wide.matches && !groups[i].querySelector('.faq-question[aria-expanded="true"]')) first.click(); // one answer is always open to read
        refreshLayout();
    }
    root.querySelector('.faq-catalogue').before(tabs); nameTopics(); pickTopic(0);
    wide.addEventListener('change', () => pickTopic(topic)); window.addEventListener('site-language-change', nameTopics);
    root.setAttribute('data-faq-ready', '');
    const onHeightSettled = (event) => {
        if (event.target.classList.contains('faq-answer-shell') && event.propertyName === 'grid-template-rows') refreshLayout();
    };
    root.addEventListener('transitionend', onHeightSettled);
    root.addEventListener('transitioncancel', onHeightSettled);
    window.addEventListener('site-language-change', refreshLayout);
})();
