(function () {
    'use strict';

    // Replace these fields with verified article metadata when the final media
    // list is available. Each card already supports an independent external URL.
    const newsItems = [
        { source: '央视 CCTV', cover: 'assets/space-enterprise.webp' },
        { source: '中国日报', cover: 'assets/space-retail.webp' },
        { source: '深圳卫视', cover: 'assets/space-public.webp' },
        { source: '人民网', cover: 'assets/space-culture.webp' },
        { source: '新华网', cover: 'assets/space-transport.webp' },
        { source: '36氪', cover: 'assets/avatar-1_half-clean.png' }
    ].map((item) => ({
        date: '发布日期待补充',
        title: '报道标题待补充',
        url: 'news.html',
        ...item
    }));

    const createCard = (item, duplicate) => {
        const card = document.createElement('a');
        card.className = 'rc-media';
        card.href = item.url;
        if (duplicate) card.tabIndex = -1;

        const cover = document.createElement('span');
        cover.className = 'rc-media-cover';

        const image = document.createElement('img');
        image.src = item.cover;
        image.alt = '';
        image.loading = 'lazy';
        image.decoding = 'async';

        const source = document.createElement('span');
        source.className = 'rc-media-source';
        source.textContent = item.source;

        const body = document.createElement('span');
        body.className = 'rc-media-body';

        const date = document.createElement('span');
        date.className = 'rc-media-date';
        date.textContent = item.date;

        const title = document.createElement('strong');
        title.className = 'rc-media-title';
        title.textContent = item.title;

        const arrow = document.createElement('span');
        arrow.className = 'rc-media-arrow';
        arrow.setAttribute('aria-hidden', 'true');
        arrow.innerHTML = '<i data-lucide="arrow-up-right"></i>';

        cover.append(image, source);
        body.append(date, title, arrow);
        card.append(cover, body);
        return card;
    };

    const createGroup = (duplicate) => {
        const group = document.createElement('div');
        group.className = 'rc-media-group';
        if (duplicate) group.setAttribute('aria-hidden', 'true');
        newsItems.forEach((item) => group.appendChild(createCard(item, duplicate)));
        return group;
    };

    const root = document.getElementById('recognitionNews');
    if (!root) return;

    const track = document.createElement('div');
    track.className = 'rc-track';
    track.append(createGroup(false), createGroup(true));
    root.replaceChildren(track);
})();
