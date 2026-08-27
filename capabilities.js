(function () {
    const section = document.querySelector('#capabilities');
    if (!section) return;

    const cards = Array.from(section.querySelectorAll('[data-pc-card]'));
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const hasGsap = window.gsap && window.ScrollTrigger;

    if (hasGsap && !reduceMotion) {
        window.gsap.registerPlugin(window.ScrollTrigger);

        [['.pc-eyebrow', 0], ['.pc-title', .08], ['.pc-sub', .16]].forEach(([sel, delay]) => {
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
    const liveRatio = reduceMotion ? 0.05 : 0.35;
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

        // Reduced motion: hold one scenario fully revealed instead of cycling.
        if (reduceMotion) {
            cast(0);
            root.classList.add('is-scanned', 'is-parsed');
            Object.values(nodes).forEach((n) => n.classList.add('is-in'));
            lines.forEach((l) => l.classList.add('is-flow'));
            return;
        }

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

    window.addEventListener('pagehide', () => observer.disconnect(), { once: true });
})();
