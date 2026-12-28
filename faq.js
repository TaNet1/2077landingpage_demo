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
    root.setAttribute('data-faq-ready', '');
    const onHeightSettled = (event) => {
        if (event.target.classList.contains('faq-answer-shell') && event.propertyName === 'grid-template-rows') refreshLayout();
    };
    root.addEventListener('transitionend', onHeightSettled);
    root.addEventListener('transitioncancel', onHeightSettled);
    window.addEventListener('site-language-change', refreshLayout);
})();
