(function () {
    const path = location.pathname.split('/').pop() || 'index.html';
    const isIndex = path === 'index.html' || path === '';
    const isThemeDark = !!(document.body && document.body.classList.contains('theme-dark'));
    const contactHref = 'contact.html';
    const navShellMode = isIndex || isThemeDark ? '' : ' nav-light';

    // Lucide ships no brand marks, so the WhatsApp glyph is inlined (simple-icons).
    const WHATSAPP_SVG = '<svg class="sf-icon-brand" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/></svg>';

    const NAV = `
    <nav class="fixed top-0 w-full z-50 transition-all duration-300" id="navbar">
        <div class="site-nav-shell${navShellMode} w-full max-w-none mx-0 flex justify-between items-center gap-5">
            <a href="index.html" class="flex items-center shrink-0">
                <span class="nav-logo-mark" aria-label="2077.AI">
                    <img src="assets/logo.svg" alt="" class="nav-logo-img nav-logo-light">
                    <img src="assets/logo-dark.svg" alt="" class="nav-logo-img nav-logo-dark">
                </span>
            </a>

            <div class="hidden lg:flex nav-menu">
                <a href="index.html" class="nav-top">首页</a>
                <div class="nav-group">
                    <a href="products.html" class="nav-top">产品 <i data-lucide="chevron-down" class="w-3.5 h-3.5 nav-caret"></i></a>
                    <div class="mega-menu">
                        <div class="mega-split">
                            <div class="mega-list">
                                <div class="mega-section-label">软件</div>
                                <a href="product-huanzhen.html" class="mega-link mega-option" data-preview="huanzhen"><span class="mega-icon"><i data-lucide="sparkles" class="w-5 h-5"></i></span><span><h5>幻真</h5><p>会听、会想、会说的 AI 虚拟员工。</p></span></a>
                                <a href="product-cms.html" class="mega-link mega-option" data-preview="cms"><span class="mega-icon"><i data-lucide="layout-dashboard" class="w-5 h-5"></i></span><span><h5>幻真CMS</h5><p>教她新知识，看大家都在问什么。</p></span></a>
                                <a href="product-omni.html" class="mega-link mega-option" data-preview="omni"><span class="mega-icon"><i data-lucide="panels-top-left" class="w-5 h-5"></i></span><span><h5>幻真Omni</h5><p>同一个她，也在网页、小程序和 App 里。</p></span></a>
                                <div class="mega-section-label">硬件</div>
                                <a href="product-nano.html" class="mega-link mega-option" data-preview="nano"><span class="mega-icon"><i data-lucide="tablet-smartphone" class="w-5 h-5"></i></span><span><h5>幻真 Nano</h5><p>24 寸，放在服务台边就能用。</p></span></a>
                                <a href="product-pro.html" class="mega-link mega-option" data-preview="pro"><span class="mega-icon"><i data-lucide="monitor" class="w-5 h-5"></i></span><span><h5>幻真 Pro</h5><p>75 寸 4K 大屏，和真人一样高。</p></span></a>
                                <a href="product-robo.html" class="mega-link mega-option" data-preview="robo"><span class="mega-icon"><i data-lucide="bot" class="w-5 h-5"></i></span><span><h5>幻真 Robo</h5><p>会自己走路的讲解员，屏幕是透明的。</p></span></a>
                            </div>
                            <div class="mega-preview">
                                <div class="mega-preview-card preview-nano"><div class="mega-preview-visual is-product" style="background-image:url('assets/cut-nano.webp')"></div><div class="mega-preview-copy"><h4>小地方也放得下</h4><p>电梯口、服务台、走廊尽头，一层一台也不占地方。</p></div></div>
                                <div class="mega-preview-card preview-pro"><div class="mega-preview-visual is-product" style="background-image:url('assets/cut-pro.webp')"></div><div class="mega-preview-copy"><h4>十米外就看见她</h4><p>适合大堂和正门。人走近，她就会主动打招呼。</p></div></div>
                                <div class="mega-preview-card preview-robo"><div class="mega-preview-visual is-product" style="background-image:url('assets/cut-robo.webp')"></div><div class="mega-preview-copy"><h4>她带你走过去</h4><p>认得路，会避开人，没电了自己回去充。</p></div></div>
                                <div class="mega-preview-card active preview-huanzhen"><div class="mega-preview-visual" style="background-image:url('assets/clips/kiko-close.webp')"></div><div class="mega-preview-copy"><h4>开口就能聊</h4><p>从一句话开始，看她怎么听懂、查到、说出来，再把画面调给你看。</p></div></div>
                                <div class="mega-preview-card preview-cms"><div class="mega-preview-visual" style="background-image:var(--console)"></div><div class="mega-preview-copy"><h4>你来管，她来做</h4><p>改答案、换形象、看数据，一个网页就够。</p></div></div>
                                <div class="mega-preview-card preview-omni"><div class="mega-preview-visual is-product" style="background-image:url('assets/cut-omni.webp')"></div><div class="mega-preview-copy"><h4>回到家也能接着问</h4><p>来之前问交通，走了以后问售后，她都记得你聊到哪里。</p></div></div>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="nav-group">
                    <a href="solutions.html" class="nav-top">解决方案 <i data-lucide="chevron-down" class="w-3.5 h-3.5 nav-caret"></i></a>
                    <div class="mega-menu" style="min-width: 720px;">
                        <div class="mega-split">
                            <div class="mega-list">
                                <a href="solution-mall.html" class="mega-link mega-option" data-preview="mall"><span class="mega-icon"><i data-lucide="building-2" class="w-5 h-5"></i></span><span><h5>商业综合体</h5><p>找店、停车、吃饭，一问就知道。</p></span></a>
                                <a href="solution-gov.html" class="mega-link mega-option" data-preview="gov"><span class="mega-icon"><i data-lucide="landmark" class="w-5 h-5"></i></span><span><h5>政务公共服务</h5><p>带什么材料，去哪个窗口。</p></span></a>
                                <a href="solution-tourism.html" class="mega-link mega-option" data-preview="tourism"><span class="mega-icon"><i data-lucide="map" class="w-5 h-5"></i></span><span><h5>文旅景区</h5><p>路线、故事和下一场演出。</p></span></a>
                                <a href="solution-exhibit.html" class="mega-link mega-option" data-preview="exhibit"><span class="mega-icon"><i data-lucide="presentation" class="w-5 h-5"></i></span><span><h5>展厅导览</h5><p>同一件展品，讲给孩子也讲给行家。</p></span></a>
                                <a href="solution-hotel.html" class="mega-link mega-option" data-preview="hotel"><span class="mega-icon"><i data-lucide="plane" class="w-5 h-5"></i></span><span><h5>酒店机场</h5><p>凌晨两点，也用你的语言回答。</p></span></a>
                                <a href="solution-finance.html" class="mega-link mega-option" data-preview="finance"><span class="mega-icon"><i data-lucide="badge-dollar-sign" class="w-5 h-5"></i></span><span><h5>银行金融</h5><p>该她答的她答，该人来的交给人。</p></span></a>
                            </div>
                            <div class="mega-preview">
                                <div class="mega-preview-card active preview-mall"><div class="mega-preview-visual" style="background-image:url('assets/set/mall.webp')"></div><div class="mega-preview-copy"><h4>跟着顾客坐一趟电梯</h4><p>从停车场到影院，每一层都有人问，每一层都有人答。</p></div></div>
                                <div class="mega-preview-card preview-gov"><div class="mega-preview-visual" style="background-image:url('assets/set/public.webp')"></div><div class="mega-preview-copy"><h4>少跑一趟</h4><p>先问清楚再来，她还会打印一张清单给你。</p></div></div>
                                <div class="mega-preview-card preview-tourism"><div class="mega-preview-visual" style="background-image:url('assets/scene-scenic.webp')"></div><div class="mega-preview-copy"><h4>一天都有导游陪着</h4><p>从进门到离开，走到哪里就讲哪里的故事。</p></div></div>
                                <div class="mega-preview-card preview-exhibit"><div class="mega-preview-visual" style="background-image:url('assets/piece-bronze.webp')"></div><div class="mega-preview-copy"><h4>点一件展品，看她怎么讲</h4><p>换个人听，就换个讲法，还能一直追问。</p></div></div>
                                <div class="mega-preview-card preview-hotel"><div class="mega-preview-visual" style="background-image:url('assets/set/hotel.webp')"></div><div class="mega-preview-copy"><h4>几点来都有人在</h4><p>夜里到店、赶早班机、找早餐，24 小时都能问。</p></div></div>
                                <div class="mega-preview-card preview-finance"><div class="mega-preview-visual" style="background-image:url('assets/set/bank.webp')"></div><div class="mega-preview-copy"><h4>她知道什么不能答</h4><p>涉及账户和风险的事，马上转给工作人员。</p></div></div>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="nav-group">
                    <a href="cases.html" class="nav-top">落地案例 <i data-lucide="chevron-down" class="w-3.5 h-3.5 nav-caret"></i></a>
                    <div class="mega-menu">
                        <div class="mega-split">
                            <div class="mega-list">
                                <a href="case-sino.html" class="mega-link mega-option" data-preview="sino"><span class="mega-icon"><i data-lucide="building-2" class="w-5 h-5"></i></span><span><h5>香港信和集团</h5><p>从一座商场，走到四个地方。</p></span></a>
                                <a href="case-fire-education.html" class="mega-link mega-option" data-preview="fire"><span class="mega-icon"><i data-lucide="flame" class="w-5 h-5"></i></span><span><h5>天津应急消防研究所</h5><p>穿上消防服，带大家学急救。</p></span></a>
                                <a href="case-museum-exhibit.html" class="mega-link mega-option" data-preview="museum"><span class="mega-icon"><i data-lucide="landmark" class="w-5 h-5"></i></span><span><h5>博物馆与文化馆</h5><p>从一块立屏，到一整面墙。</p></span></a>
                                <a href="case-scenic-center.html" class="mega-link mega-option" data-preview="scenic"><span class="mega-icon"><i data-lucide="map" class="w-5 h-5"></i></span><span><h5>景区</h5><p>一天 230 位游客，一个个答。</p></span></a>
                            </div>
                            <div class="mega-preview">
                                <div class="mega-preview-card active preview-sino"><div class="mega-preview-visual" style="background-image:url('assets/cases/sino-crowd.webp')"></div><div class="mega-preview-copy"><h4>一周 561 个问题</h4><p>中港城、奥海城、朗壹中心、帝国中心，都有她。</p></div></div>
                                <div class="mega-preview-card preview-fire"><div class="mega-preview-visual" style="background-image:url('assets/cases/fire.webp')"></div><div class="mega-preview-copy"><h4>跟着她学救人</h4><p>按一按，试试你能不能找到心肺复苏的节奏。</p></div></div>
                                <div class="mega-preview-card preview-museum"><div class="mega-preview-visual" style="background-image:url('assets/cases/wenbo.webp')"></div><div class="mega-preview-copy"><h4>上海文博宫、邯郸博物馆</h4><p>屏幕有多大，她就能站多大。</p></div></div>
                                <div class="mega-preview-card preview-scenic"><div class="mega-preview-visual" style="background-image:url('assets/scene-scenic.webp')"></div><div class="mega-preview-copy"><h4>看看游客都问什么</h4><p>点开任何一位游客，看看他们的问题。</p></div></div>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="nav-group">
                    <a href="about-background.html" class="nav-top">关于 <i data-lucide="chevron-down" class="w-3.5 h-3.5 nav-caret"></i></a>
                    <div class="mega-menu">
                        <div class="mega-split">
                            <div class="mega-list">
                                <a href="about-background.html" class="mega-link mega-option" data-preview="about"><span class="mega-icon"><i data-lucide="info" class="w-5 h-5"></i></span><span><h5>关于我们</h5><p>从新浪爱问，到站在你面前的她。</p></span></a>
                                <a href="news.html" class="mega-link mega-option" data-preview="news"><span class="mega-icon"><i data-lucide="newspaper" class="w-5 h-5"></i></span><span><h5>新闻动态</h5><p>报道、活动和新产品。</p></span></a>
                                <a href="contact.html" class="mega-link mega-option" data-preview="contact"><span class="mega-icon"><i data-lucide="phone" class="w-5 h-5"></i></span><span><h5>联系我们</h5><p>说说你的现场，约一次真机演示。</p></span></a>
                            </div>
                            <div class="mega-preview">
                                <div class="mega-preview-card active preview-about"><div class="mega-preview-visual" style="background-image:url('assets/set/about.webp')"></div><div class="mega-preview-copy"><h4>我们一直在回答问题</h4><p>以前在网页上答，现在走到你面前答。</p></div></div>
                                <div class="mega-preview-card preview-news"><div class="mega-preview-visual" style="background-image:url('assets/cases/sino-olympian.webp')"></div><div class="mega-preview-copy"><h4>走进香港信和集团</h4><p>看看最近发生了什么。</p></div></div>
                                <div class="mega-preview-card preview-contact"><div class="mega-preview-visual" style="background-image:url('assets/cases/iflytek.webp')"></div><div class="mega-preview-copy"><h4>先认识一下？</h4><p>打电话、写邮件，或者来深圳前海坐坐。</p></div></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="flex items-center gap-3">
                <div class="relative" id="langSwitch">
                    <button class="nav-icon-btn w-11 h-11 flex items-center justify-center rounded-full transition-all" id="langBtn" type="button" aria-haspopup="true" aria-expanded="false" aria-label="切换语言 / Language"><i data-lucide="globe" class="w-[18px] h-[18px]"></i></button>
                    <div class="lang-menu absolute right-0 mt-2 w-36 bg-white rounded-2xl shadow-xl border border-gray-100 p-1.5 hidden" id="langMenu">
                        <button class="lang-opt" type="button" data-lang="zh-CN">简体中文</button>
                        <button class="lang-opt" type="button" data-lang="zh-HK">繁體中文</button>
                        <button class="lang-opt" type="button" data-lang="en">English</button>
                    </div>
                </div>
                <a href="${contactHref}" data-i18n-btn class="nav-contact-btn magnetic-btn gradient-bg text-white px-7 py-3 rounded-full text-sm font-semibold transition-all whitespace-nowrap hidden lg:inline-flex items-center">联系商务</a>
                <button class="nav-icon-btn w-11 h-11 lg:hidden flex items-center justify-center rounded-full transition-all" id="navHamburger" type="button" aria-label="菜单 / Menu" aria-controls="navMobile" aria-expanded="false"><i data-lucide="menu" class="w-5 h-5"></i></button>
            </div>
        </div>
    </nav>
    <div class="nav-mobile lg:hidden" id="navMobile" aria-hidden="true" inert>
        <a href="index.html">首页</a>
        <a href="products.html">产品</a>
        <a href="solutions.html">解决方案</a>
        <a href="cases.html">落地案例</a>
        <a href="about-background.html">关于</a>
        <a href="news.html">新闻动态</a>
        <a href="${contactHref}" class="nav-mobile-cta">联系商务</a>
    </div>`;

    const FOOTER = `
    <footer class="site-footer">
        <div class="site-footer-inner">
            <div class="flex flex-col xl:flex-row justify-between items-start gap-12 mb-16">
                <div class="site-footer-brand">
                    <a href="index.html" class="site-footer-logo" aria-label="2077.AI"><img src="assets/logo-dark.svg" alt="2077.AI"></a>
                    <p class="text-sm leading-relaxed mb-6">AI 虚拟员工，在真实的地方，回答真实的问题。</p>
                    <div class="flex gap-4">
                        <a href="https://www.2077.ai/" target="_blank" rel="noopener noreferrer" aria-label="2077.AI" class="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center text-gray-400 hover:text-white hover:border-purple-400 transition-all"><i data-lucide="globe" class="w-5 h-5" aria-hidden="true"></i></a>
                        <a href="news.html" aria-label="新闻动态" class="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center text-gray-400 hover:text-white hover:border-purple-400 transition-all"><i data-lucide="newspaper" class="w-5 h-5" aria-hidden="true"></i></a>
                        <a href="mailto:Molly@2077.ai" aria-label="邮件联系" class="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center text-gray-400 hover:text-white hover:border-purple-400 transition-all"><i data-lucide="mail" class="w-5 h-5" aria-hidden="true"></i></a>
                    </div>
                </div>
                <div class="site-footer-grid">
                    <div><h2 class="site-footer-heading"><a href="products.html">产品</a></h2><ul class="space-y-4 text-sm"><li><a href="product-huanzhen.html">幻真</a></li><li><a href="product-cms.html">幻真CMS</a></li><li><a href="product-omni.html">幻真Omni</a></li><li><a href="product-nano.html">幻真 Nano</a></li><li><a href="product-pro.html">幻真 Pro</a></li><li><a href="product-robo.html">幻真 Robo</a></li></ul></div>
                    <div><h2 class="site-footer-heading"><a href="solutions.html">解决方案</a></h2><ul class="space-y-4 text-sm"><li><a href="solution-mall.html">商业综合体</a></li><li><a href="solution-gov.html">政务公共服务</a></li><li><a href="solution-tourism.html">文旅景区</a></li><li><a href="solution-exhibit.html">展厅导览</a></li><li><a href="solution-hotel.html">酒店机场</a></li><li><a href="solution-finance.html">银行金融</a></li></ul></div>
                    <div><h2 class="site-footer-heading"><a href="cases.html">落地案例</a></h2><ul class="space-y-4 text-sm"><li><a href="case-sino.html">香港信和集团</a></li><li><a href="case-fire-education.html">天津应急消防研究所</a></li><li><a href="case-museum-exhibit.html">博物馆与文化馆</a></li><li><a href="case-scenic-center.html">景区</a></li></ul></div>
                    <div><h2 class="site-footer-heading"><a href="about-background.html">关于</a></h2><ul class="space-y-4 text-sm"><li><a href="about-background.html">关于我们</a></li><li><a href="news.html">新闻动态</a></li><li><a href="${contactHref}">联系我们</a></li></ul></div>
                </div>
            </div>
            <div class="site-footer-contact">
                <div class="sf-contact">
                    <span class="sf-contact-icon"><i data-lucide="map-pin"></i></span>
                    <span class="sf-contact-body"><span class="sf-contact-label">地址</span><span class="sf-contact-val">深圳前海深港青年梦工场北区 C 栋 202</span></span>
                </div>
                <a class="sf-contact" href="tel:+8618676387250">
                    <span class="sf-contact-icon"><i data-lucide="phone"></i></span>
                    <span class="sf-contact-body"><span class="sf-contact-label">电话</span><span class="sf-contact-val">(+86) 186 7638 7250</span></span>
                </a>
                <a class="sf-contact" href="mailto:Molly@2077.ai">
                    <span class="sf-contact-icon"><i data-lucide="mail"></i></span>
                    <span class="sf-contact-body"><span class="sf-contact-label">邮箱</span><span class="sf-contact-val">Molly@2077.ai</span></span>
                </a>
                <a class="sf-contact" href="https://wa.me/85368618415" target="_blank" rel="noopener noreferrer">
                    <span class="sf-contact-icon">${WHATSAPP_SVG}</span>
                    <span class="sf-contact-body"><span class="sf-contact-label">WhatsApp</span><span class="sf-contact-val">(+853) 6861 8415</span></span>
                </a>
            </div>
            <div class="flex flex-col md:flex-row justify-between items-center pt-10 border-t border-white/10 text-xs">
                <p>© 2026 2077.AI · 幻影未来 版权所有</p>
                <div class="flex gap-8 mt-4 md:mt-0"><a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener noreferrer">粤ICP备20065272号-1</a></div>
            </div>
        </div>
    </footer>`;

    const FAB = `
    <div class="fab" id="fab">
        <div class="fab-menu" id="fabMenu" aria-hidden="true" inert>
            <a href="tel:+8618676387250" class="fab-item"><i data-lucide="phone" class="w-4 h-4 text-purple-400"></i><div>电话咨询<br><b>(+86) 186 7638 7250</b></div></a>
            <a href="${contactHref}" class="fab-item"><i data-lucide="calendar-check" class="w-4 h-4 text-purple-400"></i><div>联系商务</div></a>
            <a href="mailto:Molly@2077.ai" class="fab-item"><i data-lucide="mail" class="w-4 h-4 text-purple-400"></i><div>邮件联系</div></a>
        </div>
        <button class="fab-main" id="fabMain" type="button" aria-controls="fabMenu" aria-expanded="false" aria-label="联系方式 / Contact">
            <span class="fab-icon-open" aria-hidden="true"><i data-lucide="message-circle" class="w-6 h-6"></i></span>
            <span class="fab-icon-close" aria-hidden="true"><i data-lucide="x" class="w-6 h-6"></i></span>
        </button>
    </div>`;

    const navMount = document.getElementById('site-nav');
    if (navMount) navMount.innerHTML = NAV;
    if (navMount) { // menu pictures load when the menu is first used, not with the page
        const pics = [...navMount.querySelectorAll('.mega-preview-visual')].filter(e => e.style.backgroundImage).map(e => { const src = e.style.backgroundImage; e.style.backgroundImage = 'none'; return [e, src]; });
        const show = () => { pics.splice(0).forEach(([e, src]) => { e.style.backgroundImage = src; }); };
        ['pointerover', 'focusin', 'touchstart'].forEach(n => navMount.addEventListener(n, show, { once: true, passive: true }));
    }
    const footerMount = document.getElementById('site-footer');
    if (footerMount) footerMount.innerHTML = FOOTER;
    const fabMount = document.getElementById('site-fab');
    if (fabMount) fabMount.innerHTML = FAB;

    function initSharedUi() {
        if (window.lucide) window.lucide.createIcons();

        const inner = document.querySelector('.site-nav-shell');
        if (inner) {
            if (isThemeDark) {
                inner.classList.remove('nav-light', 'nav-scrolled');
                let darkTick = false;
                const applyDarkScroll = () => {
                    darkTick = false;
                    const y = window.scrollY || window.pageYOffset || 0;
                    inner.classList.toggle('nav-dark-scrolled', y > 24);
                };
                const onDarkScroll = () => { if (!darkTick) { darkTick = true; requestAnimationFrame(applyDarkScroll); } };
                applyDarkScroll();
                window.addEventListener('scroll', onDarkScroll, { passive: true });
                window.addEventListener('resize', onDarkScroll);
                window.addEventListener('load', applyDarkScroll);
            } else {
                const darkZones = [];
                const heroEl = document.getElementById('hero');
                
                document.querySelectorAll('.has-grainient').forEach((s) => {
                    const bg = s.querySelector(':scope > .grainient-bg');
                    if (bg && bg.getAttribute('data-grainient') === 'dark') darkZones.push(s);
                });
                document.querySelectorAll('[data-nav-dark]').forEach((s) => darkZones.push(s));
                if (darkZones.length) {
                    const refY = 36;
                    let ticking = false;
                    const apply = () => {
                        ticking = false;
                        const scrollTop = window.scrollY || window.pageYOffset || 0;
                        const overHeroTop = heroEl && scrollTop + refY >= heroEl.offsetTop && scrollTop + refY < heroEl.offsetTop + heroEl.offsetHeight;
                        const overDark = darkZones.some((z) => {
                            const r = z.getBoundingClientRect();
                            return r.top <= refY && r.bottom > refY;
                        }) || overHeroTop;
                        inner.classList.toggle('nav-light', !overDark);
                        inner.classList.toggle('nav-dark-scrolled', overDark && scrollTop > 40);
                        inner.classList.remove('nav-scrolled');
                    };
                    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(apply); } };
                    apply();
                    requestAnimationFrame(apply);
                    window.setTimeout(apply, 80);
                    window.setTimeout(apply, 260);
                    window.addEventListener('scroll', onScroll, { passive: true });
                    window.addEventListener('resize', onScroll);
                    window.addEventListener('load', apply);
                    window.addEventListener('pageshow', apply);
                    window.addEventListener('hashchange', onScroll);
                    document.addEventListener('visibilitychange', () => { if (!document.hidden) apply(); });
                } else {
                    inner.classList.add('nav-light');
                    if (heroEl) { // homepage: no bar while the hero is at rest
                        const atTop = () => inner.classList.toggle('is-top', window.scrollY < 24);
                        atTop(); window.addEventListener('scroll', atTop, { passive: true }); window.addEventListener('pageshow', atTop);
                    }
                }
            }
        }

        const fab = document.getElementById('fab');
        const fabMain = document.getElementById('fabMain');
        const fabMenu = document.getElementById('fabMenu');
        if (fab && fabMain && fabMenu) {
            const setFabOpen = (open) => {
                fab.classList.toggle('open', open);
                fabMain.setAttribute('aria-expanded', String(open));
                fabMenu.setAttribute('aria-hidden', String(!open));
                fabMenu.toggleAttribute('inert', !open);
            };
            fabMain.addEventListener('click', (e) => { e.stopPropagation(); setFabOpen(!fab.classList.contains('open')); });
            fab.addEventListener('click', (e) => e.stopPropagation());
            document.addEventListener('click', () => { if (fab.classList.contains('open')) setFabOpen(false); });
            document.addEventListener('keydown', (event) => {
                if (event.key !== 'Escape' || !fab.classList.contains('open')) return;
                setFabOpen(false);
                fabMain.focus();
            });
        }

        const ham = document.getElementById('navHamburger');
        const mob = document.getElementById('navMobile');
        if (ham && mob) {
            const setMobileOpen = (open) => {
                mob.classList.toggle('open', open);
                mob.setAttribute('aria-hidden', String(!open));
                mob.toggleAttribute('inert', !open);
                ham.setAttribute('aria-expanded', String(open));
            };
            ham.addEventListener('click', (e) => { e.stopPropagation(); setMobileOpen(!mob.classList.contains('open')); });
            mob.addEventListener('click', (e) => e.stopPropagation());
            document.addEventListener('click', () => setMobileOpen(false));
            document.addEventListener('keydown', (event) => {
                if (event.key !== 'Escape' || !mob.classList.contains('open')) return;
                setMobileOpen(false);
                ham.focus();
            });
            mob.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMobileOpen(false)));
        }
    }

    function initClickSpark() {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        if (window.__CLICK_SPARK_READY) return;
        window.__CLICK_SPARK_READY = true;

        const defaults = {
            sparkSize: 12,
            sparkRadius: 20,
            sparkCount: 7,
            duration: 450,
            easing: 'ease-out',
            extraScale: 1.1
        };

        const layer = document.createElement('div');
        layer.className = 'click-spark-layer';
        layer.setAttribute('aria-hidden', 'true');
        document.body.appendChild(layer);

        const parseRgb = (value) => {
            if (!value || value === 'transparent') return null;
            const match = value.match(/rgba?\(([^)]+)\)/);
            if (!match) return null;
            const parts = match[1].split(',').map((part) => part.trim());
            const r = Number(parts[0]);
            const g = Number(parts[1]);
            const b = Number(parts[2]);
            const a = parts[3] == null ? 1 : Number(parts[3]);
            if ([r, g, b, a].some((n) => Number.isNaN(n))) return null;
            return { r, g, b, a };
        };

        const luminance = ({ r, g, b }) => {
            const channels = [r, g, b].map((channel) => {
                const value = channel / 255;
                return value <= 0.03928 ? value / 12.92 : Math.pow((value + 0.055) / 1.055, 2.4);
            });
            return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
        };

        const isDarkClickContext = (target, x, y) => {
            let el = target instanceof Element ? target : document.elementFromPoint(x, y);
            if (!el) return false;

            const nav = el.closest('.site-nav-shell');
            if (nav) return !nav.classList.contains('nav-light') && !nav.classList.contains('nav-scrolled');

            const explicit = el.closest('[data-clickspark-theme]');
            if (explicit) return explicit.getAttribute('data-clickspark-theme') === 'dark';

            const zone = el.closest('.has-grainient, .section.dark, body.theme-dark');
            if (zone) {
                if (zone.id === 'hero' || zone.classList.contains('site-footer') || zone.classList.contains('dark') || zone.classList.contains('theme-dark')) return true;
                const bg = zone.querySelector(':scope > .grainient-bg');
                if (bg) return bg.getAttribute('data-grainient') === 'dark';
            }

            while (el && el !== document.documentElement) {
                const color = parseRgb(getComputedStyle(el).backgroundColor);
                if (color && color.a > 0.35) return luminance(color) < 0.45;
                el = el.parentElement;
            }
            return false;
        };

        const emitSpark = (x, y, color) => {
            const fragment = document.createDocumentFragment();
            for (let i = 0; i < defaults.sparkCount; i += 1) {
                const spark = document.createElement('span');
                const angle = (360 / defaults.sparkCount) * i + (Math.random() * 8 - 4);
                spark.className = 'click-spark';
                spark.style.setProperty('--spark-color', color);
                spark.style.setProperty('--spark-size', `${defaults.sparkSize}px`);
                spark.style.setProperty('--spark-x', `${x}px`);
                spark.style.setProperty('--spark-y', `${y - 1}px`);
                spark.style.setProperty('--spark-angle', `${angle}deg`);
                spark.style.setProperty('--spark-distance', `${defaults.sparkRadius}px`);
                spark.style.setProperty('--spark-duration', `${defaults.duration}ms`);
                spark.style.setProperty('--spark-easing', defaults.easing);
                spark.style.setProperty('--spark-scale', defaults.extraScale);
                spark.addEventListener('animationend', () => spark.remove(), { once: true });
                fragment.appendChild(spark);
            }
            layer.appendChild(fragment);
        };

        document.addEventListener('pointerdown', (event) => {
            if (event.button != null && event.button !== 0) return;
            const target = event.target instanceof Element ? event.target : document.elementFromPoint(event.clientX, event.clientY);
            const color = isDarkClickContext(target, event.clientX, event.clientY) ? '#ffffff' : '#000000';
            emitSpark(event.clientX, event.clientY, color);
        }, { passive: true });
    }

    /* Line breaks. Invisible word joiners keep Chinese words whole and punctuation with its clause, a number stays with its unit,
       and a paragraph never ends on one or two characters. In headings a clause that fits the column is never split. */
    const WJ = '\u2060', HAN = /[\u3400-\u9fff]/, MARK = /[，。！？：；、”’）》」…,.!?:;)]/;
    const words = {};
    const width = s => { let w = 0; for (const c of s) w += HAN.test(c) || /[\u3000-\u303f\uff00-\uffef\u2014\u2026\u201c\u201d]/.test(c) ? 1 : .58; return w; }; // in characters of the current size
    function glue(s, lang, limit, tail, head) {
        s = s.replace(/(^|[^A-Za-z])([A-Z]) (?=[\u3400-\u9fff])/g, '$1$2\u00a0').replace(/(\d) ([×·~–-]) (?=\d)/g, '$1\u00a0$2\u00a0').replace(/(\d) (?=[\u3400-\u9fff%])/g, '$1\u00a0').replace(/([\u3400-\u9fff]) (?=\d{1,4}\s*$)/, '$1\u00a0');
        const n = s.length, keep = new Uint8Array(n + 1); // keep[i]: no line break before character i
        if (window.Intl && Intl.Segmenter) {
            const cut = words[lang] || (words[lang] = new Intl.Segmenter(lang === 'zh-HK' ? 'zh-Hant-HK' : 'zh-Hans-CN', { granularity: 'word' }));
            for (const w of cut.segment(s)) if (HAN.test(w.segment)) for (let i = 1; i < w.segment.length; i++) keep[w.index + i] = 1;
        }
        for (let a = 0, i = 0; i <= n; i++) if (i === n || (MARK.test(s[i - 1] || '') && !MARK.test(s[i]) && !(s[i - 1] === '.' && /\d/.test(s[i])))) {
            const part = s.slice(a, i); if (limit && width(part) + (/[a-z0-9]/i.test(part) ? .25 : 0) <= limit) for (let k = a + 1; k < i; k++) keep[k] = 1;
            a = i;
        }
        if (tail) for (let i = n - 1, c = 0; i > 0 && c < tail && (s[i - 1] !== ' ' || (c < 3 && /^[\dA-Za-z.%+]{1,5}(?![A-Za-z\d])/.test(s.slice(i)))) && !(MARK.test(s[i - 1]) && HAN.test(s[i]) && (head || c > 3)); i--) { keep[i] = 1; c += HAN.test(s[i]) ? 1 : /[\dA-Za-z]/.test(s[i]) ? .6 : 0; }
        let out = ''; for (let i = 0; i < n; i++) out += s[i] === ' ' && i && i < n - 1 && keep[i] && keep[i + 1] ? '\u00a0' : (i && keep[i] && s[i - 1] !== ' ' && (HAN.test(s[i]) || HAN.test(s[i - 1])) ? WJ : '') + s[i];
        return out;
    }
    function typeset(nodes, lang) {
        const jobs = [];
        nodes.forEach(node => {
            const el = node.parentElement; if (!el || el.closest('svg, option, textarea, .sr-only')) return;
            const s = node.nodeValue.replace(/\u2060/g, '').replace(/\u00a0/g, ' '); if (s.trim().length < 5) { if (s !== node.nodeValue) node.nodeValue = s; return; }
            const block = el.closest('h1, h2, h3, h4, p, li, dd, dt, summary, figcaption, blockquote, td, button, a, b, span, div') || el;
            const head = el.closest('h1, h2, h3, .end p, [data-clause]'), last = !node.nextSibling || !/\S/.test(node.nextSibling.textContent);
            if (lang === 'en') { jobs.push([node, last ? s.replace(/(\S+) (\S{1,11})(\s*)$/, (m, a, b, z) => s.trim().length > 16 ? a + '\u00a0' + b + z : m) : s]); return; }
            const wide = head && head.clientWidth ? head.clientWidth / parseFloat(getComputedStyle(head).fontSize) - .15 : 8;
            jobs.push([node, glue(s, lang, head ? Math.min(12, wide) : 0, last ? Math.min(head ? 3 : 5, Math.floor(s.length / 3)) : 0, !!head)]);
        });
        jobs.forEach(([node, s]) => { if (node.nodeValue !== s) node.nodeValue = s; });
    }

    function initI18n() {
        if (window.__SITE_I18N_READY) return;
        window.__SITE_I18N_READY = true;

        const I18N = window.__I18N_DICT || { 'zh-HK': {}, 'en': {} };
        let CUR = 'zh-CN';
        const snap = [];
        const attrSnap = [];
        const headSnap = [];
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
            acceptNode(n) {
                const p = n.parentElement;
                if (!p) return NodeFilter.FILTER_REJECT;
                if (['SCRIPT', 'STYLE', 'NOSCRIPT'].includes(p.nodeName)) return NodeFilter.FILTER_REJECT;
                if (p.closest('#langSwitch') || p.closest('.float-chip') || p.closest('[data-i18n-skip]')) return NodeFilter.FILTER_REJECT;
                if (p.classList && p.classList.contains('counter-val')) return NodeFilter.FILTER_REJECT;
                if (!n.nodeValue || !/[一-鿿]/.test(n.nodeValue)) return NodeFilter.FILTER_REJECT;
                return NodeFilter.FILTER_ACCEPT;
            }
        });
        let node;
        while ((node = walker.nextNode())) snap.push({ node, zh: node.nodeValue });
        document.querySelectorAll('[placeholder], [aria-label], [alt]').forEach(el => {
            ['placeholder', 'aria-label', 'alt'].forEach(attr => {
                const v = el.getAttribute(attr);
                if (v && /[一-鿿]/.test(v)) attrSnap.push({ el, attr, zh: v });
            });
        });
        const titleElement = document.querySelector('title');
        if (titleElement && /[一-鿿]/.test(titleElement.textContent || '')) {
            headSnap.push({ el: titleElement, attr: null, zh: titleElement.textContent });
        }
        document.querySelectorAll('meta[name="description"], meta[property="og:title"], meta[property="og:description"], meta[name="twitter:title"], meta[name="twitter:description"]').forEach(el => {
            const value = el.getAttribute('content');
            if (value && /[一-鿿]/.test(value)) headSnap.push({ el, attr: 'content', zh: value });
        });

        function tr(zh, lang) {
            if (lang === 'zh-CN') return zh;
            const key = zh.trim();
            const t = (I18N[lang] || {})[key];
            return t == null ? zh : zh.replace(key, t);
        }
        window.__typeset = (el) => { const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), list = []; while (w.nextNode()) list.push(w.currentNode); typeset(list, CUR); }; // for text a script has just written
        window.__i18nTr = (s) => CUR === 'zh-CN' ? s : ((I18N[CUR] || {})[s] || s);
        window.__dumpI18n = () => [...new Set([...snap.map(s => s.zh.trim()), ...attrSnap.map(s => s.zh.trim()), ...headSnap.map(s => s.zh.trim())])].filter(Boolean);

        const VALID = ['zh-CN', 'zh-HK', 'en'];
        function setLang(lang, persist) {
            if (!VALID.includes(lang)) lang = 'zh-CN';
            CUR = lang;
            const el = document.documentElement; // first, because it decides which parts are on show and so how wide the texts are
            el.lang = lang === 'en' ? 'en' : (lang === 'zh-HK' ? 'zh-Hant-HK' : 'zh-Hans');
            el.setAttribute('data-lang', lang);
            snap.forEach(({ node, zh }) => { node.nodeValue = tr(zh, lang); });
            typeset(snap.map(s => s.node), lang);
            attrSnap.forEach(({ el, attr, zh }) => { el.setAttribute(attr, tr(zh, lang)); });
            headSnap.forEach(({ el, attr, zh }) => {
                const value = tr(zh, lang);
                if (attr) el.setAttribute(attr, value);
                else el.textContent = value;
            });
            // screenshots that exist once per language
            document.querySelectorAll('img[data-lang-src]').forEach(im => { const src = `${im.dataset.langSrc}-${{ 'zh-HK': 'hk', en: 'en' }[lang] || 'zh'}.webp?v=1`; if (im.getAttribute('src') !== src) im.setAttribute('src', src); });
            document.querySelectorAll('.lang-opt').forEach(o => o.classList.toggle('active', o.dataset.lang === lang));
            if (window.__renderChips) window.__renderChips();
            if (persist) { try { localStorage.setItem('site-lang', lang); } catch (e) {} }
            window.dispatchEvent(new CustomEvent('site-language-change', { detail: { lang } }));
        }
        window.setSiteLang = (l) => setLang(l, true);

        const btn = document.getElementById('langBtn');
        const menu = document.getElementById('langMenu');
        if (btn && menu) {
            const setLangMenuOpen = (open) => {
                menu.classList.toggle('hidden', !open);
                btn.setAttribute('aria-expanded', String(open));
            };
            btn.addEventListener('click', (e) => { e.stopPropagation(); setLangMenuOpen(menu.classList.contains('hidden')); });
            menu.addEventListener('click', (e) => e.stopPropagation());
            document.addEventListener('click', () => setLangMenuOpen(false));
            document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.classList.contains('hidden')) { setLangMenuOpen(false); btn.focus(); } });
            document.querySelectorAll('.lang-opt').forEach(o => o.addEventListener('click', () => { setLang(o.dataset.lang, true); setLangMenuOpen(false); }));
        }

        const detectBrowserLang = () => {
            const langs = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || '']).map((l) => String(l).toLowerCase());
            for (const l of langs) {
                if (l.startsWith('zh-hk') || l.startsWith('zh-mo') || l.startsWith('zh-tw') || l.includes('hant')) return 'zh-HK';
                if (l.startsWith('zh')) return 'zh-CN';
                if (l.startsWith('en')) return 'en';
            }
            return 'zh-CN';
        };

        // headings are measured again when the column width or the font changes
        let width = innerWidth, wait = 0;
        const again = () => typeset(snap.filter(s => s.node.parentElement && s.node.parentElement.closest('h1, h2, h3, .end p, [data-clause]')).map(s => s.node), CUR);
        addEventListener('resize', () => { if (innerWidth === width) return; width = innerWidth; clearTimeout(wait); wait = setTimeout(again, 160); });
        if (document.fonts) document.fonts.ready.then(again);

        let saved = null;
        try { saved = localStorage.getItem('site-lang'); } catch (e) {}
        if (saved === 'zh-TW') saved = 'zh-HK';
        if (saved && VALID.includes(saved)) {
            setLang(saved, false);
        } else {
            setLang(detectBrowserLang(), false);
        }
    }

    function initPageMotion() {
        if (isIndex || window.__SITE_PAGE_MOTION_READY) return;
        window.__SITE_PAGE_MOTION_READY = true;

        const useGSAP = !!(window.gsap && window.ScrollTrigger);
        const ST = useGSAP ? window.ScrollTrigger : null;
        if (ST) gsap.registerPlugin(ST);

        if (window.Lenis && !window.__siteLenis) {
            const lenis = new Lenis({
                lerp: 0.065,
                wheelMultiplier: 0.82,
                touchMultiplier: 1,
                anchors: { offset: -96, duration: 1.05 },
                autoResize: true
            });
            window.__siteLenis = lenis;
            if (ST) {
                lenis.on('scroll', ST.update);
                gsap.ticker.add((time) => {
                    lenis.raf(time * 1000);
                });
                gsap.ticker.lagSmoothing(0);
            } else {
                const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
                requestAnimationFrame(raf);
            }
        }

        if (ST) window.addEventListener('load', () => ST.refresh());
    }

    initSharedUi();
    initClickSpark();
    initI18n();
    initPageMotion();
})();
