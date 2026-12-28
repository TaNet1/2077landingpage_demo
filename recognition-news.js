(function () {
    'use strict';

    // Verified public coverage and company updates. Keep the metadata aligned
    // with the linked source pages when adding or revising entries.
    const newsItems = [
        {
            source: '前海梦工场',
            cover: 'assets/space-enterprise.webp',
            date: '2026-01-15',
            title: '幻影未来AI数字人应用香港信和集团多项物业',
            url: 'https://ehub.hk.cn/zh/information_and_activities/infoDetail/297?titleKey=infoDetail'
        },
        {
            source: '幻影未来',
            cover: 'assets/space-retail.webp',
            date: '2025-02-21',
            title: '幻影未来受邀英伟达新春答谢会 AI时代新未来',
            url: 'https://www.withufuture.com/news/17.html'
        },
        {
            source: '幻影未来',
            cover: 'assets/space-public.webp',
            date: '2024-08-19',
            title: '海创会医疗数字人亮相 AI智医助理智慧医疗2.0',
            url: 'https://www.withufuture.com/news/12.html'
        },
        {
            source: '幻影未来',
            cover: 'assets/space-culture.webp',
            date: '2024-08-19',
            title: '第二十五届高交会开幕 新技术新产品集中亮相',
            url: 'https://www.withufuture.com/news/10.html'
        },
        {
            source: '幻影未来',
            cover: 'assets/space-transport.webp',
            date: '2024-08-19',
            title: '大湾区建设一线观察 深圳幻影未来入驻前海深港青年梦工场',
            url: 'https://www.withufuture.com/news/9.html'
        },
        {
            source: '幻影未来',
            cover: 'assets/space-enterprise.webp',
            date: '2024-08-19',
            title: '粤港澳大湾区建设成效集中采访活动走进梦工场幻影未来',
            url: 'https://www.withufuture.com/news/8.html'
        }
    ];

    const createCard = (item, duplicate) => {
        const card = document.createElement('a');
        card.className = 'rc-media';
        card.href = item.url;
        card.target = '_blank';
        card.rel = 'noopener noreferrer';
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
