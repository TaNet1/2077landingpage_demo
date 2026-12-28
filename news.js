(function () {
    'use strict';

    const filterButtons = Array.from(document.querySelectorAll('.news-filter'));
    const cards = Array.from(document.querySelectorAll('.news-card'));
    const count = document.getElementById('newsCount');
    const empty = document.getElementById('newsEmpty');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let activeFilter = 'all';

    const formatCount = (visible) => {
        const lang = document.documentElement.dataset.lang || 'zh-CN';
        if (lang === 'en') return `Showing ${visible} ${visible === 1 ? 'update' : 'updates'}`;
        if (lang === 'zh-HK') return `顯示 ${visible} 條動態`;
        return `显示 ${visible} 条动态`;
    };

    const updateCards = (filter) => {
        activeFilter = filter;
        let visible = 0;
        cards.forEach((card) => {
            const show = filter === 'all' || card.dataset.category === filter;
            card.hidden = !show;
            if (show) {
                card.classList.add('is-visible');
                visible += 1;
            }
        });

        filterButtons.forEach((button) => {
            button.setAttribute('aria-pressed', String(button.dataset.filter === filter));
        });

        if (count) count.textContent = formatCount(visible);
        if (empty) empty.hidden = visible !== 0;
    };

    const applyFilter = (filter, animate = false) => {
        if (animate && !reduceMotion && typeof document.startViewTransition === 'function') {
            document.startViewTransition(() => updateCards(filter));
        } else {
            updateCards(filter);
        }
    };

    filterButtons.forEach((button) => {
        button.addEventListener('click', () => applyFilter(button.dataset.filter || 'all', true));
    });

    window.addEventListener('site-language-change', () => applyFilter(activeFilter, false));

    applyFilter('all', false);

    const revealItems = Array.from(document.querySelectorAll('[data-reveal]'));
    if (!revealItems.length) return;

    document.body.classList.add('news-motion');

    if (reduceMotion || !('IntersectionObserver' in window)) {
        revealItems.forEach((item) => item.classList.add('is-visible'));
        return;
    }

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
        });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });

    revealItems.forEach((item, index) => {
        item.style.transitionDelay = `${Math.min(index % 4, 3) * 55}ms`;
        observer.observe(item);
    });
})();
