# 2077.AI 官网

面向商业空间与公共服务场景的 **AI 虚拟员工（软硬件一体）** 官方网站。首页 `index.html` 是主战场，另有产品、解决方案、落地案例、关于、新闻、联系等子页面。

配套文档：

- **`DESIGN_GUIDELINES.md`** —— 设计语言与规范（品牌色、版式、动画、禁止事项）。**动视觉之前先读这个。**
- **`HANDOFF.md`** —— 交接日志（倒序）。每一轮改动的原因、验证结果和踩过的坑都在里面。**改完项目要在「## 交接记录」最上方补一条。**

## 技术栈

- 纯静态 HTML，**无构建步骤**——改完文件刷新浏览器即可
- [Tailwind CSS](https://tailwindcss.com)（CDN 运行时版）
- [Lucide](https://lucide.dev) 图标（CDN）——写 `<i data-lucide="名字">`，由 `site.js` 调 `lucide.createIcons()` 替换成 SVG
- [GSAP](https://gsap.com) + ScrollTrigger（滚动视差）、[Lenis](https://lenis.darkroom.engineering/)（平滑滚动）
- 字体：`Sora`（Google Fonts，用于拉丁字母与数字）+ `font/` 下的本地可变字体：Noto Sans SC（简）/ Noto Sans HK（繁）/ Raleway（英），随 `html[data-lang]` 切换

所有第三方依赖走 CDN，**首次运行需联网**。

## 运行

直接用浏览器打开 `index.html` 即可，或起一个本地静态服务器：

```bash
npx serve -l 4181 .
```

`.claude/launch.json` 里已配好名为 `static` 的 preview 配置（当前端口 4178）；手工执行上面的命令时使用 4181。

## 全站共享结构

每个页面都保留以下三个共享占位节点，`site.js` 会把导航、页脚、悬浮按钮注入进去；页面自己的正文放在导航与页脚占位之间：

```html
<div id="site-nav"></div>
<div id="site-footer"></div>
<div id="site-fab"></div>
```

因此 **导航栏和页脚的 HTML 模板都写在 `site.js` 里**（`NAV` / `FOOTER` / `FAB` 三个字符串常量）——要改导航项、mega menu 预览图或页脚链接，改这一个文件，全站生效。

| 文件 | 职责 |
| --- | --- |
| `site.js` | 导航/页脚/FAB 模板与注入；i18n 引擎、导航明暗自适应、ClickSpark 点击火花、Lenis + GSAP 视差绑定 |
| `site.css` | 上述共享组件的样式 |
| `page.css` | 子页面通用版式（`.section` / `.container` / `.info-card` / `.product-card` 等） |
| `i18n.js` | 简 / 繁 / 英词典（仅词典；引擎在 `site.js`） |
| `grainient.js` `grainient.css` | 动态颗粒渐变背景（WebGL） |
| `about-background.html` `about-background.css` `about-background.js` | 关于页的公司历程、交付方法、专业协作、交付物与资质叙事 |
| `news.html` `news.css` `news.js` | 新闻总览、阅读路径、主题脉络、来源边界、筛选与媒体资料入口 |
| `products.html` `solutions.html` `cases.html` | 产品体系、六类方案与案例证据/实践方法的完整总览 |
| `catalog.css` `catalog.js` | 三个总览共用的视觉基础、差异化内容模块、响应式规则与渐进显现 |
| `detail-page.js` `detail-page.css` | 详情结构化数据、十类叙事分型渲染器与各分型响应式版式 |
| `recognition-news.js` | 首页 recognition 模块预留的真实新闻数据；该模块当前未挂载到首页 |

### 多语言

三语：简体 `zh-CN`（默认）/ 繁体 `zh-HK` / 英文 `en`。机制在 `site.js` 的 `initI18n()`：

1. 用 TreeWalker 扫描 `document.body` 里**含中日韩字符的文本节点**，快照原文；
2. **以简体原文本身作为词典 key**，去 `i18n.js` 查对应语言的译文并替换。

因此有两条硬性约定：

- **页面里新增任何中文文案，都要往 `i18n.js` 补 `zh-HK` 和 `en`**，否则切换语言时会残留简体。
- 不含中文的节点（纯数字、英文、邮箱、`WhatsApp` 等）不会被扫描，无需翻译。

首次访问会用 `ipapi.co` 猜测地区，之后记在 `localStorage` 的 `site-lang`。

### 动态背景

给 section 加 `class="has-grainient"`，内部放 `<div class="grainient-bg" data-grainient="dark|light"></div>`。导航栏会自动检测身下是深色还是浅色区域，切换文字与 Logo 的明暗版本。

## 页面类型

1. **首页** —— `index.html`（长单页，见下方分段表）。首屏主视觉使用应纳入版本控制的 `assets/hero-virtual-employee.webp`，不要重新引用被 `.gitignore` 排除的源渲染图。
2. **品牌与内容页** —— `about-background.html` 与 `news.html` 分别使用独立的 HTML/CSS/JS；`contact.html` 和 `about.html` 仍沿用原有子页面结构。
3. **内容总览页** —— `products.html`、`solutions.html`、`cases.html` 共用 `catalog.css` 与 `catalog.js`，但正文和内容结构由各页面静态维护，便于 SEO 与三语扫描。产品页展开软件分工、终端组合、选型问题和交付物；方案页展开共同底座、六类现场、交付路径和准备度；案例页展开证据等级、公开事实、项目实践、场景方法和复制判断。
4. **结构化详情页（15 个）** —— `product-{huanzhen,cms,nano,pro,robo}.html`、`solution-{mall,gov,tourism,exhibit,hotel,finance}.html`、`case-{sino,fire-education,museum-exhibit,scenic-center}.html`。

   这些 HTML 只保留页面元信息、共享壳层和 `data-detail` 键，正文由 `detail-page.js` 的同名数据生成，视觉由 `detail-page.css` 统一承载：

   ```html
   <body class="theme-dark detail-page" data-detail="product-pro">
     <div id="site-nav"></div>
     <main id="detail-root"></main>
     ...
   ```

   **要改详情正文、相关链接或证据说明，改 `detail-page.js`；要改分型详情版式，改 `detail-page.css`。** 详情页共享数据与基础组件，但不共享一套同质页面结构，当前映射如下：

   | 分型 | 页面与用途 |
   | --- | --- |
   | `capability` | `product-huanzhen.html`，解释能力层、服务任务与执行链 |
   | `operations` | `product-cms.html`，解释内容治理、角色和运营循环 |
   | `hardware-nano` / `hardware-pro` / `hardware-robo` | 三种终端分别按近场点位、空间锚点、移动路线组织内容 |
   | `journey` | `solution-mall.html` 与酒店变体，按用户旅程和人工边界展开 |
   | `governance` | `solution-gov.html` 与金融变体，按公开、受控、人工三类范围展开 |
   | `experience` | `solution-tourism.html` 与展陈变体，按参观章节、内容层级和体验节奏展开 |
   | `dossier` | `case-sino.html`，以公开来源、事实记录和证据边界组成档案 |
   | `retrospective` | `case-fire-education.html`，以已知、未知、方法和后续证据做项目复盘 |
   | `blueprint` | 博物馆/展馆与景区游客中心，以场景蓝图和可交付清单呈现 |
   | `about` | 旧 `about-{agent,avatar,cms,hardware,mission}.html`，按能力协作关系呈现 |

   15 个主要产品、方案、案例详情页当前各有 9 至 10 个语义区块，页面中文内容统计为 1111 至 1636 字。维护时应保留与主题相符的叙事深度，不要退回同一组通用卡片反复套用。

5 个 `about-{agent,avatar,cms,hardware,mission}.html` 也使用 `detail-page.js` 的 `about` 分型，并且必须显式加载 `detail-page.css`；它们与上述 15 个主要详情合计为 20 个分型详情页。

### 响应式与语义约束

- 解决方案和新闻使用 12 列网格。全宽方案行要显式清除父网格 `column-gap`，长内容场景图使用适合当前版式的 `aspect-ratio`；新闻卡在桌面保留 12 列跨度与 16:9 媒体比例，手机单列时清除横向列间距。
- Cases 的反向图文顺序只用于宽屏；进入小屏单列前必须把媒体 `order` 复位，避免图片覆盖或阅读顺序错位。
- About 英文统计值允许 `overflow-wrap:anywhere`；Sino 公开证据链接在小屏取消不换行并允许断词。这两处长文本约束不能在视觉清理时删除。
- Sino 的公开事实台账使用原生 `<ul>` / `<li>` 列表语义；视觉上的三列 ledger 不是 HTML 表格，也不要退回无语义的 `div` 列表。
- 390px 下产品职责表保留有意的横向滚动，以维持列信息可读性；这是唯一允许的内部横向滚动，不属于页面裁切或溢出缺陷。

### 案例内容与证据边界

- `case-sino.html` 可引用前海梦工场公开报道中明确出现的中港城、朗壹中心及迎宾、导览、咨询等信息；引用时保留原始公开来源链接。
- `case-fire-education.html` 以项目实践口径描述；`case-museum-exhibit.html` 与 `case-scenic-center.html` 是可复用场景方法，不得写成已公开验证的具名客户案例。
- `assets/space-*.webp` 与生成式首屏图都是场景示意，不得当作客户现场照片或成效证据。没有公开依据时，不添加虚构指标、客户背书或结果数字。

### 最终验证基线（2026-08-27）

- 25 个重构目标页 HTML validate 错误为 0；范围是 About、News、Products、Solutions、Cases 五个主页面，加 5 个产品、6 个方案、4 个案例和 5 个 About 分型详情页。
- Products、Solutions、Cases、About、News、Sino 六个代表页面的 axe 结果各为 0。
- 25 个目标页切换英文后，正文和 `<head>` 均无 CJK 残留。
- 上述 25 页连同首页共 26 页的静态资源缺失为 0；35 项 HTTP 资源检查失败为 0。
- 25 个目标页在 390px 下逐页扫描，除产品职责表有意横向滚动外，没有内部裁切。

## 首页分段（index.html）

按滚动顺序：

| Section | 内容 | 专属文件 |
| --- | --- | --- |
| `#hero` | 首屏：虚拟人 + 三场景对话气泡轮播 | 内联 |
| `#pain` | 「问询发生在现场」——Sticky Scroll 五点叙事 | 内联 |
| `#moat` | Why Us 工业风 Bento | 内联 |
| `#capabilities` | 「一台设备」十大能力 | `capabilities.css` `capabilities.js` |
| `#backend` | 幻真 CMS 运营平台（暗色） | `backend.css` |
| `#products` | 产品矩阵：4 款终端 Z 字交错 | `product-matrix.css` |
| `#cases` | 落地案例（桌面 Sticky Stack） | `cases-showcase.css` |
| `#aftercare` | 全流程交付与运维（六阶段） | `aftercare.css` `aftercare.js` |
| `#logoCloud` | 三轨客户 Logo 跑马灯 | `logo-cloud.css` `logo-cloud.js` |
| `#recognition` | 行业与媒体认可 + 新闻动态（专属文件保留，但当前 `index.html` 未挂载该 section） | `recognition.css` `recognition-news.js` |
| `#contact` | 联系商务 CTA + 表单 | 内联 |
| `#faq.faq-section` | 7 组、30 条问答：左侧分类、右侧原样式折叠问答；手机上下排列 | `faq.css` `faq.js` |

`#moat-legacy` 是旧版 Why Us，已 `hidden`，尚未清理。

2026-12-08 已移除重复的 `#spaces` 适用空间段（标题、导语、四项判断及五张场景卡），CMS 后台直接衔接产品矩阵，再到案例。行业方案仍从导航、页脚及 `solutions.html` 进入。`spaces.css` 已停止加载，文件暂留供历史回退；`assets/space-*.webp` 仍被案例等页面复用，继续保留。

FAQ 对外文案采用 [分组与问答清单](Develop_doc/官网FAQ分组与问答清单_2026-12-08.md) 的 7 组、30 问，正文静态维护于 `index.html#faq`，繁中 / 英文对照维护于 `i18n.js`。`faq.css` 全部 scope 到 `#faq`；保留分组结构、无分类序号，问答沿用官网字体、24px圆形加减号和无边框灰色答案。普通模式开合采用420ms统一高度过渡、单层无延迟的文字淡入 / 淡出；按用户明确要求，减少动态模式也保留180ms功能性高度过渡和100ms淡入淡出，不额外增加位移或循环。分组不设420px最小高度，以免下一组在过渡中途提前停住。`faq.js` 在同组内保持单项展开、可再次点击全部收起，负责 ARIA / inert 与组内方向键，并等待所有高度过渡真正结束后合并刷新滚动位置；没有 JS 时答案保持可读。不要重新加入旧四问的固定工期、24 语种或无条件对接承诺。

## 改动约定

这些是踩坑踩出来的，`HANDOFF.md` 里有详细案例：

- **新增首页段落 = 新建一个 CSS 文件**，类名加统一前缀并 scope 到 section id（如 `backend.css` 用 `bc-`、`product-matrix.css` 用 `pm-`、`recognition.css` 用 `rc-`）。原型 demo 里的裸类名（`.eyebrow`、`.btn`）和 `:root` 变量会撞 `page.css`；`@keyframes` 名字也要一并加前缀防撞。
- **坐在 Grainient 背景上的元素不要用 `backdrop-filter`** —— 背景是每帧都在动的 canvas，毛玻璃要跟着每帧重采样，滚动直接卡顿。改用纯半透明底色。（`recognition.css` 和 `product-matrix.css` 目前各有一处违反了这条，见 `HANDOFF.md` 的已知问题。）
- **图片资源用 ASCII 文件名 + WebP**，放 `assets/`；中文名的原图留在 `space_photo/` 之类的源目录（已 gitignore）。
- **生成式图片必须披露来源与用途**，并在页面中按「能力/场景示意」使用；不能用生成图冒充真实客户现场。
- **详情页先选叙事分型，再组织内容**：能力、运营、硬件、旅程、治理、体验、公开档案、项目复盘和场景蓝图解决的问题不同，不要为了复用而强行合并成同一 DOM 结构。
- **验收标准是浏览器实测**，不是「看起来没问题」：至少跑 1440 / 768 / 390 三档确认无横向溢出、三语切换后英文下无残留中文、无 console 报错，JS 改动过 `node --check`。
