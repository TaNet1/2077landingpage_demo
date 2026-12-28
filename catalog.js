(function () {
    'use strict';

    const revealItems = Array.from(document.querySelectorAll('[data-catalog-reveal]'));
    if (revealItems.length) {
        document.body.classList.add('catalog-motion');
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reduceMotion || !('IntersectionObserver' in window)) {
            revealItems.forEach((item) => item.classList.add('is-visible'));
        } else {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    entry.target.classList.add('is-visible');
                    observer.unobserve(entry.target);
                });
            }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });
            revealItems.forEach((item, index) => {
                item.style.transitionDelay = `${Math.min(index % 3, 2) * 55}ms`;
                observer.observe(item);
            });
        }
    }

    // Interactive product selector on products.html
    const selector = document.querySelector('[data-product-selector]');
    if (!selector) return;

    const tr = (s) => (window.__i18nTr ? window.__i18nTr(s) : s);
    const spaceBtns = Array.from(selector.querySelectorAll('[data-sel-space]'));
    const modeBtns = Array.from(selector.querySelectorAll('[data-sel-mode]'));
    const outBadge = selector.querySelector('[data-sel-badge]');
    const outTitle = selector.querySelector('[data-sel-title]');
    const outDesc = selector.querySelector('[data-sel-desc]');
    const outStack = selector.querySelector('[data-sel-stack]');
    const outDetail = selector.querySelector('[data-sel-detail]');
    const outContact = selector.querySelector('[data-sel-contact]');

    const MATRIX = {
        flagship: {
            badge: '旗舰主入口组合',
            title: '幻真 Pro + 幻真软件 + 幻真 CMS',
            desc: '适合大堂、主中庭与旗舰展厅。75 寸 4K 立式大屏具备远距离视觉锚点，在主动迎宾的同时兼顾品牌展示与深度问答。',
            stack: ['75 寸 4K 旗舰大屏', '远场主动迎宾', '大屏信息同屏呈现', 'CMS 统一运营'],
            detailHref: 'product-pro.html',
            detailLabel: '查看幻真 Pro',
            contactHref: 'contact.html?topic=product-demo'
        },
        pilot: {
            badge: '轻量快速试点组合',
            title: '幻真 Nano + 幻真软件 + 幻真 CMS',
            desc: '适合服务台、楼层入口、窗口咨询区及单点验证。24 寸一体机占地紧凑、部署门槛低，跑通高频问答后可标准化多点复制。',
            stack: ['24 寸交互触控屏', '占地紧凑易部署', '单点快速验证', '标准化多点复制'],
            detailHref: 'product-nano.html',
            detailLabel: '查看幻真 Nano',
            contactHref: 'contact.html?topic=pilot'
        },
        mobile: {
            badge: '自主移动讲解组合',
            title: '幻真 Robo + 幻真软件 + 幻真 CMS',
            desc: '适合博物馆、科技馆、企业展厅与景区游客中心。55 寸透明 OLED 结合 SLAM 建图与智能避障，承担巡游迎宾与多展点陪同讲解。',
            stack: ['55 寸透明 OLED', 'SLAM 自主导航避障', '多点位停靠讲解', '人工安全接管'],
            detailHref: 'product-robo.html',
            detailLabel: '查看幻真 Robo',
            contactHref: 'contact.html?topic=product-demo'
        },
        omni: {
            badge: '全渠道协同组合',
            title: '幻真 Omni + 线下终端 + 幻真 CMS',
            desc: '把同一套 Agent 能力与知识库同步覆盖网页、H5、小程序与线下终端，实现到访前咨询、现场服务与离场后跟进的统一运营。',
            stack: ['Web / 小程序 / APP', '线上线下共享知识', '跨端路线接力', '统一数据分析'],
            detailHref: 'product-huanzhen.html',
            detailLabel: '查看幻真软件',
            contactHref: 'contact.html?topic=cms-demo'
        }
    };

    const SPACE_NOTES = {
        mall: '商业综合体建议同步整理商铺 POI、餐饮楼层、活动排期与会员/停车入口。',
        public: '政务与金融场景建议优先划定公开咨询范围、私有化部署要求与人工受理边界。',
        culture: '展馆与景区建议按参观主线拆分展项知识，并结合客流配置定点或移动路线。',
        enterprise: '企业与酒店场景建议结合多语言接待、VIP 迎宾及夜间值守需求组合点位。'
    };

    let curSpace = 'mall';
    let curMode = 'flagship';

    const renderSelector = () => {
        const rec = MATRIX[curMode] || MATRIX.flagship;
        const note = SPACE_NOTES[curSpace] || '';
        spaceBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.selSpace === curSpace)));
        modeBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.selMode === curMode)));
        if (outBadge) outBadge.textContent = tr(rec.badge);
        if (outTitle) outTitle.textContent = tr(rec.title);
        if (outDesc) outDesc.textContent = `${tr(rec.desc)} ${tr(note)}`.trim();
        if (outStack) outStack.innerHTML = rec.stack.map((s) => `<span>${tr(s)}</span>`).join('');
        if (outDetail) {
            outDetail.href = rec.detailHref;
            outDetail.textContent = tr(rec.detailLabel);
        }
        if (outContact) outContact.href = rec.contactHref;
    };

    spaceBtns.forEach((btn) => btn.addEventListener('click', () => { curSpace = btn.dataset.selSpace; renderSelector(); }));
    modeBtns.forEach((btn) => btn.addEventListener('click', () => { curMode = btn.dataset.selMode; renderSelector(); }));
    window.addEventListener('site-language-change', renderSelector);
    renderSelector();
})();
