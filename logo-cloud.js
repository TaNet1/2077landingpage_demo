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
            image.src = `logo_cloud/${encodeURIComponent(file)}?v=${assetVersion}`;
            image.alt = file.replace(/\.[^.]+$/, '');
            image.className = 'lc-logo';
            image.loading = 'lazy';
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

        const render = (rawFiles) => {
            const files = [...new Set(rawFiles.map((file) => file.trim()))].filter((file) => IMAGE_PATTERN.test(file));
            if (!files.length) {
                root.hidden = true;
                return;
            }

            const rows = [[], [], []];
            files.forEach((file, index) => rows[index % rows.length].push(file));

            rows.forEach((rowFiles, index) => {
                const track = tracks[index];
                const sequence = index === 1 ? [...rowFiles].reverse() : rowFiles;
                const group = makeGroup(sequence);
                track.replaceChildren(group, group.cloneNode(true));
                track.style.setProperty('--lc-duration', `${Math.max(38, sequence.length * 4.5)}s`);
                requestAnimationFrame(() => track.classList.add('is-ready'));
            });
        };

        const readDirectoryListing = async () => {
            const response = await fetch('logo_cloud/', { cache: 'no-store' });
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
            const response = await fetch('logo_cloud/manifest.json', { cache: 'no-store' });
            if (!response.ok) return [];
            const files = await response.json();
            return Array.isArray(files) ? files : [];
        };

        (async () => {
            try {
                const directoryFiles = await readDirectoryListing();
                if (directoryFiles.length) {
                    render(directoryFiles);
                    return;
                }
            } catch (error) {}

            try {
                render(await readManifest());
            } catch (error) {
                root.hidden = true;
            }
        })();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initLogoCloud, { once: true });
    } else {
        initLogoCloud();
    }
})();
