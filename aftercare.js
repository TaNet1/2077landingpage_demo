(function () {
    'use strict';

    function initAftercare() {
        const board = document.querySelector('[data-af-board]');
        if (!board) return;

        const steps = Array.from(board.querySelectorAll('[data-af-step]'));
        const dots = Array.from(board.querySelectorAll('.af-rail-dots span'));
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        const setActive = (index) => {
            const safeIndex = Math.max(0, Math.min(index, steps.length - 1));
            const progress = steps.length > 1 ? (safeIndex / (steps.length - 1)) * 100 : 100;
            board.style.setProperty('--af-progress', `${progress}%`);
            steps.forEach((step, stepIndex) => step.classList.toggle('is-active', stepIndex === safeIndex));
            dots.forEach((dot, dotIndex) => dot.classList.toggle('is-active', dotIndex <= safeIndex));
        };

        steps.forEach((step, index) => {
            step.addEventListener('pointerenter', () => setActive(index));
            step.addEventListener('pointermove', (event) => {
                const rect = step.getBoundingClientRect();
                step.style.setProperty('--af-x', `${event.clientX - rect.left}px`);
                step.style.setProperty('--af-y', `${event.clientY - rect.top}px`);
            }, { passive: true });
        });

        board.addEventListener('pointerleave', () => setActive(steps.length - 1));
        setActive(steps.length - 1);

        if (reduceMotion || !('IntersectionObserver' in window)) {
            board.classList.add('is-visible');
        } else {
            const observer = new IntersectionObserver((entries) => {
                if (!entries.some((entry) => entry.isIntersecting)) return;
                board.classList.add('is-visible');
                observer.disconnect();
            }, { threshold: 0.16 });
            observer.observe(board);
        }

        if (window.lucide && typeof window.lucide.createIcons === 'function') {
            window.lucide.createIcons();
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initAftercare, { once: true });
    } else {
        initAftercare();
    }
})();
