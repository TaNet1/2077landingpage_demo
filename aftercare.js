(function () {
    'use strict';

    function initAftercare() {
        const board = document.querySelector('[data-af-board]');
        if (!board) return;

        const steps = Array.from(board.querySelectorAll('[data-af-step]'));
        const dots = Array.from(board.querySelectorAll('.af-rail-dots span'));
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        let lockedIndex = steps.length - 1;
        let introTimers = [];

        const clearIntro = () => {
            introTimers.forEach(clearTimeout);
            introTimers = [];
        };

        const setActive = (index) => {
            const safeIndex = Math.max(0, Math.min(index, steps.length - 1));
            const ratio = steps.length > 1 ? safeIndex / (steps.length - 1) : 1;
            board.style.setProperty('--af-scale', String(ratio));
            steps.forEach((step, stepIndex) => step.classList.toggle('is-active', stepIndex === safeIndex));
            dots.forEach((dot, dotIndex) => {
                dot.classList.toggle('is-active', dotIndex <= safeIndex);
                dot.classList.toggle('is-current', dotIndex === safeIndex);
            });
        };

        steps.forEach((step, index) => {
            step.setAttribute('tabindex', '0');
            step.addEventListener('pointerenter', () => { clearIntro(); setActive(index); });
            step.addEventListener('click', () => { clearIntro(); lockedIndex = index; setActive(index); });
            step.addEventListener('focus', () => { clearIntro(); setActive(index); });
            step.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    clearIntro();
                    lockedIndex = index;
                    setActive(index);
                }
            });
        });

        dots.forEach((dot, index) => {
            dot.setAttribute('role', 'button');
            dot.setAttribute('tabindex', '0');
            dot.addEventListener('click', () => { clearIntro(); lockedIndex = index; setActive(index); });
            dot.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    clearIntro();
                    lockedIndex = index;
                    setActive(index);
                }
            });
        });

        board.addEventListener('pointerleave', () => {
            if (!introTimers.length) setActive(lockedIndex);
        });

        const playProgressiveSweep = () => {
            clearIntro();
            setActive(0);
            for (let i = 1; i < steps.length; i += 1) {
                introTimers.push(setTimeout(() => {
                    setActive(i);
                    if (i === steps.length - 1) introTimers = [];
                }, i * 240));
            }
        };

        if (!('IntersectionObserver' in window)) {
            board.classList.add('is-visible');
            setActive(steps.length - 1);
        } else {
            setActive(0);
            const observer = new IntersectionObserver((entries) => {
                if (!entries.some((entry) => entry.isIntersecting)) return;
                board.classList.add('is-visible');
                playProgressiveSweep();
                observer.disconnect();
            }, { rootMargin: '0px 0px -12% 0px' });
            observer.observe(board);
            window.addEventListener('pagehide', () => { clearIntro(); observer.disconnect(); }, { once: true });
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
