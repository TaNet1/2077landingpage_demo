(function () {
    'use strict';

    const body = document.body;
    body.classList.add('about-motion');

    // Trigger hero entrance on next paint
    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            body.classList.add('about-ready');
        });
    });

    const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

    /* ------------------------------------------------------------
       1. Group-aware staggered reveal ([data-reveal])
       ------------------------------------------------------------ */
    function initReveals() {
        const items = Array.from(document.querySelectorAll('[data-reveal]'));
        if (!items.length) return;

        // Assign stagger index within each parent container so siblings cascade cleanly
        const groups = new Map();
        items.forEach((el) => {
            const parent = el.parentElement || body;
            const idx = groups.get(parent) || 0;
            groups.set(parent, idx + 1);
            el.style.setProperty('--reveal-delay', `${Math.min(idx, 5) * 75}ms`);
        });

        if (!('IntersectionObserver' in window)) {
            items.forEach((el) => el.classList.add('is-visible'));
            return;
        }

        const io = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('is-visible');
                io.unobserve(entry.target);
            });
        }, { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });

        items.forEach((el) => io.observe(el));
    }

    /* ------------------------------------------------------------
       2. Hero subtle scroll parallax (--hero-shift / --hero-fade)
       ------------------------------------------------------------ */
    function initHeroParallax() {
        const hero = document.getElementById('hero');
        if (!hero) return;

        const update = () => {
            const rect = hero.getBoundingClientRect();
            const h = Math.max(rect.height, 1);
            const progress = clamp(-rect.top / h, 0, 1);
            hero.style.setProperty('--hero-shift', `${(progress * 96).toFixed(1)}px`);
            hero.style.setProperty('--hero-fade', (1 - progress * 0.55).toFixed(3));
        };

        if (window.gsap && window.ScrollTrigger) {
            window.gsap.registerPlugin(window.ScrollTrigger);
            window.ScrollTrigger.create({
                trigger: hero,
                start: 'top top',
                end: 'bottom top',
                scrub: true,
                onUpdate: (self) => {
                    const p = self.progress;
                    hero.style.setProperty('--hero-shift', `${(p * 96).toFixed(1)}px`);
                    hero.style.setProperty('--hero-fade', (1 - p * 0.55).toFixed(3));
                }
            });
        } else {
            window.addEventListener('scroll', update, { passive: true });
            update();
        }
    }

    /* ------------------------------------------------------------
       3. Product fact counters ([data-count])
       ------------------------------------------------------------ */
    function initCounters() {
        const els = Array.from(document.querySelectorAll('[data-count]'));
        if (!els.length) return;

        const animateCount = (el) => {
            const target = Number(el.getAttribute('data-count'));
            if (!Number.isFinite(target) || target <= 0) return;
            const duration = 680;
            const start = performance.now();
            el.textContent = '0';

            const tick = (now) => {
                const t = clamp((now - start) / duration, 0, 1);
                const eased = 1 - Math.pow(1 - t, 3);
                const val = Math.max(1, Math.round(eased * target));
                el.textContent = String(t < 0.08 ? 0 : val);
                if (t < 1) requestAnimationFrame(tick);
                else el.textContent = String(target);
            };
            requestAnimationFrame(tick);
        };

        if (!('IntersectionObserver' in window)) return;
        const io = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                animateCount(entry.target);
                io.unobserve(entry.target);
            });
        }, { threshold: 0.4 });

        els.forEach((el) => io.observe(el));
    }

    /* ------------------------------------------------------------
       4. Scroll-drawn story timeline ([data-timeline])
       ------------------------------------------------------------ */
    function initTimeline() {
        const wrap = document.querySelector('[data-timeline]');
        if (!wrap) return;
        const items = Array.from(wrap.querySelectorAll('[data-tl-item]'));
        if (!items.length) return;

        wrap.setAttribute('data-armed', 'true');
        wrap.style.setProperty('--tl-progress', '0');

        const sync = (progress) => {
            const p = clamp(progress, 0, 1);
            wrap.style.setProperty('--tl-progress', p.toFixed(4));
            const wrapRect = wrap.getBoundingClientRect();
            const wrapHeight = Math.max(wrapRect.height, 1);
            const fillPx = p * wrapHeight;

            items.forEach((item, idx) => {
                const node = item.querySelector('.about-tl-node') || item;
                const nodeOffset = node.getBoundingClientRect().top - wrapRect.top + node.offsetHeight * 0.5;
                const active = fillPx >= nodeOffset - 24 || (idx === 0 && p > 0.02);
                item.classList.toggle('is-active', active);
            });
        };

        if (window.gsap && window.ScrollTrigger) {
            window.gsap.registerPlugin(window.ScrollTrigger);
            window.ScrollTrigger.create({
                trigger: wrap,
                start: 'top 76%',
                end: 'bottom 58%',
                scrub: 0.35,
                onUpdate: (self) => sync(self.progress)
            });
            // Initial check in case user loaded scrolled partway down
            requestAnimationFrame(() => {
                const rect = wrap.getBoundingClientRect();
                const startY = window.innerHeight * 0.76;
                const endY = window.innerHeight * 0.58;
                const total = rect.height + (startY - endY);
                sync(total > 0 ? (startY - rect.top) / total : 0);
            });
        } else {
            const onScroll = () => {
                const rect = wrap.getBoundingClientRect();
                const startY = window.innerHeight * 0.76;
                const endY = window.innerHeight * 0.58;
                const total = rect.height + (startY - endY);
                sync(total > 0 ? (startY - rect.top) / total : 0);
            };
            window.addEventListener('scroll', onScroll, { passive: true });
            window.addEventListener('resize', onScroll, { passive: true });
            onScroll();
        }
    }

    /* ------------------------------------------------------------
       5. Interactive 4-layer Anatomy ([data-anatomy])
       ------------------------------------------------------------ */
    function initAnatomy() {
        const root = document.querySelector('[data-anatomy]');
        if (!root) return;
        const tabs = Array.from(root.querySelectorAll('[role="tab"]'));
        const panels = Array.from(root.querySelectorAll('[role="tabpanel"]'));
        if (!tabs.length || tabs.length !== panels.length) return;

        const CYCLE_MS = 6000;
        root.style.setProperty('--anat-dur', `${CYCLE_MS}ms`);

        let current = 0;
        let timer = null;
        let inView = false;
        let paused = false;

        const activate = (index, focusTab) => {
            current = (index + tabs.length) % tabs.length;
            tabs.forEach((tab, i) => {
                const active = i === current;
                tab.classList.toggle('is-active', active);
                tab.setAttribute('aria-selected', String(active));
                tab.setAttribute('tabindex', active ? '0' : '-1');
                // Restart progress bar CSS animation on active tab
                const bar = tab.querySelector('.about-anatomy-bar');
                if (bar && active) {
                    bar.style.animation = 'none';
                    void bar.offsetWidth;
                    bar.style.animation = '';
                }
            });
            panels.forEach((panel, i) => {
                const active = i === current;
                panel.classList.toggle('is-active', active);
                panel.hidden = !active;
            });
            if (focusTab) tabs[current].focus();
        };

        const stopCycle = () => {
            if (timer) {
                clearInterval(timer);
                timer = null;
            }
        };

        const startCycle = () => {
            stopCycle();
            if (!inView || paused) return;
            root.classList.add('is-cycling');
            root.classList.remove('is-paused');
            timer = setInterval(() => {
                activate(current + 1, false);
            }, CYCLE_MS);
        };

        tabs.forEach((tab, idx) => {
            tab.addEventListener('click', () => {
                activate(idx, false);
                startCycle();
            });
            tab.addEventListener('keydown', (e) => {
                if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
                    e.preventDefault();
                    activate(idx + 1, true);
                    startCycle();
                } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
                    e.preventDefault();
                    activate(idx - 1, true);
                    startCycle();
                } else if (e.key === 'Home') {
                    e.preventDefault();
                    activate(0, true);
                    startCycle();
                } else if (e.key === 'End') {
                    e.preventDefault();
                    activate(tabs.length - 1, true);
                    startCycle();
                }
            });
        });

        root.addEventListener('mouseenter', () => {
            paused = true;
            root.classList.add('is-paused');
            stopCycle();
        });
        root.addEventListener('mouseleave', () => {
            paused = false;
            root.classList.remove('is-paused');
            startCycle();
        });
        root.addEventListener('focusin', () => {
            paused = true;
            root.classList.add('is-paused');
            stopCycle();
        });
        root.addEventListener('focusout', (e) => {
            if (!root.contains(e.relatedTarget)) {
                paused = false;
                root.classList.remove('is-paused');
                startCycle();
            }
        });

        if ('IntersectionObserver' in window) {
            const io = new IntersectionObserver((entries) => {
                entries.forEach((entry) => {
                    inView = entry.isIntersecting;
                    if (inView) startCycle();
                    else {
                        root.classList.remove('is-cycling');
                        stopCycle();
                    }
                });
            }, { threshold: 0.2 });
            io.observe(root);
        } else {
            inView = true;
            startCycle();
        }
    }

    /* ------------------------------------------------------------
       6. Delivery rail ([data-delivery])
       ------------------------------------------------------------ */
    function initDeliveryRail() {
        const wrap = document.querySelector('[data-delivery]');
        if (!wrap) return;
        const steps = Array.from(wrap.querySelectorAll('[data-step]'));
        if (!steps.length) return;

        wrap.setAttribute('data-armed', 'true');
        wrap.style.setProperty('--rail-progress', '0');

        const sync = (progress) => {
            const p = clamp(progress, 0, 1);
            wrap.style.setProperty('--rail-progress', p.toFixed(4));
            steps.forEach((step, i) => {
                const threshold = i === 0 ? 0.04 : (i / (steps.length - 1)) * 0.88;
                step.classList.toggle('is-active', p >= threshold);
            });
        };

        if (window.gsap && window.ScrollTrigger) {
            window.gsap.registerPlugin(window.ScrollTrigger);
            window.ScrollTrigger.create({
                trigger: wrap,
                start: 'top 78%',
                end: 'bottom 68%',
                scrub: 0.4,
                onUpdate: (self) => sync(self.progress)
            });
        } else {
            const onScroll = () => {
                const rect = wrap.getBoundingClientRect();
                const startY = window.innerHeight * 0.78;
                const endY = window.innerHeight * 0.68;
                const total = Math.max(rect.height + (startY - endY), 1);
                sync((startY - rect.top) / total);
            };
            window.addEventListener('scroll', onScroll, { passive: true });
            onScroll();
        }
    }

    /* ------------------------------------------------------------
       7. Team 5-discipline orbit ring ([data-team-ring])
       ------------------------------------------------------------ */
    function initTeamRing() {
        const ring = document.querySelector('[data-team-ring]');
        if (!ring) return;
        const nodes = Array.from(ring.querySelectorAll('.about-team-node'));
        const panels = Array.from(ring.querySelectorAll('.about-team-panel'));
        if (!nodes.length || nodes.length !== panels.length) return;

        let current = 0;
        let timer = null;
        let paused = false;
        let inView = false;

        const activate = (idx) => {
            current = (idx + nodes.length) % nodes.length;
            nodes.forEach((btn, i) => {
                const active = i === current;
                btn.classList.toggle('is-active', active);
                btn.setAttribute('aria-pressed', String(active));
            });
            panels.forEach((panel, i) => {
                panel.classList.toggle('is-active', i === current);
            });
        };

        const stop = () => {
            if (timer) {
                clearInterval(timer);
                timer = null;
            }
        };

        const start = () => {
            stop();
            if (!inView || paused) return;
            timer = setInterval(() => activate(current + 1), 4200);
        };

        nodes.forEach((btn, i) => {
            btn.addEventListener('click', () => {
                activate(i);
                start();
            });
            btn.addEventListener('mouseenter', () => {
                activate(i);
            });
            btn.addEventListener('focus', () => {
                activate(i);
            });
        });

        ring.addEventListener('mouseenter', () => { paused = true; stop(); });
        ring.addEventListener('mouseleave', () => { paused = false; start(); });
        ring.addEventListener('focusin', () => { paused = true; stop(); });
        ring.addEventListener('focusout', (e) => {
            if (!ring.contains(e.relatedTarget)) {
                paused = false;
                start();
            }
        });

        if ('IntersectionObserver' in window) {
            const io = new IntersectionObserver((entries) => {
                entries.forEach((entry) => {
                    inView = entry.isIntersecting;
                    if (inView) start();
                    else stop();
                });
            }, { threshold: 0.2 });
            io.observe(ring);
        } else {
            inView = true;
            start();
        }
    }

    /* ------------------------------------------------------------
       8. Logo wall cascade ([data-logo-wall])
       ------------------------------------------------------------ */
    function initLogoWall() {
        const wall = document.querySelector('[data-logo-wall]');
        if (!wall) return;
        const logos = Array.from(wall.querySelectorAll('.about-logo'));
        logos.forEach((li, i) => li.style.setProperty('--i', String(i)));

        if (!('IntersectionObserver' in window)) {
            wall.classList.add('is-visible');
            return;
        }
        const io = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                wall.classList.add('is-visible');
                io.unobserve(wall);
            });
        }, { threshold: 0.16 });
        io.observe(wall);
    }

    /* ------------------------------------------------------------
       9. Finale mission scroll-fill ([data-fill])
       ------------------------------------------------------------ */
    function initMissionFill() {
        const el = document.querySelector('[data-fill]');
        if (!el) return;

        el.style.setProperty('--fill', '0%');

        const setFill = (p) => {
            const pct = clamp(p, 0, 1) * 106;
            el.style.setProperty('--fill', `${pct.toFixed(1)}%`);
        };

        if (window.gsap && window.ScrollTrigger) {
            window.gsap.registerPlugin(window.ScrollTrigger);
            window.ScrollTrigger.create({
                trigger: el,
                start: 'top 86%',
                end: 'bottom 42%',
                scrub: 0.45,
                onUpdate: (self) => setFill(self.progress)
            });
        } else {
            const onScroll = () => {
                const rect = el.getBoundingClientRect();
                const startY = window.innerHeight * 0.86;
                const endY = window.innerHeight * 0.42;
                const total = Math.max(rect.height + (startY - endY), 1);
                setFill((startY - rect.top) / total);
            };
            window.addEventListener('scroll', onScroll, { passive: true });
            onScroll();
        }
    }

    /* ------------------------------------------------------------
       10. Magnetic buttons ([data-magnetic], fine pointer only)
       ------------------------------------------------------------ */
    function initMagnetic() {
        if (!window.matchMedia('(pointer: fine)').matches) return;
        document.querySelectorAll('[data-magnetic]').forEach((btn) => {
            btn.addEventListener('mousemove', (e) => {
                const r = btn.getBoundingClientRect();
                const x = (e.clientX - r.left - r.width * 0.5) * 0.22;
                const y = (e.clientY - r.top - r.height * 0.5) * 0.22;
                btn.style.setProperty('--mx', `${x.toFixed(1)}px`);
                btn.style.setProperty('--my', `${y.toFixed(1)}px`);
            });
            btn.addEventListener('mouseleave', () => {
                btn.style.setProperty('--mx', '0px');
                btn.style.setProperty('--my', '0px');
            });
        });
    }

    /* ------------------------------------------------------------
       Boot
       ------------------------------------------------------------ */
    initReveals();
    initHeroParallax();
    initCounters();
    initTimeline();
    initAnatomy();
    initDeliveryRail();
    initTeamRing();
    initLogoWall();
    initMissionFill();
    initMagnetic();

    if (window.lucide && typeof window.lucide.createIcons === 'function') {
        window.lucide.createIcons();
    }

    // Refresh ScrollTrigger once images / fonts finish settling
    window.addEventListener('load', () => {
        if (window.ScrollTrigger) window.ScrollTrigger.refresh();
    });
    window.addEventListener('site-language-change', () => {
        if (window.ScrollTrigger) {
            requestAnimationFrame(() => window.ScrollTrigger.refresh());
        }
    });
})();
