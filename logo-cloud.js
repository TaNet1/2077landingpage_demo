(function () {
    'use strict';

    const IMAGE_PATTERN = /\.(png|jpe?g|webp|svg|gif)$/i;

    function initLogoCloud() {
        const root = document.getElementById('logoCloud');
        if (!root) return;
        const assetVersion = Date.now().toString(36);

        const tracks = [
            document.getElementById('lcRow1'),
            document.getElementById('lcRow2'),
            document.getElementById('lcRow3')
        ];
        if (tracks.some((track) => !track)) return;

        const makeLogo = (file) => {
            const item = document.createElement('span');
            item.className = 'lc-item';

            const image = document.createElement('img');
            image.src = `assets/logos/${encodeURIComponent(file)}?v=${assetVersion}`;
            image.alt = file.replace(/\.[^.]+$/, '');
            image.className = 'lc-logo';
            image.decoding = 'async';
            image.draggable = false;
            image.addEventListener('error', () => item.remove(), { once: true });

            item.appendChild(image);
            return item;
        };

        const makeGroup = (files) => {
            const group = document.createElement('div');
            group.className = 'lc-group';
            files.forEach((file) => group.appendChild(makeLogo(file)));
            return group;
        };

        const settle = (image) => (image.complete ? Promise.resolve() : new Promise((resolve) => {
            image.addEventListener('load', resolve, { once: true });
            image.addEventListener('error', resolve, { once: true });
        }));

        const render = async (rawFiles) => {
            const files = [...new Set(rawFiles.map((file) => file.trim()))].filter((file) => IMAGE_PATTERN.test(file));
            if (!files.length) {
                root.hidden = true;
                return;
            }

            const rows = [[], [], []];
            files.forEach((file, index) => rows[index % rows.length].push(file));

            const groups = rows.map((rowFiles, index) => {
                const track = tracks[index];
                const sequence = index === 1 ? [...rowFiles].reverse() : rowFiles;
                const group = makeGroup(sequence);
                track.replaceChildren(group);
                track.style.setProperty('--lc-duration', `${Math.max(38, sequence.length * 4.5)}s`);
                return group;
            });

            await Promise.all(Array.from(root.querySelectorAll('.lc-logo'), settle));

            groups.forEach((group, index) => {
                tracks[index].appendChild(group.cloneNode(true));
                tracks[index].classList.add('is-ready');
            });
        };

        const readDirectoryListing = async () => {
            const response = await fetch('assets/logos/', { cache: 'no-store' });
            if (!response.ok) return [];
            const html = await response.text();
            const doc = new DOMParser().parseFromString(html, 'text/html');
            return Array.from(doc.querySelectorAll('a')).map((anchor) => {
                const title = anchor.getAttribute('title');
                const href = anchor.getAttribute('href') || '';
                const candidate = title || href.split('/').filter(Boolean).pop() || anchor.textContent || '';
                try { return decodeURIComponent(candidate.trim()); } catch (error) { return candidate.trim(); }
            }).filter((file) => IMAGE_PATTERN.test(file));
        };

        const readManifest = async () => {
            const response = await fetch('assets/logos/manifest.json', { cache: 'no-store' });
            if (!response.ok) return [];
            const files = await response.json();
            return Array.isArray(files) ? files : [];
        };

        const build = async () => {
            try {
                const directoryFiles = await readDirectoryListing();
                if (directoryFiles.length) {
                    await render(directoryFiles);
                    return;
                }
            } catch (error) {}

            try {
                await render(await readManifest());
            } catch (error) {
                root.hidden = true;
            }
        };

        if (typeof IntersectionObserver === 'function') {
            let built = false;
            const loadObserver = new IntersectionObserver((entries) => {
                if (!built && entries.some((entry) => entry.isIntersecting)) {
                    built = true;
                    loadObserver.disconnect();
                    build();
                }
            }, { rootMargin: '600px 0px' });
            loadObserver.observe(root);

            const playObserver = new IntersectionObserver((entries) => {
                entries.forEach((entry) => root.classList.toggle('lc-inview', entry.isIntersecting));
            }, { rootMargin: '120px 0px', threshold: 0.01 });
            playObserver.observe(root);
            window.addEventListener('pagehide', () => { loadObserver.disconnect(); playObserver.disconnect(); }, { once: true });
        } else {
            root.classList.add('lc-inview');
            build();
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initLogoCloud, { once: true });
    } else {
        initLogoCloud();
    }
})();
