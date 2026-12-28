(function () {
    const section = document.querySelector('#capabilities');
    if (!section) return;

    const cards = Array.from(section.querySelectorAll('[data-pc-card]'));
    const hasGsap = window.gsap && window.ScrollTrigger;

    if (hasGsap) {
        window.gsap.registerPlugin(window.ScrollTrigger);

        [['.pc-eyebrow', 0], ['.pc-title', .08], ['.pc-sub', .14], ['.pc-arch', .2]].forEach(([sel, delay]) => {
            const el = section.querySelector(sel);
            if (!el) return;
            window.gsap.fromTo(el, { autoAlpha: 0, y: 26 }, {
                autoAlpha: 1,
                y: 0,
                duration: .85,
                delay,
                ease: 'power3.out',
                clearProps: 'opacity,visibility,transform',
                scrollTrigger: { trigger: section, start: 'top 78%', once: true }
            });
        });

        cards.forEach((card, index) => {
            window.gsap.fromTo(card, { autoAlpha: 0, y: 34 }, {
                autoAlpha: 1,
                y: 0,
                duration: .8,
                // stagger within a visual row, not across the whole grid
                delay: (index % 3) * .09,
                ease: 'power3.out',
                clearProps: 'opacity,visibility,transform',
                scrollTrigger: { trigger: card, start: 'top 88%', once: true }
            });
        });

        window.addEventListener('load', () => window.ScrollTrigger.refresh(), { once: true });
    }

    // Card micro-interactions key off `.is-live` (see capabilities.css): they play on
    // entering the viewport — the site convention — and reset on leaving so a return
    // visit replays them. Hover triggers the same states via :is() for pointer users.
    const liveRatio = 0.3;
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            entry.target.classList.toggle('is-live', entry.isIntersecting && entry.intersectionRatio >= liveRatio);
        });
    }, { threshold: [0, liveRatio, 0.6] });

    cards.forEach((card) => observer.observe(card));

    /* Card 01 is a scripted pipeline rather than a single hover state: five service
       asks take turns running input → parser → output. All five live in the DOM
       (i18n only translates nodes present at load), so this just moves `is-on`
       between them and drives the stage classes. */
    function initIntentPlayer(root) {
        const group = (sel) => Array.from(root.querySelectorAll(sel));
        const lanes = [group('.pc-u1-say'), group('.pc-u1-route'), group('.pc-u1-fset'), group('.pc-u1-out')];
        const total = lanes[0].length;
        if (!total) return;

        const stages = ['is-scanning', 'is-scanned', 'is-parsing', 'is-parsed', 'is-speaking'];
        const nodes = { n1: root.querySelector('.pc-u1-n1'), n2: root.querySelector('.pc-u1-n2'), n3: root.querySelector('.pc-u1-n3') };
        const lines = [root.querySelector('.pc-u1-line1'), root.querySelector('.pc-u1-line2')];

        const cast = (index) => lanes.forEach((lane) => lane.forEach((el, i) => el.classList.toggle('is-on', i === index)));

        const reset = () => {
            root.classList.remove(...stages);
            Object.values(nodes).forEach((n) => n.classList.remove('is-in'));
            lines.forEach((l) => l.classList.remove('is-flow'));
        };

        // `token` invalidates an in-flight timeline: a run that is stopped mid-way
        // must not keep stamping classes over the run that replaces it.
        let token = 0;
        let scene = 0;
        let timer = null;

        const step = (ms) => new Promise((resolve) => { timer = setTimeout(resolve, ms); });

        async function run(my) {
            while (my === token) {
                reset();
                cast(scene);
                root.dataset.route = String(scene);
                await step(420); if (my !== token) return;

                nodes.n1.classList.add('is-in');
                await step(520); if (my !== token) return;

                root.classList.add('is-scanning');
                await step(440); if (my !== token) return;
                root.classList.add('is-scanned');
                await step(520); if (my !== token) return;

                lines[0].classList.add('is-flow');
                await step(340); if (my !== token) return;
                nodes.n2.classList.add('is-in');
                root.classList.add('is-parsing');
                await step(260); if (my !== token) return;
                root.classList.add('is-parsed');
                await step(1750); if (my !== token) return;

                lines[1].classList.add('is-flow');
                await step(320); if (my !== token) return;
                nodes.n3.classList.add('is-in');
                root.classList.add('is-speaking');
                await step(2700); if (my !== token) return;

                scene = (scene + 1) % total;
            }
        }

        const stop = () => { token++; clearTimeout(timer); timer = null; reset(); };

        let playing = false;
        const gate = new IntersectionObserver((entries) => {
            const wants = entries.some((e) => e.isIntersecting && e.intersectionRatio >= 0.3);
            if (wants === playing) return;
            playing = wants;
            if (wants) run(++token); else stop();
        }, { threshold: [0, 0.3, 0.6] });

        gate.observe(root);
        window.addEventListener('pagehide', () => { gate.disconnect(); stop(); }, { once: true });
    }

    const intent = section.querySelector('[data-pc-intent]');
    if (intent) initIntentPlayer(intent);

    // Full-stack 4-layer architecture rail: hover/focus selects, gentle auto-step when in view
    const arch = section.querySelector('[data-pc-arch]');
    if (arch) {
        const layers = Array.from(arch.querySelectorAll('[data-arch-idx]'));
        if (layers.length) {
            let archIdx = 0;
            let archTimer = null;
            let archPaused = false;
            let archInView = false;

            const setArch = (n) => {
                archIdx = (n + layers.length) % layers.length;
                layers.forEach((el, i) => el.classList.toggle('is-active', i === archIdx));
            };

            const stopArch = () => {
                if (archTimer) { clearInterval(archTimer); archTimer = null; }
            };
            const startArch = () => {
                stopArch();
                if (!archInView || archPaused) return;
                archTimer = setInterval(() => setArch(archIdx + 1), 3200);
            };

            layers.forEach((el, i) => {
                el.addEventListener('mouseenter', () => { archPaused = true; stopArch(); setArch(i); });
                el.addEventListener('click', () => { archPaused = true; stopArch(); setArch(i); });
            });
            arch.addEventListener('mouseleave', () => { archPaused = false; startArch(); });

            const archIO = new IntersectionObserver((entries) => {
                archInView = entries.some((e) => e.isIntersecting);
                if (archInView) startArch(); else stopArch();
            }, { threshold: 0.25 });
            archIO.observe(arch);
            window.addEventListener('pagehide', () => { archIO.disconnect(); stopArch(); }, { once: true });
        }
    }

    // Card 03 Multilingual runtime: click to switch 普通话 / 粤语 / English + auto-cycle in view
    const u3 = section.querySelector('[data-pc-u3]');
    if (u3) {
        const langs = ['cn', 'hk', 'en'];
        const opts = Array.from(u3.querySelectorAll('[data-u3-opt]'));
        let idx = 0;
        let u3Timer = null;
        let u3Paused = false;
        let u3InView = false;

        const setLang = (lang) => {
            const nextIdx = langs.indexOf(lang);
            if (nextIdx < 0) return;
            idx = nextIdx;
            u3.dataset.lang = lang;
            opts.forEach((btn) => {
                const active = btn.dataset.u3Opt === lang;
                btn.setAttribute('aria-pressed', String(active));
            });
        };

        const stopU3 = () => {
            if (u3Timer) { clearInterval(u3Timer); u3Timer = null; }
        };
        const startU3 = () => {
            stopU3();
            if (!u3InView || u3Paused) return;
            u3Timer = setInterval(() => setLang(langs[(idx + 1) % langs.length]), 3600);
        };

        opts.forEach((btn) => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                setLang(btn.dataset.u3Opt);
                startU3();
            });
        });

        const u3Card = u3.closest('[data-pc-card]') || u3;
        u3Card.addEventListener('mouseenter', () => { u3Paused = true; stopU3(); });
        u3Card.addEventListener('mouseleave', () => { u3Paused = false; startU3(); });

        const u3IO = new IntersectionObserver((entries) => {
            u3InView = entries.some((e) => e.isIntersecting);
            if (u3InView) startU3(); else stopU3();
        }, { threshold: 0.25 });
        u3IO.observe(u3Card);
        setLang('cn');
        window.addEventListener('pagehide', () => { u3IO.disconnect(); stopU3(); }, { once: true });
    }

    window.addEventListener('pagehide', () => observer.disconnect(), { once: true });
})();
