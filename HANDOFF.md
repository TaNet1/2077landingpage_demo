# 2077.AI 官网项目交接文档

更新时间：2026-12-28
当前本地预览：手工命令 `npx serve -l 4181 .` 对应 `http://localhost:4181/`；仓库现有 `.claude/launch.json` 的 `static` 配置使用 4178。

> ⚠️ **本文档为交接日志，谁动了项目谁就在「## 交接记录」最上方补一条**，写清：本次改了什么、为什么、还有什么没做、有什么坑。这样下一个接手的人（Claude 或 Codex）能无缝继续。

> 📖 项目结构、技术栈、i18n 机制和改动约定见 **`README.md`**；设计语言与禁止事项见 **`DESIGN_GUIDELINES.md`**。本文件只记「这一轮做了什么、为什么、有什么坑」，不重复那两份。

## 🎯 当前待办

### 当前工作区状态

2026-08-27 在新电脑完整克隆后，`main`、`origin/main` 与 `23553cfed2647d50499955560f2634a640e6f096` 一致。此后已在本地重构首页首屏、关于、新闻、产品矩阵、解决方案、落地案例及 15 个产品/方案/案例详情页；根据后续“内容太少、页面结构不应同质”的反馈，又扩充了三个总览与 About/News 内容，并把详情拆成十类业务叙事分型。当前这些业务、素材与文档变化均未提交、未推送、未部署；后续不要整库盲目 stage，提交前按路径核对 `git diff` 与未跟踪文件。

### 已知问题（按优先级）

1. **390px 的产品职责表有意横向滚动** —— 最终 25 页扫描中，这是唯一允许的内部横向滚动，用于保留职责列的可读性；不要把它当成页面裁切后强行压成不可读单列。
2. **案例证据边界必须继续守住** —— 目前只有信和集团相关页面引用了公开报道作为外部证据；天津消防教育基地使用“项目实践”口径，博物馆/展馆与景区游客中心是“场景方法”，不是已公开验证的具名客户案例。所有 `space-*.webp` 和生成式首屏图均为场景示意，不能当作客户现场或成效证据。
3. **两处 `backdrop-filter` 违反了「Grainient 上不用 backdrop-filter」的约定**（2026-07-15 补文档时发现，未修）：
   - `recognition.css:364` 的 `.rc-media-source`（新闻卡左上角的媒体来源胶囊）—— 该模块当前没有挂载到 `index.html`，所以不会影响现有首页；后续恢复 `#recognition` 时必须先处理。按原设计会有 12 个胶囊（6 张卡 × 跑马灯复制）在动态 canvas 上持续移动，属于高风险每帧重采样点。
   - `product-matrix.css:215-223` 的 `.pm-channel-card`（幻真Omni 周围 4 个渠道浮层）—— 包在 `@supports` 里。**注意该文件第 5 行的文件头注释仍写着「NO backdrop-filter」，已与代码不符**，属自相矛盾，修的时候一并处理。
   - 两处都是后续轮次加进来的。按 `#pain`/`#backend`/`#spaces` 踩过的坑，这正是滚动卡顿的来源；但**本轮没有实测确认它们真的掉帧**（当前环境截不了图、量不了帧），所以先记录不动手。要修就照 backend/spaces 的做法换成纯半透明底色。
4. **联系表单尚无真实提交链路** —— 首页与 `contact.html` 仍只阻止默认提交，没有 API、CRM 或邮件写入逻辑。
5. **死 CSS 待清理** —— `index.html` / `page.css` 里旧的 `.navbar` / `.footer` / FAB 规则；`index.html` 里 `#products.scroll-story` / `.product-story-card` 等孤儿规则；`#moat-legacy` 整段（已 `hidden`）。
6. **首屏改用 UE 离线渲染的三角色视频** —— `hero-female-tech`（Kiko v07）、`hero-male-suit`（Mike v14）与 `hero-lesser-panda`（Panda v15）各提供 MP4 / WebP。原生成式 `hero-virtual-employee.webp` 继续保留供其他能力示意；角色视频也不是客户现场。不要把已取消的旗袍重新放回首屏播放列表。

### 长期约定

- `.claude/launch.json`、`.claude/settings.local.json`、`.agents/`、`.claude/skills/`、`skills-lock.json` 都是**本机工具配置，不跟随官网代码提交**。
- 交接规则不变：谁继续改项目，谁就在「## 交接记录」最上方补一条，并 commit & push。

---

## 子页面维护入口

当前核心子页面不再全部复用旧 `page.css` 卡片模板，维护时先按页面类型找对应入口：

| 页面类型 | 页面 | 主要维护文件 |
| --- | --- | --- |
| 品牌叙事 | `about-background.html` | `about-background.css`、`about-background.js` |
| 新闻 | `news.html` | `news.css`、`news.js`、`recognition-news.js` |
| 内容总览 | `products.html`、`solutions.html`、`cases.html` | `catalog.css`、`catalog.js` |
| 分型详情 | 5 个产品、6 个方案、4 个案例详情 | `detail-page.js` 的 `DETAIL_VARIANTS`、分型渲染器与 `detail-page.css` |
| About 能力详情 | `about-{agent,avatar,cms,hardware,mission}.html` | `detail-page.js` 的 `about` 分型与 `detail-page.css` |

20 个分型详情页的 HTML 只保留元信息与壳层，正文按 `data-detail` 从 `detail-page.js` 生成；5 个 About 包装页也必须显式加载 `detail-page.css`：

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>详情标题 - 2077.AI</title>
    <!-- 字体、CDN 与 i18n.js 按现有详情页保留 -->
    <link rel="stylesheet" href="page.css">
    <link rel="stylesheet" href="site.css">
    <link rel="stylesheet" href="detail-page.css">
</head>
<body class="theme-dark detail-page" data-detail="solution-mall">
    <div id="site-nav"></div>
    <main id="detail-root"></main>
    <div id="site-footer"></div>
    <div id="site-fab"></div>
    <script src="detail-page.js"></script>
    <script src="site.js"></script>
</body>
</html>
```

- 导航、页脚与 FAB 模板仍在 `site.js`；产品、方案和案例详情正文不要重复写进各自 HTML。
- 新增或修改任何中文正文、替代文本或无障碍标签时，同步维护 `i18n.js` 的 `zh-HK` 与 `en`。
- 案例页面必须标明内容是“公开项目”“项目实践”还是“场景方法”，并为公开事实保留来源链接；不得用场景示意图暗示客户现场。
- 详情页按 `capability`、`operations`、三种 `hardware-*`、`journey`、`governance`、`experience`、`dossier`、`retrospective`、`blueprint`、`about` 分型维护；共享基础组件不等于共享同一页面结构。

## 交接记录（倒序，最新在上）

### 2026-12-28 · Codex：核对当前官网版本并准备提交 / 推送

- 用户已明确要求提交及推送；实际仓库为 `D:/company_project/company_landing_page`，main→origin/main，远端TaNet1/2077landingpage_demo。fetch核对HEAD与远端同为23553cf，无分叉/已有暂存，不创建额外分支、PR或清理工作树。
- 本次范围为该项目累计的页面/组件/三语/角色视频/FAQ及项目文档；按路径核对后暂存，本机工具配置和其他项目不加入。git diff --check通过，当前树的脚本/资源/词典和浏览器验收继续完成，详见[当天交接](Develop_doc/交接记录_2026-12-28.md)。
- 此条为提交前准备，实际提交和推送结果在同日补记；不改API / SQL / 数据库 / 依赖 / 权限 / 环境 / 部署配置。



### 2026-12-10 · Antigravity：全站导航与页脚「产品矩阵」改为「产品」（英文 `Product`）

- 按用户要求将 `site.js` 中桌面主导航、移动抽屉菜单及页脚栏目小标题的「产品矩阵」统一改为「产品」；将 `i18n.js` 中 `'产品'` 的英文译文由 `Products` 改为 `Product`（繁体保持 `產品`），并在 `index.html` 刷新缓存参数为 `?v=20261210-1`。
- 验证：`site.js` / `i18n.js` `node --check` 通过，全站 28 页 2,746 条词条 `zh-HK`/`en` 0 缺失；无头 Chrome 实测三语桌面导航、移动菜单与页脚均正确显示 `产品` / `產品` / `Product`。无 API/数据库/配置/部署变化，未 commit/push/deploy。详见 `Develop_doc/交接记录_2026-12-10.md`。

### 2026-12-09 · Antigravity：统一收紧全页区块纵向间距（修复 `#backend` 双重留白）

- 修复用户反馈的首页区块间距过大问题：将 `index.html` 全局 `body > section:not(#hero)` 上下留白由 `clamp(8rem, 10.5vw, 13.5rem)` 收紧为 `clamp(48px, 4.6vw, 80px)`；清除 `backend.css`（`?v=20261209-1`）中 `.bc-wrap` 叠加的 `120px 40px` 双重内边距并收敛内部子块间距，使 `#backend` 与相邻区块左右边线完全对齐；同步对齐 `faq.css`（`?v=20261209-1`）上下内边距且保留既有折叠动效。
- 验证：CSS 花括号全平衡；无头 Chrome 实测 `1920 / 1440 / 390` `overflowX: 0`，全页段落间距由原 `300–524px` 统一收敛为 **160px / 132px / 96px**（`#contact → #faq` 为 `164 / 138 / 100px`），并完成交界截图复核。无 API/数据库/配置/部署变化，未 commit/push/deploy。详见 `Develop_doc/交接记录_2026-12-09.md`。

### 2026-12-09 · Antigravity：移除首页 6 处区块眉标 / 紫色标签

- 按用户截图从 `index.html` 删除 6 处冗余区块眉标：`Product Capabilities`（`#capabilities`）、`幻真 CMS 运营平台` 与 `看得见的运营 · 选时段即导出`（`#backend`）、`Product Matrix`（`#products`）、`Cases and field notes`（`#cases`）、`Delivery & Operations`（`#aftercare`）。
- 验证：全站 28 页 2,746 条词条 `zh-HK`/`en` 0 缺失；无头 Chrome 实测 6 类眉标节点均为 0、`overflowX: 0`、`pageErrors: 0`。无 API/数据库/配置/部署变化，未 commit/push/deploy。详见 `Develop_doc/交接记录_2026-12-09.md`。

### 2026-12-09 · Antigravity：`#backend` 标题改「统筹」+ `#pain` 彻底轻量化为开放式 5 行瑞士排版横栏

- 按用户确认将 `#backend` 主标题「一个后台，管住设备、内容、形象、声音与数据」改为「一个后台，统筹设备、内容、形象、声音与数据」，并同步 `i18n.js`（`?v=20261209-1`）繁/英译文（`統籌` / `orchestrate`）。
- 彻底重构 `#pain`（「为什么 AI 虚拟人天然适合服务场景」）：移除 4 屏粘性滚动、复杂前端假界面与冗余 `.service-mobile-visual` DOM（`index.html` 瘦身约 60 KB），且不堆叠白卡片盒以免与 `#capabilities` 雷同，改为一屏收齐的**开放式 5 行建筑细线横栏**（`service-scene.css?v=20261209-3`：`01`–`05` 序号 + 标题 + 说明 + 右侧「旧方式 → 新体验」精炼对照，纯 CSS 顶线扫掠与焦点淡出，零 `backdrop-filter`、零后台定时器）。
- 验证：`i18n.js` / `service-scene.js` 语法检查、`service-scene.css` 与 `index.html` 花括号平衡校验及全站 28 页 2,748 条词条 `zh-HK`/`en` 0 缺失全通过；无头 Chrome 实测 `1920/1440/768/390 × 三语` 零横溢、`#pain` 桌面高约 `981–991px` 一屏看完并完成截图复核。无 API/数据库/配置/部署变化，未 commit/push/deploy。详见 `Develop_doc/交接记录_2026-12-09.md`。

### 2026-12-08 · Codex：修复实际Chrome reduce模式关闭FAQ高度过渡

- 用户反馈“没变化”，直接检查其正在看的Chrome：已载faq.css?v3，但reduce=true / transition=none；原独立测试浏览器false，前次验收漏掉实际偏好环境，原因不是缓存。
- 仅FAQ reduce分支保留180ms短高度连续过渡和原100ms淡入淡出；普通420ms、字体、圆形图标、正文、分组及JS保留。index样式cache升v4，不改系统 / 浏览器偏好，也不对全站覆盖。
- 已刷新实际Chrome验证reduce仍true、v4 / computed0.18s；Q3实采0→74.91→…230.5与230.5→155.53→…0，中间高度连续。静态断言和模拟reduce验证通过，最终最小回归见当天交接。
- README、项目说明及两级记录同步；本条取代旧“减少动态高度立即切换”作为当前约定。无API / SQL / DB / 权限 / 依赖 / 系统配置变化，未提交 / 推送 / 部署。



### 2026-12-08 · Codex：FAQ消除高度阈值与延迟叠乘，优化连续开合

- 用户继续反馈开合不顺，本轮采帧证实420px最小组高令组外位移中途停止，Shell / Answer双重淡入及80ms延迟让空白先出现。单变量A/B确认后，`faq.css`取消最小组高、统一420ms高度曲线、改为单层180 / 120ms无延迟文字过渡，移除额外位移；原字体、圆形加减号及灰色答案样式保留。
- `faq.js`去固定570ms计时，合并高度结束 / 取消事件，getAnimations确认所有Panel高度过渡结束再刷新Lenis / ScrollTrigger；快速反转、同组长短切换和减少动态有兜底。`index.html`仅FAQ资源cache升为`20261208-3`，7组30问正文 / 词典 / 其他区块无变化。
- JS语法 / 空白 / 快照断言通过；9组三语尺寸无溢出裁切，360帧长短切换样本无提前硬停 / 反向、最大间隔20.5ms、>50ms帧0，refresh只在高度结束后一次执行且scrollY不变。详见当日交接后续最终交互补记。
- README、项目说明及两级日志已同步，本条替代上条的原550ms / 双透明度 / 延迟位移作为当前实现。无API / SQL / DB / 权限 / 依赖变化，未提交 / 推送 / 部署，预览 `http://localhost:4181/index.html?faq=motion-v3-20261208#faq`。



### 2026-12-08 · Codex：FAQ恢复原字体 / 圆形图标 / 答案与原开合动效

- 按用户追加要求，仅保留左右分组结构：去掉7分类序号，问题恢复17px / 700、答案15px / 1.85的官网三语字体，分类720字重；原24px圆形加号→减号、灰色无边框答案恢复，手机520px以下14px / 13px。
- 按分组前快照恢复550ms容器 / 320ms外壳透明度、350ms内文透明度加80ms延迟、500ms -7px→0加40ms延迟，以及原250 / 350 / 300ms图标过渡。同组单项开合、再点全关；保留ARIA / inert / 焦点和键盘。删除上一轮阶梯进场，刷新延至570ms，减少动态支持保留。
- 文件仅FAQ相关`index.html` / `faq.css` / `faq.js`，资源版本`20261208-2`；7组30问正文和词典未改，内联脚本哈希相同，ID唯一、内容断言 / 原动画参数 / node语法 / 空白检查通过。README、项目说明与两级日志同步，浏览器结果见当日交接。
- 本条取代上一轮300ms、方形按钮与白卡答案等实现；无API / SQL / DB / 权限 / 依赖变化，未提交 / 推送 / 部署。预览 `http://localhost:4181/index.html?faq=restore-original-20261208#faq`。



### 2026-12-08 · Codex：FAQ七组30问与左右分类布局

- 最终视觉收尾：移除各分类后重复的题量计数（保留分类序号及名称），消除英文长分类下计数单独落行；未改变7组30问正文或交互。英文1440与中文390 / 1440复查无横溢，已重存最终截图。

- 最终交互复验：Enter / Space、上下循环与Home / End均通过（含末组Q30 / Q26循环）；收起时焦点回按钮，inert阻止答案内聚焦。20次、间隔18ms快速切换以最后输入为准。减少动态实测容器transition为0s、Q3立即0→326px，100ms淡入后opacity=1；独立禁用JS的context里7组30问 / 30答案全部展开可见、无横溢。最终padding为1440[124,40,132,40]、768[124,28,132,28]、390[78,20,86,20]。ScrollTrigger刷新观察：静止57帧scrollY不变，滚动69帧无后退、刷新前后平滑递增，未见跳动。


- 按参考图将 `index.html#faq` 改为左侧分类 / 右侧对应QA，7组逐组纵向排列，760px以下上下排列。正文用已确认清单替换旧四问，内部附录不发布；第29费用收敛为形象定制 / 语音配置。
- 新增 `faq.css` / `faq.js`，删除旧FAQ专用内联样式和脚本。支持各项独立展开、300ms容器 / 220ms透明度过渡、一次性分组进场、减少动态、ARIA / inert、原生Enter / Space及组内方向键。保留现有背景 / 字体，无JS仍可阅读。
- 词典仅追加HK / EN各70键，71实际source两语完整覆盖、既有值不变；首页缓存参数同步为 `i18n.js?v=20261208-faq1`，FAQ资源 `v=20261208-1`。
- 修复旧全局section选择器覆盖FAQ根padding的问题，采用 `#faq.faq-section` 严格限定权重；没有改变其他section。1440 / 768临时注入及删除对照已确认根因。
- 验证：30项原生开 / 关及ARIA状态均通过；1920 / 1440 / 768 / 390 / 320 × 三语全展开无横向溢出或裁切、英文FAQ无中文；JS / 两段内联脚本语法、source / DOM / ID与空白检查通过。尺寸均为浏览器viewport验收，未做真实手机 / 屏幕阅读器实测。
- 文档：`Develop_doc/项目说明.md`、当日交接、FAQ清单、README和工作区当日开发日志已同步。无API / SQL / DB / 权限 / 配置 / 依赖变化，未提交 / 推送 / 部署。预览 `http://localhost:4181/index.html?faq=grouped-20261208#faq`。既有Logo资源 / favicon / 地区探测问题不在本轮FAQ修复范围。



### 2026-12-08 · Codex：按业务确认优化 FAQ 形象 / 渲染与11语种答复

- 更新 [FAQ草案](Develop_doc/官网FAQ分组与问答清单_2026-12-08.md) 第1–6、9题及第10题关联设备说明：2D真人制作、3D建模、均支持实时口型；标准3D两款公版人物 / 公版服装发型，定制私有；背景与音色后台配置；3D本地UE、2D本地高精度实时口型或云端。
- 用户提供实际后台截图确认11个业务语种选项，已[归档截图](Develop_doc/FAQ语种后台截图_2026-12-08.png)；第6题写入普通话、粤语、英语、阿拉伯语等11语种，并可按需求新增。后台登录页未登录，数量来源是用户截图与本地字典交叉核对。
- 仍为7组30问中文文案，官网 / 词典未修改；分组题号与截图链接检查通过，两级日志已同步，无运行代码 / API / 数据库 / 配置变化，未提交、推送或部署。

### 2026-12-08 · Codex：FAQ 七组30问文案草案（未接入页面）

- 按用户“先整理清单”的要求新增 [官网FAQ分组与问答清单](Develop_doc/官网FAQ分组与问答清单_2026-12-08.md)，覆盖形象、语音、渲染部署、AI服务、终端接入、CMS与交付合作；只整理中文问题和答案，原首页四条FAQ未替换。
- 对照官网与实际产品项目资料，明确2D / 3D及本地实时、云端音视频、2D状态视频的差别；不把研发原型写成默认交付，也不沿用旧FAQ未经确认的统一工期 / 24语 / 任意系统无缝对接 / 全离线等承诺。具体商务与集成事项在稿末内部附录供业务确认。
- 7组、题号1–30检查通过，已同步两级当天文档；无运行代码 / 配置 / API / 数据库变化，未提交、推送或部署。后续按用户选定版本再接页面及繁英词典。

### 2026-12-08 · Antigravity：首页首屏副标题定稿（「业务导办、硬件调度」+「体验升级与业务增长」）与三语断行精修

- 将 `index.html` 首屏 `.hero-lead` 定稿为「主动迎宾、知识问答、智能导览、内容讲解、业务导办、硬件调度。可持续运营、持续成长，为你的服务空间带来体验升级与业务增长。」，并以 `.hero-lead-line` + `.t-clause` 语义分块、`.hero-title-xl .gradient-text { white-space: nowrap; }` 及英文 `max-width: min(800px, 52vw)` 兼顾中文桌面 2 行齐宽（30/29 字）、英文桌面 3 行无孤词与 390px 手机 4 行零拆词；`i18n.js`（`?v=20261208-5`）同步补齐繁/英词条。
- 验证：`node --check i18n.js`、`index.html` CSS 括号平衡与全站 28 页 2,780 条 CJK 词条 `zh-HK`/`en` 0 缺失全通过；无头 Chrome 复核 `2560/1920/1440/390 × 三语` 零横溢、Logo/H1 边线 `44px/20px` 精确对齐并完成截图目视验收。无 API/数据库/配置/部署变更，未 commit/push/deploy。详见 `Develop_doc/交接记录_2026-12-08.md`。

### 2026-12-08 · Codex：移除重复的适用空间整段

- 按用户确认，从 `index.html` 移除整个 `#spaces`（标题、长导语、四项判断标准及五张场景卡），同时移除 `spaces.css` 引用。CMS 后台现在直接衔接产品矩阵，再到案例；行业方案页、导航 / 页脚入口及案例复用图片保留。
- 该段没有专用业务 JS；移除前后所有 `<script>` 字节哈希一致，保留本轮其他聊天“引入一位”等文案与已有首屏 / 视频 / 浅色主题改动。清理42个专属词条共84条翻译，所有共享词条值保留；三档宽度×三语9组通过，11个导航 / 方案URL实际200，控制台错误0。具体结果见 [当日交接](Develop_doc/交接记录_2026-12-08.md#移除重复的适用空间区块)。
- `spaces.css` 当前含其他聊天未提交样式，本轮仅停止加载，保留文件供历史回退；不要删除 `assets/space-*.webp`，案例 / 导航等仍在使用。同步更新 README 与项目说明的页面顺序。
- 修改前字节和被移除片段保存在 `D:/CodexData/temp/remove_spaces_20261208`，回退只恢复该段及其引用，不能整库或整文件回退覆盖其他聊天成果。无 API / 数据库 / 配置 / 依赖变化，未提交、推送或部署。

### 2026-12-08 · Antigravity：首页首屏与联系区标题措辞优化（「配一位」→「引入一位」）

- 将 `index.html` 首屏主标题与 `#contact` 联系区标题的「配一位」统一改为「引入一位」，`i18n.js` 同步补齐 `zh-HK` 与 `en`（`introduce an` / `Introduce an AI employee designed for continuous operations`），版本号刷新为 `i18n.js?v=20261208-1`。
- `i18n.js` `node --check` 通过，全站 28 页 2,821 条 CJK 词条 `zh-HK` / `en` 缺失均为 0，无头 Chrome 复核多分辨率三语首屏对齐与零横向溢出；无 API/数据库/配置变更，未 commit/push/deploy。详见 `Develop_doc/交接记录_2026-12-08.md`。

### 2026-12-07 · Antigravity：首页 `#moat` 融合进 `#capabilities` + 全页三语响应式标题与正文排版精修

- **`#moat` 去重融合进 `#capabilities`**：移除与后文能力卡/交付流高度重复的 `#moat`（`.why-section`）区块及失效的 `.dashboard-ui`/`.why-*` CSS/JS，将其核心「全栈自研、一套系统完整负责」提炼为 `#capabilities` 顶部的 4 列横向架构导览条（`.pc-arch`：`大脑决策层`/`平台管理层`/`渲染交互层`/`终端硬件层` + `4合1` 交付标识），并把 03 多语言卡升级为支持真实点击切换普通话/粤语/English（含视区内轮播、悬停暂停与 reduced-motion 兼容）。
- **全页三语标题与说明文案排版统一**：① 首屏 `.hero-lead` 宽度从 `430px` 放宽至 `min(760px, 52vw)`、行高调至 `1.65` 并以 `.t-clause` 句界保护，桌面两行完整成句、手机不断字，同时保留 `.hero-pio-wrap` 与顶部 Logo 左边线 `44px/20px` 精确对齐；② 移除 `#pain`、`#capabilities` 主标题与 10 张 `.pc-ctitle`、`#contact` 标题中的硬编码 `<br>`，统一全页区块标题为 `clamp(30px, 3.2vw, 50px)`（英文 `clamp(28px, 2.8vw, 44px)`）、容器 `1180px`、说明文案 `980px`（英文 `880px`）+ `text-wrap: balance/pretty`，桌面主标题自然单行、390px 手机按逗号断行不拆词；③ 修复 `#contact` 被 `h3.text-4xl.font-sora` 放大的负字距溢出及 `.faq-heading` 英文 `nowrap` 碰撞。
- **验证与状态**：`i18n.js` 补齐 23 条繁英词条，全站 28 页 2,821 条 CJK 词条 `zh-HK`/`en` 缺失均为 0；8 个外链 CSS 与 `index.html` 括号平衡及 JS 校验通过；无头 Chrome 实测 `2560/1920/1440/1280/1024/768/390 × 简/繁/英` 横向溢出均为 `0px`、零重叠裁切、03 多语点击切换通过并完成截图视觉验收；同步解冻 Windows `prefers-reduced-motion: reduce` 下被冻结的全部核心产品动效（`logo-cloud.css` 三排跑马灯、`backend.css` 正向飞轮光环、`capabilities.css`/`.js` 10 张能力演示卡、`product-matrix.css` / `aftercare.css` / `cases-showcase.css` / `spaces.css`），均保留离屏自动暂停并在无头 Chrome 模拟 `reduce` 下实测 Logo 跑马灯 600ms 位移 `-22.6 / +21 / -22.2px`、飞轮光环 `bcSpin` 实测旋转 `rotated: true`。无 API/数据库/配置变更，未 commit/push/deploy。详见 `Develop_doc/交接记录_2026-12-07.md`。

### 2026-12-07 · Codex：三角色视频、首屏转场、标题与对齐修复

- **保留现有设计**：早先 Juice 整体重设计已按用户要求撤回；本轮只修改首屏相关结构 / 样式 / 播放控制、标题词典、三组桌面角色媒体与小熊猫手机变体及文档，保留其他聊天的共享浅色背景和 1760 px 对齐工作。
- **角色素材**：通过用户已连接的 ToDesk 在远端 UE 5.3 工程 `E:/Git/HuaShiKai/HuanZhen.uproject` 离线渲染。最终为科技服女角色 Kiko v07、西装男角色 Mike v14、原装 LesserPanda v15；旗袍 Qiu 已取消并移出网页资产，历史原片另存临时目录。三段桌面主片均为 1920×1080 / 30 fps / 240 帧 / 8 秒 / H.264 / 无音轨，正面膝盖以上，主体靠右。动作分别为腹前单手轻提示、双手讲解、小熊猫抬爪迎宾及侧向展示；Mike 校正头眼并铺满全程口型，小熊猫沿原装 Retarget / Groom / 颈部 LeaderPose，未修改生产角色原资产。
- **小熊猫手机构图**：max-width:720px 改用同源 720×1560、8 秒 / 240 帧的手机变体，角色保持原比例和原动作，口眼置于正文上方；背景仅取原图无人区域，下沿柔和渐隐。桌面三片字节不变。两个手机文件为 assets/hero-lesser-panda-mobile.mp4 / .webp。
- **`index.html` 首屏交互**：移除商业综合体 / 政务大厅 / 展厅导览胶囊，保留三组自动对话。两层视频由同一媒体时钟驱动，下一层播放并提交首帧后交叉淡入，旧层全程覆盖至淡入结束；普通 560 ms，reduced-motion 120 ms。离屏 / 隐藏暂停并恢复当前时间，失败跳过及有界重试。移除会在滚动时露黑的媒体向上百分比视差及缩小入场。男角色和小熊猫 URL 带版本 query，避免旧片缓存。
- **标题与排版**：左侧标题 / 说明 / CTA 作为整体垂直居中；按用户最新要求改为与顶部 Logo 左边线对齐，采用导航同款 clamp(20px, 3.6vw, 44px) padding，并取消 Hero 的 1760 px 内层上限。下方模块的边线规则保留。标题两行为“给你的服务空间，”和“配一位 持续在线 的AI虚拟员工。”，每条保持单行；`i18n.js` 同步繁体与英文，标题按真实可用宽度自适应缩小。补回 Why Us 原手机 padding，解决旧高优先级 40 px 规则造成的手机错位。
- **验证及交付**：三片连续源帧、PNG CRC、完整 8 秒嘴部 / 身体检查、ffprobe、严格解码及 faststart 已通过，Mike / Panda 最后一秒仍有张合；控制器的首帧门控、淡入覆盖、离屏恢复、过期回调、BFcache 和失败恢复检查通过。标题与对齐已在 390 / 768 / 1440 / 1920 / 2560 及三语言检查；新三角色组合的最后网页播放复核结果统一记录于当日交接。无新增 API / 数据库 / SQL / 依赖 / 环境变量；未提交、推送或部署，预览仍为 `http://localhost:4181/`。
- **远端交付**：ToDesk 已将最终10文件包传至 `E:/Git/HuaShiKai/HeroVideo_20261207/hero_delivery_20261207`，传输成功，三主片与手机适配目录已实际打开核对。
- **回退与接手**：本轮最终媒体替换前的 `index.html` / `i18n.js` 和旧片按哈希备份于 `D:/CodexData/temp/hero_site_before_final_media_20261207`。更早的转场和对齐基线在 `D:/CodexData/temp/hero_transitions_20261207`。不得整库 reset 或暂存其他聊天的未提交工作；完整制作版本、文件字节 / 哈希、远端位置及实际网页结果见 [当日交接](Develop_doc/交接记录_2026-12-07.md) 与 [项目说明](Develop_doc/项目说明.md#46-首页角色视频与标题)。

### 2026-12-07 · Antigravity：首页 `#pain` 宽屏对齐修复 + 首屏外全页统一共享浅色背景

- **`#pain` 宽屏对齐修复**：根因为 `#pain` 内 `.service-scene-wrap` 带有 `.max-w-7xl`，被 `section > .max-w-7xl { max-width: none; }` 覆盖且缺少 `max-width: 1760px; margin: 0 auto;`。已改为 `.service-scene-wrap` 统一 `1760px` 居中、移除 `#serviceScene` 冗余类名、`.service-scroll-grid` 改 `width: 100%`、水印 `left: 0`，并将 `#moat` 左右内边距对齐为对称 `40px`。
- **首屏外统一共享浅色背景与 5 个深色板块转浅色**：在 `index.html` 顶层挂载唯一全局固定浅色 Grainient 背景 `#homeLightCanvas`（WebGL 上下文从 11 个降至 1 个），移除各区块独立 `.grainient-bg` 与 `.has-grainient`，将 `#pain`、`#backend`、`#spaces`、`#cases`、`#logoCloud` 全面转为高对比浅色主题（无 `backdrop-filter`），并让全部 11 个首屏以下板块（含 `#moat`/`#capabilities`/`#products`/`#aftercare`/`#contact`/`.faq-section`）透明共用同一浅色背景；`#hero` 与 `#site-footer` 位于 `z-index: 2` 保持完整深色。
- **`#pain` 5 步视觉去“AI 味”精修重构（`service-scene.css` / `service-scene.js` v3）**：彻底去除统一 SaaS 看板外壳、脉冲绿点、紫色胶囊堆砌与“输入→连线→输出”套路，以 95% 中性建筑色 + 5% 品牌紫点睛为 5 步定制互不重复的实体/编辑媒介——01 全出血实景空间画框（商业/政务/交通实景 + 原位空间落点与导视卡片）、02 瑞士排印耗时标尺对比（`00:08→00:54` 5 步细灰标尺 vs `1.2s` 双层 SVG 声波细带与口语大字）、03 冷文字信息屏 vs 暖白影棚半身数字人双联构图、04 物理窄边大屏硬件视窗（左侧同步口播 + 右侧瑞士导视路线/护照窗口标牌/航显席位板）、05 水平飘过原声流 → 3 行瑞士建筑需求账本；同步补齐 79 条 v3 文案三语。
- **验证与状态**：`service-scene.js`/`i18n.js` `node --check` 通过，`service-scene.css`（212/212）与 `index.html` `<style>`（1310/1310）及 6 个 CSS 花括号全平衡，全站 28 页 2,844 条词条 `zh-HK`/`en` 缺失均为 0；无接口/配置影响，未 commit/push/deploy。详见 `Develop_doc/交接记录_2026-12-07.md`。

### 2026-12-03 · Antigravity：全站视觉统一、动效交互升级、内容打磨与 Lenis 惯性滚动恢复

按全方位审计清单完成了首页与全站子页的四批优化，并在 `http://localhost:4181/` 提供无缓存实时预览：

- **内容硬伤修复与口吻优化**：修复首页 FAQ `AvatarX` → `幻真`、CMS 数据周期（`14 日交互量，日均 80.1 次`）、`#pain` 第 5 点 `XX城`/繁体混入、`news.html` `中国港城` → `中港城与朗壹中心`、页脚 `© 2026`；替换 `#capabilities` 卡片 01 与 `#backend` 原生 Emoji 为 Lucide 图标；精简 `news.html` 重复导读并调整 `cases.html` 与 `detail-page.js` 叙事重心，保持事实边界的同时去除过度防御口吻。
- **深色体系与转化闭环**：重写深色企业级 `contact.html`（新增 `contact.css`/`contact.js`，支持 `?topic=` 参数预填、多选方向、校验与需求摘要生成/复制）和深色 `about.html`；全站统一 `#bd00ff → #7000ff` 主色与 `Sora` 字体，收紧子页 `100dvh` 首屏；页脚统一 `#08090c` 与 `1760px` 宽版；深色页滚动时顶部导航自动呈现磨砂衬底（`.nav-dark-scrolled`）；Mega Menu 预览改为交叉淡入；FAB 按钮增加开合旋转与错落入场；默认语言改由 `navigator.languages` 瞬时判定。
- **首页与子页交互升级**：首页 Hero 新增次级 CTA 与 3 场景交互对话切换；`#backend` 灰色骨架升级为 3-Tab 真实感 CMS 工作台与同步联动飞轮；`#spaces` 5 张大卡接通方案详情页；`#cases` 桌面叠层增加滚动景深缩放；`#aftercare` 进度条改 GPU `scaleX()` 步进绘制并支持点击/键盘切换；移除 `#moat-legacy` 死代码、`product-matrix.css`/`recognition.css` 在 Grainient 上的 `backdrop-filter`、`#contact` 装饰光球；`#mouseGlow` 改 GPU `translate3d()`、`#logoCloud` 离屏暂停；`products.html` 新增 30 秒交互选型器，20 个详情页新增吸顶 Scroll-Spy 目录条，`news.js` 支持 `startViewTransition` 平滑筛选。
- **实测回归即时回修（3 项）**：① 恢复首页及 `site.js` 全站 Lenis 垂直惯性滚动与视差（移除 Windows 系统动画关闭时触发的 `prefersReducedMotion` 门控）；② 恢复首屏 `#heroChat` 气泡逐条弹出、3 场景自动轮播以及 `bc-wheel`/`aftercare`/仪表盘等交互演示的动态播放；③ 修复 `site.css` 中 `.mega-preview-card.active` 覆盖父级 `visibility`/`pointer-events` 导致的屏幕中上方幽灵悬停误触顶部 Mega Menu 展开问题，并增加收起态全子元素禁穿透保护。
- **`about-background.html` 单页深度重构**：按逐页打磨计划重写 `about-background.html` / `about-background.css` / `about-background.js`（并同步 49 条 `zh-HK`/`en` 译文至 `i18n.js`）：① 12 块去重重组为 9 块（合并价值观与 4 条信念为“X 胜过 Y”划线对比卡、合并交付方法与 4 类交付物为 4 步进度轨、将四项能力改为大脑/形象/运营/身体 4 层交互结构图、将 5 职能改为围绕中心 AI 员工的环形交互图）；② 首屏换用 UE 数字人立绘 `avatar-2_half-clean.png` 与双 CTA，撤除与首页重复的头图与 3 张空场示意图；③ 数据条改为 4 项可核实产品事实（4 层/3 类/3 种/1 套）+ 计数动效，背书区压缩资质卡并引入信和集团公开项目锚点；④ 新增 GSAP ScrollTrigger 驱动的历程时间线绘制、交付进度轨、使命金句逐字点亮、首屏视差、磁吸按钮及组内错落入场，全页品牌色统一为 `#bd00ff → #7000ff`。验证 `node --check`、CSS 括号平衡及全站 `zh-HK`/`en` 缺失均为 0。
- **验证与交付状态**：13 个 JS/MJS 通过 `node --check`，`index.html` 内联脚本通过 `vm.Script` 校验，16 个 CSS 花括号配对通过，28 个 HTML 本地静态资源缺失为 0，2,861 条 CJK 词条补齐至 `i18n.js` `zh-HK`/`en` 缺失均为 0。无 API/数据库/部署配置变更；全部改动仍在本地工作树，尚未 commit、push 或 deploy。详见 `Develop_doc/交接记录_2026-12-03.md`。

### 2026-08-27 · Codex：最终响应式、语义与全量验证收口

内容扩充完成后，本轮对窄屏布局、长英文、证据语义和 5 个 About 详情包装页做了最后收口，并把此前“仍在进行”的验证状态更新为实际完成结果。

- **12 列网格与媒体比例**：`catalog.css` 为 Solutions 的 12 列场景父网格显式设置 `column-gap: 0`，避免全宽场景行叠加父级列间距；场景媒体改用适合长内容的 `aspect-ratio: auto`。`news.css` 保留桌面 12 列跨度和 16:9 新闻媒体比例，手机单列时将 news/thread 两个网格的 `column-gap` 清零。
- **Cases 小屏顺序**：宽屏反向 dossier 的图片 `order: 2` 只在宽屏使用；进入窄屏前复位为 `order: 0`，随后再折叠单列，避免图片覆盖正文或视觉顺序与 DOM 阅读顺序冲突。
- **长文本窄屏修复**：About 的英文 stat 在手机断点缩小字号并允许 `overflow-wrap:anywhere`；Sino 证据来源链接在小屏取消 `white-space: nowrap`，允许长链接文案安全换行。最终重新检查时两处均无内部裁切。
- **About 包装页补齐样式**：`about-agent.html`、`about-avatar.html`、`about-cms.html`、`about-hardware.html`、`about-mission.html` 已使用完整详情壳层并显式加载 `detail-page.css?v=20260827-3`，不再出现有正文但缺详情样式的页面。
- **Sino 原生语义**：公开事实 ledger 从无语义容器改为原生 `<ul>` / `<li>`；CSS 保留桌面三列事实、内容、证据状态呈现，小屏折叠单列。
- **最终验证范围**：25 个重构目标页包括 About、News、Products、Solutions、Cases 五个主页面，5 个产品、6 个方案、4 个案例和 5 个 About 分型详情页。25 页 HTML validate 错误为 0；Products、Solutions、Cases、About、News、Sino 六个代表页面 axe 各为 0；25 页英文正文与 `<head>` 的 CJK 残留均为 0。
- **资源与手机扫描**：25 个目标页加首页共 26 页静态资源缺失为 0；35 项 HTTP 资源失败为 0；390px 对 25 个目标页逐页扫描，除产品职责表有意横向滚动外，没有内部裁切。
- **影响与交付状态**：没有 API、数据库、SQL、依赖、构建脚本、环境变量或部署配置变化。本轮所有页面、样式、脚本、素材和文档仍未 commit、未 push、未建 PR、未 deploy。

### 2026-08-27 · Codex：内容扩充与差异化详情分型

用户反馈第一轮核心子页内容仍偏少，而且详情页结构过于相似。本轮保留深色企业视觉与统一导航，但重新按“用户为什么进入这页、需要做什么决策”组织内容，不再让所有页面重复同一套摘要、三段故事和落地要点。

- **产品总览扩充**：`products.html` 从产品卡目录扩展为一套完整服务体系，增加幻真/CMS/线上与现场终端的职责关系、配置如何到达现场、三种终端的适用方式、产品组合模式、采购前问题、五类可执行交付物和试点至扩展路径。
- **方案总览扩充**：`solutions.html` 补充共同服务底座、六类场景的旅程/内容/治理细节、人工接力与权限边界、六阶段交付路径、首次方案会资料清单和场景准备度说明。六个行业入口共享能力底座，但正文不再只是替换行业名称。
- **案例总览扩充**：`cases.html` 增加公开可核验项目、项目实践、场景方法三级证据说明；信和项目展开公开事实记录与证据含义，天津消防、博物馆/展馆、景区游客中心分别用项目实践或场景蓝图描述；另补充交付复盘、试点到复制的三道判断和沟通材料清单。
- **十类详情分型**：`detail-page.js` 新增 `DETAIL_VARIANTS` 与对应渲染逻辑。幻真用 `capability`，CMS 用 `operations`；Nano、Pro、Robo 分别使用 `hardware-nano`、`hardware-pro`、`hardware-robo`；商业综合体/酒店使用 `journey`，政务/金融使用 `governance`，文旅/展陈使用 `experience`；信和公开项目使用 `dossier`，天津消防使用 `retrospective`，博物馆与景区使用 `blueprint`；5 个旧 About 能力页使用 `about` 协作结构。
- **页面结构差异**：不同分型分别使用能力层、运营循环、近场任务、远近视距、移动路线、用户旅程、治理链、体验章节、公开事实档案、已知/未知复盘、场景蓝图与协作地图等内容结构。15 个主要详情页实测各有 9 至 10 个语义区块，中文内容为 1111 至 1636 字。
- **About/News 补充**：`about-background.html` 增加“需求如何转成可运营服务”、参与角色、五类专业协同和四类项目交付物；`news.html` 增加阅读路径、三条主题脉络、来源与事实边界、媒体可沟通资料范围及来信建议。
- **证据边界不放宽**：信和页面继续只写公开来源能证明的事实；天津消防不增加未经公开验证的规模或成效；博物馆/展馆、景区游客中心继续明确为场景方法；所有通用空间图和生成图仍是示意，不作为现场证据。
- **响应式修复**：`catalog.css` 为扩充后的产品架构、组合、方案旅程、案例档案、表格和准备度模块补齐 1180/900/760/520 等断点；`detail-page.css` 为各分型的 hero、能力层、治理链、体验章节、路线、档案和蓝图结构补齐单列与窄屏规则。
- **本轮实际验证**：目标 HTML 已通过 validate；15 个主要详情页逐页统计为 9 至 10 个区块、1111 至 1636 字，并在 390px 视口逐页验证无横向溢出。
- **影响与状态**：本轮没有新增或修改 API、数据库、SQL、依赖、构建脚本、环境变量或部署配置。所有变化仍未 commit、未 push、未建 PR、未 deploy。

### 2026-08-27 · Codex：首屏缺图修复与核心内容体系重构

用户要求用 TasteSkill 的 `design-taste-frontend` 设计方法优化官网，并把关于、新闻、产品矩阵、解决方案和落地案例一起重做。本轮采用克制的深色企业科技方向，内容强调任务、交付边界与证据，不使用无依据的营销指标。

- **首屏缺图根因与修复**：原首页引用 `StartRoom_Post.0180.png`，同类 mega menu 和详情图还引用 `TakePhotos*.png`、`20240923-181914.png`；这些源渲染图被 `.gitignore` 排除，从 GitHub fresh clone 后不存在。新增应纳入版本控制的 `assets/hero-virtual-employee.webp`，并把首页、关于页、共享 mega menu 与详情数据改为仓库内稳定资源；21 个目标页的本地引用检查当前 `missing=0`。
- **生成图片披露**：首屏 WebP 由内置图像生成能力制作，提示方向为“现代商业服务空间、AI 虚拟员工位于画面右侧、左侧保留深色文案空间、克制紫青光、不含文字/Logo/霓虹赛博朋克元素”。最终文件为 1672×941 的 `assets/hero-virtual-employee.webp`。它只作为产品能力和场景示意，不代表任何客户现场。
- **关于与新闻**：`about-background.html` 配套新增 `about-background.css`、`about-background.js`，重组公司背景、原则、使命、能力与 CTA；`news.html` 配套新增 `news.css`、`news.js`，加入非对称头图、筛选与动态数量反馈。`recognition-news.js` 的 6 条占位内容已替换为可回溯的公开报道和公司新闻链接。
- **三类总览**：重写 `products.html`、`solutions.html`、`cases.html`，新增共享 `catalog.css`、`catalog.js`。产品页按幻真、CMS、Nano、Pro、Robo 组织；方案页按商业综合体、政务、文旅、展陈、酒店、金融组织；案例页明确区分公开项目、项目实践和可复用场景方法。
- **15 个详情页（首轮基线）**：5 个产品、6 个方案、4 个案例详情 HTML 先统一使用 `theme-dark detail-page` 壳层，正文收敛到 `detail-page.js` 的结构化数据，基础样式收敛到新 `detail-page.css`，并删除无来源的成果数字与“后续替换真实数据”占位说明。其后的同日迭代已在本文件上方记录为十类差异化分型，不应再把这一首轮基线理解为同一套页面结构。
- **公开证据边界**：`case-sino.html` 仅使用前海梦工场公开报道中能核实的中港城、朗壹中心及迎宾、导览、咨询信息，并保留外链；天津消防教育基地不写未经公开验证的成果，博物馆/展馆与景区游客中心明确为场景方法。`assets/space-*.webp` 均标注为示意图。
- **三语与共享交互**：`i18n.js` 补齐新页面正文、替代文本和无障碍文案的香港繁体与英文。`site.js` / `site.css` 修复移动菜单与 FAB 的 `aria-expanded`、`aria-hidden`、`inert`、Escape 收起和键盘焦点，并在 reduced-motion 下跳过 Lenis/GSAP；语言切换会派发 `site-language-change` 供新闻数量同步更新。
- **首轮验证状态**：`node --check detail-page.js`、`site.js`、`catalog.js`、`about-background.js`、`news.js` 均通过；首页、5 个总览/内容页和 15 个详情页共 21 页的本地资源引用检查 `missing=0`；桌面与手机代表页抽查均为 `broken image=0`、横向 `overflow=0`。当时尚未完成的 axe、英文与扩展页面验证，已由本文件上方“最终响应式、语义与全量验证收口”条目补齐。
- **接口与交付状态**：没有新增或修改 API、数据库、SQL、依赖、权限、密钥、构建脚本或部署配置。当前本地静态服务为 `http://localhost:4181/`；本轮全部业务、素材与文档变化未提交、未推送、未建 PR、未部署。

### 2026-08-27 · Codex：新电脑完整克隆与文档基线

用户从另一台电脑迁移到本机继续维护官网。本轮将公开仓库完整克隆到 `D:\company_project\company_landing_page`，并按公司工作区规范建立标准文档入口；没有修改任何业务页面、样式、脚本、素材、依赖或部署配置。

- **Git 基线**：远端为 `https://github.com/TaNet1/2077landingpage_demo.git`；分支 `main`；HEAD 与 `origin/main` 均为 `23553cfed2647d50499955560f2634a640e6f096`；完整历史 83 个提交，非浅克隆，无子模块。
- **完整性验证**：`git fsck --full` 无错误；克隆后首次 `git status` 干净；9 个根级 JS/MJS 文件全部通过 `node --check`。
- **文档变化**：新增 `Develop_doc/项目说明.md` 和 `Develop_doc/交接记录_2026-08-27.md`；同步纠正 README/HANDOFF 对 `.claude/launch.json` 端口、未挂载 recognition 模块和当前 Git 状态的描述。
- **当时现状风险**：fresh clone 中有 8 个源渲染 PNG 被 `.gitignore` 排除但仍被首页、关于页、详情页或 mega menu 引用，因此浏览器会出现缺图；新闻仍有占位内容，联系表单没有提交逻辑。缺图和新闻占位已由本文件上方同日后续条目解决，联系表单仍是当前遗留项。
- **接口/数据库/配置影响**：无 API、数据库、SQL、依赖、权限、密钥和运行配置变化；既有第三方 CDN 依赖不变。
- **提交与部署**：上述文档变化尚未提交、未推送；未创建 PR，未启动部署。本轮没有执行 1440/768/390 浏览器视觉回归，因为业务代码与视觉资源未改。

### 2026-07-16 · Codex：capabilities 卡片 05-10 业务动画重做 + 卡片 02 传感器定稿

用户继续逐张重做「一台设备，就是一个超级服务中枢」的能力卡片。目标不是堆抽象科技特效，而是让普通用户能看懂产品在现场具体做了什么。本轮保留 Claude 建立的 12 栅格 Bento 和 `.is-live` 激活模型，重做 05-10 的视觉内容，并修正卡片 02 传感器。

- **02 主动感知与精准拾音**（`index.html` + `capabilities.css`）：传感器改成纵向长条，中央是摄像头；摄像头上方、下方分别为一列纵向排列的 5 个麦克风孔，总计 10 孔。桌面和移动端各有独立尺寸，保持「上 5 / 摄像头 / 下 5」结构。
- **05 品牌专属工作空间高度定制**：不再使用抽象方块模拟，改用 `assets/ue_workspace/` 的真实 9:16 界面。新增 `assets/ue_workspace_webp/`，将 8 张 1080×1920 PNG 转成 540×960 WebP，总体积约 153 KB。18 秒循环依次演示背景颜色（粉/绿/黑）、虚拟人居中、Logo 左/中/右位置；右侧配置面板对应高亮，最后保留静态「更多配置」。
- **06 界面智能调度与协同呈现**：改成 12 秒、4 状态流转：待机服务入口 → 营销模式（PPT 立牌）→ 展示模式（黑色幕布播放视频/图片/PPT）→ 内容调用（WebView + 问答展示列表）。视觉中不放虚拟人图片，只用清晰标注的界面区块解释调度能力。
- **07 场景化内容矩阵与千人千面推荐**：改成 12 秒、3 套问询循环（咖啡店 / 亲子活动 / 安静休息区）。每套先显示用户问题和「理解场景与偏好」，随后出现「推荐内容已生成」，右侧内容矩阵根据意图重新组合；已删除旧的 URL 参数和查询串表达。
- **08 跨端接力的全域动态导航**：10.5 秒循环动态绘制 L1-L3 跨楼层路线，明确起点、电梯连接点、目的地；路线完成后二维码气泡出现，再通过数据传递线进入手机，手机端显示蓝色实时定位点和导航路线。
- **09 开放 API 与深度指令控制**：删除普通用户难懂的终端/代码界面，改成「企业业务系统（会员/排队）→ 统一能力接口（安全鉴权与指令编排）→ 播报通知 / 动作指引 / 调起界面」的可视化链路。数据包依次流动、动作逐项高亮，最后显示指令执行完成与耗时。
- **10 交互数据沉淀与 AI 敏捷运营**：补齐今日问询、高频需求、满意度三个指标，7 日互动柱状趋势、高频主题条形图，以及两条轮换的 AI 运营建议。图表、主题进度和建议内容都有独立循环动画，不再是静态装饰面板。
- **i18n**（`i18n.js`）：为 05-10 新增的模式、问题、路线节点、API 动作、数据指标和运营建议补齐繁中/英文。英文模式 DOM 检查仅卡片 03 的 `data-i18n-skip` 语言切换演示保留中/粤语样例，05-10 无残留中文。
- **响应式**：05-10 在 ≤768 px 下统一为 300 px 宽的固定视觉舞台；实测各卡 `scrollWidth === clientWidth`。卡片 08 的路线、二维码和手机在窄屏内重新定位；05 的真实界面保持 9:16，不拉伸。
- **资源版本**：`capabilities.css?v=20260716-9`、`i18n.js?v=20260716-2`。
- **验证**：`node --check i18n.js`、`site.js`、`capabilities.js` 全部通过；1440×900 和 390×844 浏览器逐卡截图检查完成；桌面/移动端页面均无横向溢出，8 张 WebP 全部加载成功、无 broken image；控制台无运行错误，仅保留项目已有的 Tailwind CDN 生产提示。当前预览为 `http://localhost:4181/`。

**维护注意**：05-10 的新样式位于 `capabilities.css` 中 `/* --- 05-10 capability visual systems (2026-07-16) --- */` 后方，文件前部仍保留一部分旧 05-10 规则，但新 DOM 已不再匹配或被后置规则覆盖。后续如做 CSS 瘦身，可在视觉回归后单独清理，不要在本轮未提交改动中盲删。

**未提交。** 本轮直接修改 `index.html`、`capabilities.css`、`i18n.js`，并新增 `assets/ue_workspace_webp/*.webp`；工作区仍混有此前 Claude/Codex 与用户素材改动，提交时必须逐文件审查。

### 2026-07-16 · Codex：capabilities 卡片 02「主动感知与精准拾音」重做为完整音频链路

用户要求卡片 02 不再重复上方「为真实现场设计」的音浪动画，而是讲清一条完整业务链路：用户走近 → 摄像头判断潜在交互意向 → 虚拟人主动迎宾 → 复杂声场中定向拾音 → 麦克风阵列处理 → 音频前处理 → ASR 流式识别 → 输出干净文本。已在 Claude 当天重做的 12 栅格 Bento 结构内完成，未改其他卡片布局。

- **现场画面**（`index.html` + `capabilities.css`）：14 秒循环分为 5 个阶段，使用正视场景而非旧的俯视声场。交互用户进场后，连续帧确认与迎宾闸门通过，幻真主动说「您好，请问有什么能够帮到您」；随后路人交谈、旁人说话与环境广播同时出现，紫色定向波束只锁定交互用户。
- **用户原声与最终文本形成对照**：用户气泡跟随交互用户显示「嗯……请问，那个母婴室……在几楼？」，音量波形也放在该用户旁边；最终 ASR 输出仍为去掉语气词后的「请问母婴室在几楼？」。移动端单独向左避让，避免与右下角客服 FAB 重叠。
- **传感器造型**：删掉像手机的屏幕结构，改成极简白色传感器，中央 1 个摄像头，上下各 5 个麦克风孔（DOM 实测共 10 个）。
- **三段内部处理状态**：不再只让卡片外框轮流高亮。每个节点增加进度轨与 3 个逐步点亮状态：十麦阵列为 `DOA 锁定 32° / 波束形成 / 侧向抑制 -18 dB`；音频前处理为 `AEC 回声消除 / NS / AGC / VAD 切分 · 16 kHz`；ASR 为 `端云路由 / 流式解码 / 置信度 0.96`。节点间数据包沿连接线继续向后流动。
- **事实依据**：处理名称来自 `knowledge_source/产品端到端链路.html`，包括 DOA、beamforming、AEC、NS、AGC、VAD、16 kHz 单声道、端云路由、streaming partial/final 与置信度，避免编造身份识别能力。
- **i18n**（`i18n.js`）：新增口语原声和 9 个内部处理步骤的繁中、英文翻译；英文移动端实测无截断。`capabilities.css` 缓存版本更新为 `20260716-3`。
- **验证**：`node --check i18n.js`、`node --check capabilities.js` 通过；CSS 花括号 `515/515`；1440 桌面逐秒采样确认顺序为迎宾 → 复杂声场 → mic → DSP → ASR → final；390 移动端 `pageOverflow=0`、9 个步骤无文字溢出；中英文均实测。当前本地预览仍为 `http://localhost:4181/`。
- **维护注意**：处理步骤的内部动画延时（6.2s、8.65s、10.75s 等）与 `--pc-u2-cycle: 14s` 成套设计。以后若改总时长，必须同步按比例改这些秒数，否则节点外框与内部步骤会错拍。

**未提交。** 本轮直接修改 `index.html`、`capabilities.css`、`i18n.js`、`HANDOFF.md`，工作区还混有此前未提交改动，提交时请按文件和 diff 范围审查。

### 2026-07-16 · Claude：#capabilities 整段替换成 12 栅格 bento（用户原型 html-preview (6)）

用户给了新原型 `D:/Downloads/html-preview (6).html`（「呼吸感 12 栅格高定版」），要求把「一台设备，就是一个超级服务中枢」**整段换成该样式**，内容可适当调整、样式动画可在其基础上优化。**⚠️ 这意味着 2026-07-15 下面两条「第 01 点 / 第 02 点右侧动画重做」的实现已整体退役**——但当时确认的产品事实（多意图一次处理一个、迎宾闸门、十麦阵列）保留进了新视觉。

- **布局**：10 张卡按 12 栅格排 4 行——`8+4 / 4+4+4 / 5+7 / 4+4+4`（01 和 07 是横排卡：左字右图）。`capabilities.css` **整文件重写**（demo 裸类名 `.card/.eyebrow/.main-title/.visual-area` 全部换成 `pc-` 前缀 + scope 到 `#capabilities`，token 收进 `#capabilities{--pc-*}`，keyframes 前缀 `pc`）；`capabilities.js` 重写（旧的行级 GSAP 视差、pointer 跟随、`--pc-scroll-y` 全部退役）。`index.html` 用 node 脚本按 `<section id="capabilities"` → `<!-- BACKEND` 边界整段替换，两个资源版本 bump 到 `20260716-1`。
- **激活模型（对 demo 最大的改动）**：demo 所有微交互都挂在 `:hover` 上——**触屏设备上完全死**，也违反本站「动画在进入视区时播放」的约定。改成每条状态规则用 `:is(:hover, .is-live)`：`.is-live` 由 `capabilities.js` 的 IntersectionObserver 按可见度 ≥35% 切换（离开视区移除 → 回来重播），hover 对指针用户等效触发。**reduced-motion 下阈值降到 5%** 且所有 transition/animation 关掉、终态直接落位（u7 打字宽度和 u2 波束是 keyframe 驱动，reduced-motion 块里补了显式终态）。
- **修掉 demo 自带的 bug**：`.u3-item` / `.u7-item` 的高亮用了 `var(--brand-light)`，**但 demo 的 `:root` 里根本没定义这个变量**——原型里这两个高亮其实是失效的。已定义 `--pc-brand-light: rgba(189,0,255,.08)`，实测激活后 `u3_item2Bg = rgba(189,0,255,0.08)` 生效。
- **其他优化**：② 02 的麦克风孔从 demo 的 5 个改成 **10 个**（十麦阵列）；③ 01 的 JSON 块初始 opacity .25（骨架可见，不是空洞）、03 下拉初始 .35；④ JSON 的引号和 `// ` 注释符**放进 CSS `::before/::after`**——否则文本节点变成 `"餐饮推荐"`/`// 现在处理`，与词典 key（trim 后原文）对不上，英文模式会残留中文（老坑）；⑤ 内层动效延迟错开（u1 json .25s、u3 勾选 .35s、u9 第二行 .55s、u10 报告 .55s），符合规范的错落节奏。
- **文案与 i18n（收支：+2 / -31）**：10 张卡标题+描述**原样复用旧段落的 key（连 `<br>` 断点都保留——两半各是独立 key）**，i18n 零改动；新增仅 2 条：头部副文案（demo 的，「等人点击」那段）+ `AI 运营建议生成`。demo 里「100% 忠于企业规则」这类超额承诺没有采用（沿用原描述）。**死 key 清理用脚本做的**：从旧段落提取全部 CJK 文本节点（78 个候选）→ grep 全站 html/js（排除 i18n.js/备份/worktrees）→ 31 个不再出现的 key 从两语词典删除（含 07-15 两轮的三拍动画文案、旧 03-10 视觉文案），47 个仍在使用的自动保留。脚本在 scratchpad/sweep-keys.js，思路可复用。
- **断点**：≤1200 → `c8/c7` 占满 12、`c4/c5` 占 6（横排卡保持左右结构，宽度够）；≤768 → 单列、横排卡转纵向堆叠（字上图下 + 分隔线）、visual 固定 250px、u7 第三张推荐卡隐藏。**注意 `.pc-u1-scan` 在激活终态 `translateX(100%)` 时几何盒越出卡片**——被父级 `.pc-u1-input` 的 `overflow:hidden` 裁掉，视觉无问题；用 getBoundingClientRect 做溢出检测时这是**误报**，别当真去修。

**验证（浏览器实测）**：1440 栅格 `8/4 · 4/4/4 · 5/7 · 4/4/4`（每行合 12）；**强制 `.is-live` 后 10 张卡的激活态全部落位**（u1 json opacity 1、u2 波束 `pcBeamSweep` + 10 孔全紫、u3 下拉展开 + 第 2 项高亮、u4 进度 160px 满、u5 栅格 morph 到 144/72、u6 子窗上位、u7 参数打字到 108px + 第 2 项放大、u8 手机浮现、u9 两行打完 + 光标闪、u10 第 4 根柱满高 + 报告浮现）；真实滚动中 observer 自动切换（视口内 5 张 live）、GSAP 进场后无卡片滞留隐形（13 个 ScrollTrigger）；1100 跨列 `12/6/6/6/6/6/12/6/6/6`、768 单列堆叠、390 无溢出且 u7 第三卡隐藏——**各档 `pageOverflowPx=0`**；zh-HK/en 切换正确、**en 下整段残留 CJK=0**；section 顺序 `hero→pain→moat→capabilities→backend` 不变；旧类名（pc-row/pc-stage/pc-intent/pc-perceive/is-running 等）全站残留 **0**；`node --check` 三文件通过；无 console error。

**未提交（等用户真机确认视觉后再 commit）。**

### 2026-07-15 · Claude：#capabilities 第 02 点「主动感知与精准拾音」右侧动画重做

接着 01 往下做第 02 点。

- **旧版为什么要换**：右侧是「噪声波形 → 圆形传感器(Acoustic Shield) → 干净波形」。① **它是 10 格里最空的一个**（面积仅 **18%**，605×109 塞在 797×458 的舞台里）；② 左侧文案承诺了 5 件事（视觉传感器主动发现服务对象 / 十麦阵列 / 降噪 / 声源定位 / 热词识别），**右侧只演了「噪声进、干净出」**——摄像头没有、人没有、声源定位没有、热词没有，「十麦」还画成了 5 根条；③ `Acoustic Shield` 是个纯装饰的英文标签。
- **新版：设备前方的俯视场**（8.4s，与 01 同一套 `.pc-steps` 三态状态条与节拍）。素材来自 `knowledge_source/产品端到端链路.html` 的 S1/S2：
  1. **人脸存在检测**（0–2.8s）：波束宽扫；两个路人**横向漂移**且始终不亮（标 `路过 · 不触发` —— 即**迎宾闸门**用冷却时间过滤路人，这是链路文档里明确写的行为）；中间那位 `停留 1.2 秒` → 圆点亮紫、标签转紫 = 确认。
  2. **声源定位 · 波束形成**（2.8–5.6s）：波束**转向并收窄**对准停留者（`scaleX(.34)`）；两侧 `背景音乐` / `人群嘈杂` 压到 .2 = 侧向噪声被抑制；十麦圆点按 `--i` 错开 40ms 依次点亮成紫色（涟漪指向说话人）。
  3. **降噪后提取人声**（5.6–8.4s）：底部 `现场声场`（噪声条持续抖动，**不静音——我们是从噪声里提取，不是让现场安静**）→ `提取出的人声` 干净波形升起 → `热词命中 · 店名`。
  - 设备底座写着 **`十麦克风阵列 · 只检测人脸存在，不做身份识别`** —— 后半句是链路文档 S1 的原话，属隐私正面事实，值得写在脸上。
- **⚠️ 波束角度是几何，不是手感（最大的坑）**：波束锁定角 = `atan(dx/dy)`（阵列中心 → 停留者）。
  - 一开始把停留者放在 `left: 37%`，**dx 随场地宽度变、dy 是固定 px → 角度在同一个断点内部都会漂**。实测 1440 需要 -29.8°、768 只需要 -14.2°，写死必然指偏。
  - 改法：① 停留者改成**距中心固定像素**（`left:50%; margin-left:-84px`），dx 恒定 → **实测卡片宽从 300 到 540，required 恒为 -27.7°（`stable: true`）**；② 锁定角提成变量 `--pc-lock`，**每个断点单独实测**：桌面 `-30deg`、≤1100 `-28deg`、≤665 `-23.5deg`（三档实测误差均 <1°）。**改 `.pc-person-c` 的偏移或 `.pc-field`/`.pc-beam` 的尺寸，就必须重新量这三个角。**
- **另一个坑**：`.pc-perception` 的旧移动端规则在 **≤665** 块里，但 768 走的是 **≤1100** 块 —— 第一版把新规则写进 ≤665，导致 768 完全没生效（卡片 422 > 舞台 410、角度用的还是桌面值）。**这两档都要写。**
- 英文 `路过 · 不触发` 初版译成 `Walking past · no trigger`，标签居中在圆点下方、**窄屏时溢出场地框**，已缩短为 `Passing · ignored` 并把左右路人从 17%/82% 收进到 20%/80%（≤665 为 24%/76%）。
- 旧的 `.pc-perception` / `.pc-sensor*` / `@keyframes pcSensorLock` / `Acoustic Shield` **已连根删除**（css/html 引用均为 0）。`.pc-wave` / `pcNoise` / `pcCleanVoice` 保留复用，但 `pcCleanVoice` 时长 6.2s→8.4s、起点挪到 60% 之后（干净人声只在第三拍出现）。
- **i18n**：新增 11 个 key（zh-HK + en）。

**验证（浏览器实测）**：**填充率 18% → 79%**（卡片 683×422 / 舞台 797×458，余 36）；三档均装得下 —— 768 `366×345`(余 65)、390 `312×316`(余 15)；**三档波束实测指向误差 <1°**（1440 需 -29.6/配 -30、768 需 -27.7/配 -28、390 需 -23.5/配 -23.5）；逐帧采样时间轴：1.3s 波束扫到 +22° → 2.5s 停留者锁定(`personLocked: true`) → 3.6s 波束转到 -30° 且噪声降到 .25 → 6.3s 干净波形升起 → 7.3s 热词出现，**`loopCloses: true`**；十麦圆点数 = 10；三语标签无一溢出场地框；en 下本卡残留 CJK = 0；**其余 9 格零溢出**；各档 `pageOverflowPx=0`；无 console error。

**未提交。** 剩下 8 点等用户逐个来。

### 2026-07-15 · Claude：#capabilities 第 01 点「专家级意图解析」右侧动画重做

用户要逐点重做 `#capabilities`（一台设备，就是一个超级服务中枢）的右侧动画，先做第 01 点。

- **旧版为什么要换**：右侧是「问句 + 一道扫光 + 两行结果（`餐饮推荐 98%` / `泊车查询 96%`）」。三个问题：① **98%/96% 是编出来的装饰性数字**，违反 DESIGN_GUIDELINES「数据视觉需要体现业务价值，不能只展示少量装饰性数字」；② 扫光是「AI 正在思考」的通用套路，属于被禁的「没有业务意义的抽象动画」；③ **只演到「贴标签」就停了**——左侧文案承诺的「严格依据企业知识和业务规则组织专业答案」全程没出现，既没有答案也没有企业知识，而这才是护城河。
- **新版三拍（8.4s 一循环）**，用户确认了真实产品行为是**「多意图时处理第一个并提示逐个进行」**（见 `knowledge_source/产品端到端链路.html` 导航意图那节的规则），所以不是并行解析两个意图：
  1. **拆解诉求**（0–2.8s）：问句前半句亮起 → `餐饮推荐` 出现并标 `现在处理`；后半句亮起 → `泊车查询` 出现但压到 .5 并标 `排队中`。
  2. **匹配企业知识**（2.8–5.6s）：`「带小朋友」「比较好」` 原地换成 `亲子场景 · 需儿童餐椅`（模糊 → 精确）；同时**右侧「企业知识库」整片扫过 → 只留 `美食` `设施` 两条亮着**。后半句转灰 = 已挂起。
  3. **组织答案**（5.6–8.4s）：答案浮现 + **`依据：美食 · 设施`**（把旧版 98% 占的槽位换成「依据」，含义从「我很自信」变成「我有据可查」）→ 「我们一个一个来，停车接着为您查」，同时后半句**重新变紫**、`泊车查询` 升到 .95、**知识库里的 `泊车资讯` 也跟着亮起**，表示排队那件事被接回来、且下一条依据已就位。

**第二轮（用户反馈「还是有点抽象、不明显，右侧显得空空的」）——加「企业知识库」证据板**：

- **先量再改**：用脚本比了 10 格的填充率，**第 01 格其实是最满的一个**（面积 54%，其余 18–41%）。所以「空」不是卡片比别人小，而是舞台 797×458 太大、卡片只有 556 宽、且内容全是文字行没有视觉实体。「抽象」和「空」是同一个病。
- **改法**：卡片加宽到 `min(94%, 700px)`，内部拆成 `顾客说`（左）+ `企业知识库`（右）两个面板 + 底部答案条。知识库是 8 个 chip 的网格，用的是**中港城实际部署的内容分类**（美食/商铺/设施/泊车资讯/活动资讯/周边交通/平面图/商场服务，见公司介绍 PPT 第 27 页），不是编的。检索时整片扫过（`--i` 错开 45ms 的涟漪）→ 证据判断后只留命中的两条 → 答案的「依据」直接指向它们。**这既是产品真在做的事（向量检索 → 证据判断 → 生成），也终于给这一格补上了视觉重量**。填充率 54% → **80%**。
- **`animation-name` 用长写不用简写**：`.pc-kb-chip` 用长写设了 `animation-delay: calc(var(--i) * .045s)` 做涟漪，命中的三个 chip 只覆盖 `animation-name`。**若用 `animation` 简写覆盖，会把 delay 重置为 0，涟漪塌成所有 chip 同时闪**。
- **实现要点**：
  - **纯 CSS，没加 JS**。沿用既有的 `.pc-row.is-running` 开关（`capabilities.js:116` 的 IntersectionObserver，可见度 ≥28% 才跑，离开即停）。
  - **三个状态标签共用一个 grid 单元**（`.pc-steps{display:grid}` + `.pc-step{grid-area:1/1}`）：盒子自动取最宽的那个标签，中英文都不裁切、也不用写死宽度（实测中文 59px → 英文 151px 自适应）。
  - **所有区块常驻、只动 opacity/transform**，卡片高度全程不变 —— `.pc-stage` 是固定高 + `overflow:hidden`，卡片一旦变高就会被裁。
  - **每条 keyframe 的 100% 都回到 0% 的状态**，否则 8.4s 循环接缝会跳。已实测 `loopDrift: none`。
  - 旧的 `pcQueryScan` / `pcResultIn` / `.pc-query-scan` 已**连根删除**（css/html 引用数均为 0，不留孤儿）。
- **i18n**：新增 13 个 key（zh-HK + en）；旧的 `正在解析复合诉求` / `儿童友好 · 亲子餐椅` / `调取实时车位与优惠` 三条已成死 key，**按惯例一并删除**。
- **⚠️ 断点坑（下次改这卡务必记得）**：
  - `.pc-stage` 高度随断点变（桌面 470 / ≤1100 420 / ≤665 340），但 `.pc-tool` 同时也变窄 → **文案换行更多、卡片反而更高**。只缩舞台不缩卡片内部，768 档英文实测卡片 449 > 舞台 410，被裁 40px。故两档都补了整套字号/内距收紧规则。
  - **≤1100 的舞台只有约 391px 宽**（不是桌面的 797，因为 `.pc-row` 在该档变成 `.75fr / 1.25fr`）。两个面板并排会把知识库挤到约 120px，**中文 4 个 chip、英文全部 8 个都被 ellipsis 截断**。故 **≤1100 就要把 `.pc-intent-main` 堆叠**、知识库改 4 列横条（不是等到 ≤665）。
  - 堆叠后卡片变高（英文 530），**420px 的舞台根本装不下，硬砍要砍掉 150px = 等于把设计削回文字排排坐**。故给这一行**单独加高舞台**：`.pc-row:has(.pc-intent) .pc-stage`，≤1100 用 **580px**、≤665 用 **500px**（其余 9 行仍是 420/340）。各行相隔 94px，没有横向比较问题。`:has()` 站内已在用（site.css 的 mega menu）。
  - ≤1100 起隐藏 `.pc-kb-note`（「命中 2 条证据」）——亮起的 chip 本身已说明，窄屏下属冗余。
  - ≤665 原有一条 `.pc-intent-line em { display:none }` —— `em` 现在是 `现在处理/排队中` 标记，是本设计的核心，**已改成保留并缩小**，别再隐藏。

**验证（浏览器实测，三档 × 三语）**：卡片均装得下舞台 —— 1440 `683×429/797×458`（余 29，**填充 80%**）、768 `366×490` 中文·`366×507` 英文 / 舞台 566（余 75/58）、390 `312×426` 中文·`312×441` 英文 / 舞台 488（余 61/46）；**chip 截断数 = 0**（三语）；用 `getAnimations()` 逐帧采样时间轴，三拍全部命中：3.1s 知识库整片扫过（平均透明度 .86）→ 4.2s 只剩 `美食`/`设施` 亮着（降到 .39）+ note 出现 → 6.2s 答案出现 → 7.2s `泊车资讯` 跟着亮（3 条），**`loopCloses: true` 首尾闭合**；`is-running` 滚入自动置位；**其余 9 格舞台仍为 420/340、内容零溢出**（改了 `.pc-intent-line`、`.pc-stage` 等共享规则，已回归验证）；en 下本卡残留 CJK = 0；各档 `pageOverflowPx=0`；无 console error。

**未提交（等用户真机确认视觉后再 commit）。** 剩下 9 点的动画等用户逐个来。

### 2026-07-15 · Claude：导航 mega menu 的 Nano/Pro/Robo 预览图换成产品图

用户要求：产品矩阵 mega menu 里，悬停 `幻真 Nano / Pro / Robo` 时右侧预览图从虚拟人照片换成对应产品图。

- **`site.js`**：三张卡的 `background-image` 改为 `assets/product-nano/pro/robo.png`，并给 `.mega-preview-visual` 加 `is-product` 类。`幻真`/`幻真CMS` 两张未动（用户只点名了三款硬件）。
- **不能直接换图，必须配套改 CSS**：`.mega-preview-visual` 原本是 `background-size:cover` + `opacity:.54`（为压暗照片、衬托文字）。而产品图是**透明底的极高竖图**（470×1800 / 1009×1800 / 843×1800，colorType 6 带 alpha）。套 `cover` 塞进 **280×460** 的卡片会按宽度放大 → 只露出机器中间一小条；`.54` 又会让产品发灰。
- **新增 `.mega-preview-visual.is-product`**：`opacity:1` + `background-size:auto 72%` + `background-repeat:no-repeat` + `background-position:center 18px` + `drop-shadow`。透明区域正好露出卡片自带的紫色径向光晕，观感统一。
  - **72% 是算出来的，不是拍脑袋**：卡片高度随语言变（中文 **460**、英文 **511**，因为它跟着左侧菜单列高度拉伸，`min-height:236` 只是下限），文案 `.mega-preview-copy` 靠 `margin-top:auto` 贴底，顶边在中文 **373** / 英文 **406**。72% 时产品底边 = 18 + 331/368 = 349/386，**留出 24px(中) / 20px(英) 余量不压文字**。**若日后改文案长度或卡片尺寸，这个比例要重算**。
  - 注意卡片的压暗渐变画在 `.mega-preview-card` 上、在 visual **下面**，产品不透明后会盖住它 —— 所以产品绝不能压到文案区，否则白字直接贴在机器上读不了（这正是限高的原因，不是纯审美）。
  - 三张统一按高度缩放 → 中文 331 / 英文 368 等高，三款终端在菜单里对齐成一条线；宽度 86/185/155（中文）均在 280-36 内。

**验证（浏览器实测）**：三张图 `loads:true`、`bgSize:auto 72%`、`bgPos:50% 18px`、`opacity:1`；zh/en 两语下三卡 `clearanceToCopy` 分别为 24/20（>0 即不压文字）、`fitsWidth` 全 true；`幻真`/`幻真CMS` 两卡仍为 `cover`/`.54`/`is-product:false`（未受影响）；hover 规则 `[data-preview="nano"]` 仍在（未动 `:has()` 显隐逻辑）；无 console error。

**⚠️ 顺带发现的既有部署 bug（未修，需用户决定）**：mega menu 原先引用的 5 张预览图 —— `StartRoom_Post.0180.png` / `TakePhotos.0772.png` / `TakePhotos_panda.0080.png` / `TakePhotos_Boy.0770.png` / `20240923-181914.png` —— **全部在 `.gitignore` 里**（被 `StartRoom_Post.*.png`、`TakePhotos*.png`、`20240923-181914.png` 三条规则当作「源渲染图」忽略）。本地有文件所以看不出问题，但**新克隆 / 部署到服务器后这些预览图全部 404**。本轮换掉的 3 张已指向已提交的 `assets/product-*.png`（顺带修好）；**剩下的 `幻真`/`幻真CMS` 以及 解决方案/落地案例/关于 三个 mega menu 的预览图仍然指向被忽略的文件**。修法：按 `space_photo`/`logo_cloud` 先例转成 WebP 放 `assets/` 并提交。

### 2026-07-15 · Claude：页脚改版（logo + 四列导航对应 + 底部联系信息条 + 删条款链接）

分两轮。第一轮用户三点要求：① 左侧 `2077.AI` 文字换成 logo；② 右侧改成 **产品矩阵 / 解决方案 / 落地案例 / 关于** 四列、内容与导航栏对应，并把「关于」里的联系我们单独拆成一列；③ 删掉底部 **隐私政策 / 服务协议**。

**第二轮（用户给了参考图）**：把联系我们那一列的内容**下沉成底部整宽的「图标 + 标签 + 值」联系信息条**，并新增 **WhatsApp `(+853) 6861 8415`**。所以最终形态 = 顶部(brand + 四列) + **中部联系条(地址/电话/邮箱/WhatsApp)** + 底部版权条。参考图里 Company 列本身含 Contact、底部另有 Address/Phone/Email 条，故**「联系我们」放回了「关于」列**（也正好与 nav 的 关于 mega menu 完全一致）。页脚模板只存在于 `site.js`（`FOOTER` 注入字符串）+ `site.css`，改这两处即可全站生效。

- **联系条**：`.site-footer-contact`（4 列 grid，顶部 `border-top` 分隔）+ `.sf-contact`（icon 盒 40×40、radius 12、`rgba(255,255,255,.04)` 底 + `.08` 边，按 DESIGN_GUIDELINES 的玻璃规范；icon 色 `#c084fc`）。地址项是 `<div>` 不是 `<a>`（原来是 `href="#"` 的死链，点了会跳顶部）；其余三项是真链接：`tel:` / `mailto:` / `https://wa.me/85368618415`（`target="_blank" rel="noopener"`）。
- **i18n**：新增 `地址/电话/邮箱` 三个 key（文件末尾追加两个 `Object.assign`，zh-HK `地址/電話/郵箱`、en `Address/Phone/Email`）。`WhatsApp`、号码、邮箱无 CJK 不被 walk。

**第三轮（同日，用户三点）**：① WhatsApp 换成真品牌标志；② 电话号码前加 `(+86)`；③ CTA 也加 WhatsApp + `(+86)`。

- **WhatsApp 标志**：**lucide 不含任何品牌图标**（原先只能用 `message-circle` 顶替），故内联 simple-icons 的 WhatsApp path。`site.js` 里抽成常量 `WHATSAPP_SVG`（页脚用），`index.html` / `contact.html` 的 CTA 各内联一份。**注意它是 `fill="currentColor"` 的填充路径**，与周围 lucide 的描边图标不同；`fill` 会继承 `.sf-contact-icon` 的 `#c084fc`（CTA 里继承 `text-purple-600`）。实测 **lucide `createIcons()` 只处理 `[data-lucide]`，不会吃掉内联 SVG**（跑完后 brand path 仍在）。
- **`(+86)` 全站统一**：号码在 **5 处**展示，全部加前缀 → 页脚联系条、FAB（`site.js`）、`index.html` #contact CTA、`contact.html` CTA、`about-background.html` 的 `.contact-row`。两个 `tel:` 链接也同步改成 **`tel:+8618676387250`**（国际格式，海外拨号才通）。用户只点名了页脚和 CTA，另两处是**为一致性一并改的**（同一个号码不该有两种写法）。
- **CTA 新增 WhatsApp 行**：插在「商务直线」之后，label `WhatsApp`（无 CJK，不需要翻译）、值 `(+853) 6861 8415`。**沿用该块的既有形态是纯文本、不是链接**（块内 4 行原本都不可点），只有页脚那个 WhatsApp 可点击。若要 CTA 里也可点，改成 `<a href="https://wa.me/85368618415">` 即可。
- 号码展示格式 `(+853) 6861 8415` / `(+86) 186 7638 7250` 用半角括号（对齐英文界面与现有 `186 7638 7250` 的 4-4 分组写法），用户原话是全角「（+853）68618415」。

- **logo**：用 `assets/logo.svg`（`.cls-2{fill:#fff}` **白色版**，正好用于深色页脚 `#0b1220`；`logo-dark.svg` 是 `#0f172a` 给亮底的，别拿错）。viewBox `225.52×32.07`，比例 7.03。新增 `.site-footer-logo`（桌面 168px / ≤640 148px，`img` 用 `width:100%;height:auto` 保比例），外面包 `<a href="index.html">`。原 `.font-sora ... 2077<span>.</span><span class="gradient-text">AI</span>` 整块删除。
- **四列**：逐条对应 nav mega menu——产品矩阵(幻真/幻真CMS/Nano/Pro/Robo，**平铺不分组**) / 解决方案(商综·政务·文旅·展厅·酒店机场·银行金融 6 项) / 落地案例(信和·中港城、文旅与公共服务) / 关于(团队、新闻动态、联系我们)。**四个 h6 表头也做成链接**指向各自总览页，补 `.site-footer h6 a{color:inherit}` + hover `#c084fc`（表头本就是 `#fff`，原 `a:hover{color:#fff}` 等于没有 hover 反馈）。
  - 曾按 nav mega menu 的样子给产品矩阵列加过「软件 / 硬件」小标题（`.sf-sublabel`），**用户看过后决定不要，已回退**。下次别再自作主张加回来。
- **链接列 i18n 零改动**：四列文案全部来自导航栏，`zh-HK`/`en` 词典**本来就有**（脚本逐条核对 22 个 key，无 MISSING）。反过来，删掉的隐私政策/服务协议对应的 i18n key（`i18n.js` 224/450 行两语各一条）**按项目惯例一并删除**。`粤ICP备20065272号-1` 保留（en 映射为自身，是法定编号，故 **en 下残留 CJK=1 属预期**）。
- **断点（坑之一）**：原来是 `md:flex-row`（768）+ 3 列 gap 64。**旧布局在 768–1023 其实早就被挤爆了**——grid 只分到约 320px，3 列每列仅约 64px，只是没人注意。改法：
  - `md:flex-row` → **`xl:flex-row`（1280）**：≥1280 才是「brand 左 + 四列右」，1024–1279 改为 brand 堆叠、四列吃满整宽。
  - `.site-footer-grid` = `repeat(4, minmax(0,1fr))` gap 32；brand `max-width` 320→**280**。
  - ≤1023 → **2 列**（2×2，避免 3 列时第 4 列孤零零换行）；≤640 → 2 列窄 gap，联系条转单列。
- **`flex:1; align-self:stretch`（坑之二，务必别删）**：`.site-footer-grid` 是 flex item，默认 `flex:0 1 auto` → **按 max-content 收缩、不伸展**。四列的 max-content 只有 569px，而可用 952px → 列全挤在右侧、brand 与列之间空出 **431px 大洞**（违反 DESIGN_GUIDELINES「右侧不能出现明显大片空白」），且与下方整宽联系条右边缘对不齐。**五列版恰好因为 max-content > 可用宽被压缩填满，掩盖了这个问题**。加 `flex:1` 让它铺满；`align-self:stretch` 用来盖掉容器的 `items-start`——否则堆叠(flex-col)时 cross 轴是水平方向，grid 会缩成 569px 而非满宽（1024 档正是此情形）。

**验证（浏览器实测，每档 resize 后重新 navigate 复位）**：桌面 1440 四列 `214×4`、grid 铺满 952、**右边缘 1353 与联系条完全对齐**、brand↔grid 间距正好 48（=gap-12）；1280 `190×4`；1024 `208×4` 且**上下两块列宽一致对齐**（brand 已堆叠、grid 满宽 929）；768 `321×2`；390 顶部 `161×2` + 联系条单列 346。**各档 `pageOverflowPx=0`、`li`/`.sf-contact` 级溢出=0、中英文零换行**。三语：标签 `地址/电话/邮箱` → `地址/電話/郵箱` → `Address/Phone/Email`、表头与地址值均正确切换，**en 下残留 CJK=1（仅 ICP 备案号，预期）**；4 个联系项 icon 均渲染成 svg、href 正确（`tel:` / `mailto:` / `wa.me/85368618415`）；28 个页脚链接目标全部存在（脚本核对，无 404）；logo 加载成功 `168×23.9`；子页 `contact.html` 页脚同样正确；旧文字 logo 与隐私政策/服务协议节点均为 0；`node --check site.js / i18n.js` 通过；无 console error。

**⚠️ 环境坑（记一笔，避免下一棒误判）**：本环境 Browser pane 标签页恒为 `visibilityState=hidden`，且**连续 resize 后模拟视口会错位**——曾出现 `innerWidth=485` 但 `clientWidth=390`，`position:fixed` 的 `.site-nav-shell` 贴着真实窗口 485 → 报出 95px **假**溢出；也出现过 resize 后布局仍按旧宽度计算、量出不自洽的列宽。**每次 resize 后重新 navigate 即可复位**。另注意 `innerWidth - clientWidth = 15px` 是滚动条，属正常，别误判为错位（媒体查询按含滚动条的宽度匹配，故 window 1280 时 `xl:` 会命中而 `clientWidth` 只有 1265）。

**未提交（等用户真机确认视觉后再 commit）。** 待确认几处我拍板的值：① logo 尺寸 168px（原文字 logo 约 97px、nav logo 190px）→ 改 `.site-footer-logo` 的 `width`；② 号码展示用半角括号 + 4-4 分组；③ WhatsApp 品牌标志与周围 lucide 描边图标同为 18px（填充 vs 描边观感可能略重，需真机看；要调就给 `.sf-icon-brand` 单独设尺寸）；④ CTA 里的 WhatsApp 是纯文本不可点。

### 2026-07-15 · Claude：Logo Cloud 图片瘦身（43 张 PNG → WebP，3.88MB → 0.53MB）

按 `space_photo/` → `assets/*.webp` 先例（见 2026-07-14 条）处理 logo：**原 PNG 留作源资产、另出 web 优化副本、站点指向副本**。

- **目录布局**：源图 **`logo_cloud/*.png` 原地不动**（对应 `space_photo/`，仍是 43 张中文名 PNG）；web 副本 **`assets/logos/*.webp`（ASCII 名）**（对应 `assets/space-*.webp`）。**两个集合必须分开放**——`logo-cloud.js` 是读目录列表的，PNG 和 WebP 同处一目录会被列出 86 项、每个 logo 重复一次。
- **与 space_photo 的唯一偏差**：`space_photo/` 被 `.gitignore` 了，**`logo_cloud/` 不 ignore、继续跟踪**。理由：空间照 12.3MB 且从未入库；logo 只有 4MB **且 34 张早已在 git 里**，ignore 就得 `git rm --cached` 把既有资产从库里删掉，不值当。
- **⚠️ 有两个消费者，改路径必须两处一起改**：① `logo-cloud.js`（首页 #logoCloud 跑马灯）；② **`about-background.html` 里的内联脚本（合作伙伴墙 #partnerWall）**——同样是「目录列表 → manifest 兜底」的写法，很容易漏。两处的 3 个路径（img src / 目录 / manifest）均已改到 `assets/logos/`。
- **转换参数**：PIL，**先按 3× DPR 降采样**（`height:42px`/`max-width:180px` → 上限 **540×126**，LANCZOS，只缩不放；移动端 34px×3=102 也覆盖），再 **q82**（同空间照）。**逐张同时编码 lossy q82 与 lossless、取较小者**（logo 是平涂色块，7 张 lossless 反而更小且无损）。体积主要是降采样省下来的：清华大学 3092×1076→362×126（510K→24K）、颐和园 821K→22K。
- **达成 86.4%（3.88MB→0.53MB），未及 90%**：90% 是**照片**的数（空间照 12.3MB→1.1MB）。logo 是已优化过的平涂图、其中 4 张还是调色板 PNG，本就压不动；剩余体积集中在一堆 10–25K 的小图上。`信和集团`（调色板 PNG 11K）转出来反而 12.1K——试过 q75/alpha_quality 也只省 5–10%，不值得为 3.6pp 牺牲 42px 下的字形清晰度，故维持 q82。
- **透明度**：43 张源图**全部**是真 alpha（`min=0`），无不透明白底图 → HANDOFF 记过的「白底被 filter 压成实心块」那类 bug 不适用。转换脚本对每张**写盘后回读断言** `mode==RGBA` 且 alpha 仍能取到 0。
- **`manifest.json` 34→43 的根因不是手抖**：**仓库里本来就有 `gen-logos.mjs`**（一跑就从目录重生成 manifest），只是加完最近 9 张 logo（nreal/rokid/声网/奥比中光/来画/标贝科技/云天畅享/光大宏远/htcvive）后**没人跑**。已把它的 `DIR` 指到 `assets/logos`，跑出 43 条。**以后加 logo：放源图 → 转 webp → `node gen-logos.mjs`**。旧的 `logo_cloud/manifest.json` 已删。
- **`index.html` 的 `logo-cloud.js?v=` 提到 `20260715-2`**（老缓存的 JS 仍指向 `logo_cloud/`，静态托管下会 manifest 404 → 整段隐藏）。CSS 未动，i18n 未动。
- **alt 文案变化**：alt 取自文件名，故由中文变为 ASCII slug（`华为Logo`→`huawei`、`颐和园`→`summer-palace`）。slug 规则：**能确认的用真品牌名，拿不准的用文件名拼音**（`biaobei`/`zhouming`/`hangtian-xinxi`…）。**顺带发现**：不少 logo 图上印的英文名与拼音对不上（洲明=Unilumin、航天信息=Aisino、标贝=DataBaker、柯丽尔=CLEAR、衛寶科技=Kelpro、云天畅享=Cloudsky、玛丽医院=Queen Mary Hospital、陕文投=SCG）；但也有一批拼音正好撞对（orbbec/sino-group/nanshan-museum）。**没改**——纯属 identifier，且 `郑州红十字` 文件名与图上「河南省红十字会」互相矛盾，改名等于替用户认定品牌。若要 SEO/无障碍更准，照上面对照表重命名 + 重跑 `gen-logos.mjs` 即可。

**验证（真机 Chrome + Browser pane，1440/390）**：`node --check logo-cloud.js`、`gen-logos.mjs` 均通过；manifest 43 条。**首页**：43 张唯一 src、全部 `assets/logos/*.webp` 且 200、`broken=0`、三轨 `is-ready`、logo 高 40（=42×`scale(.96)`）/ 移动端 33（=34×.96）、1440 与 390 均 `scrollWidth<=innerWidth` 无横向溢出、无 console error。**`about-background.html` 合作伙伴墙**：43 格全部加载（`naturalWidth>0`）。

**顺带把上一条的「未能实测」补上了**：上一条留的 ⚠️ 是「本环境 Browser pane 恒为 `visibilityState=hidden`，IO 回调不触发、截图超时，故 build 之后的链路没验到，请真机确认再 commit」。本次**已在真机 Chrome 实测**：截图确认三轨 logo 正常淡入、深色底 `invert` 后为干净字形（非实心块）；`about-background` 浅色底 `grayscale` 下同样正常。**那条 ⚠️ 可以视为已消除。**（Browser pane 依旧 hidden：`rAF` 实测 0 帧、IO 不触发、截图 30s 超时。**在 pane 里验 #logoCloud 的办法**：`fetch` 到 `logo-cloud.js` 源码，把 `window.IntersectionObserver` 临时置 `undefined` 再 `eval`——脚本会走自己的 else 分支直接 `build()`，跑的仍是真代码，只绕开可见性闸门；布局/`scrollWidth` 在隐藏页里是准的，只有 rAF/IO/绘制不跑。)

**未做 / 坑**：① 本次改动**全在主检出 `E:\Claude_Projects\2077landingpage_demo` 的工作区（`main` 分支）且未 commit**，不在 worktree——因为**最近 9 张源 PNG 是 untracked、只存在于主检出**，worktree 里只有 34 张，根本转不出 43 张。② 主检出工作区**混有用户自己的在途改动**（`index.html`、`HANDOFF.md`、`.claude/launch.json`、被换掉的 `柯丽尔.png`），**commit 前请按路径挑拣**：本次只碰了 `logo-cloud.js`、`about-background.html`、`gen-logos.mjs`、`index.html`(仅 `?v=`)、`assets/logos/`(新增)、`logo_cloud/manifest.json`(删除)。③ 那 9 张源 PNG 仍是 untracked，要不要入库请自行决定。

### 2026-07-15 · Claude：修复 Logo Cloud（#logoCloud）跑马灯「抽搐」

用户反馈三轨 Logo Cloud 会突然抽搐一下，**刚刷新完页面、滚到这一段时最明显**。

- **根因**：`.lc-logo` 是 `height:42px; width:auto` 且 `<img>` 没有 width/height 属性 → **图片解码前 `rectW=0`，格子塌成 `.lc-item` 的 `min-width:116px`；解码后撑到真实宽度（最宽 180px）**。而 `@keyframes lc-cloud-left` 的位移是 `translate3d(-50%)`——**百分比按轨道自身宽度实时解析**。于是每解码一张图，轨道总宽就变一次，`-50%` 的目标值被重算，正在跑的 transform 当场跳一下。实测轨道宽从占位的 `5476.4` → 真实 `6231.9`（1280 视口，row1），这 755px 过去是在动画运行中一点点跳出来的。
- **为什么「刷新后滚到这里」最明显**：`loading="lazy"` 决定了图片正好在此刻批量进场。更糟的是跑马灯横向移动，**克隆组的图片会被动画推进视口时才触发懒加载**，所以之后每隔一阵还会再抽——不只首次。
- **同源隐患（一并修掉）**：① `group.cloneNode(true)` **不复制 `error` 监听器**——某张图 404 时原组格子被 `item.remove()` 删掉、克隆组的还在 → 两组宽度不等 → `-50%` 不再等于一组宽 → **每循环一次都错位跳一下**（manifest 需手工同步，静态托管下真会发生）；② `is-ready` 原本靠 `requestAnimationFrame` 添加，**后台标签页不跑 rAF → opacity 永远停在 0**，整段不可见。
- **改法（`logo-cloud.js`）**：把「宽度还会变」和「已经可见」两个阶段彻底分开——先只渲染**一组**、`await` 全部图片落定（load 或 error，失败的此时已被移除）、**再克隆 + 加 `is-ready`**。克隆因此必然与原组等宽，且 reveal 之后宽度不再变化。`is-ready` 改为 promise 驱动，不再依赖 rAF。
- **关于 `loading="lazy"`**：**必须去掉**——懒加载与「await 全部落定」死锁：克隆组的图片停在 `overflow:hidden` 裁切区外，永远不满足懒加载的视口条件 → await 不兑现 → 永不 reveal。但直接改 eager 会让 **43 个 logo / 4MB 在每次打开首页时就下载**，而这段在页面 86% 处、多数访客滚不到。故改用 **IntersectionObserver 把整段 build 推迟到接近视口（`rootMargin: '600px 0px'`）**，届时所有图无条件加载 → await 必然兑现。延迟下载的收益保留，不依赖逐图视口判定。
- `index.html` 的 `logo-cloud.js?v=` 提到 `20260715-1`。CSS 未动，i18n 未动（无新增中文文案）。

**验证（浏览器实测，1280/1440/390）**：`node --check logo-cloud.js` 通过；43 个 logo 全部 200、无 404；三行 **`groupDelta = 0`、`halfTrackVsGroup = 0`**（`-50%` 精确落在一组宽度上，接缝无误差）；`pending=0 / broken=0`；轨道宽 5.7s 内恒定 `6231.9` 不再漂移；`is-ready` 在后台标签页也能添加（旧版此处恒为 false）；首屏静止时 `imgs=0`（确认延迟下载生效）；1440 与 390 `pageOverflowPx=0`；无 console error。

**⚠️ 未能实测的一步**：本环境的 Browser pane 始终 `visibilityState=hidden`，**IO 回调在隐藏标签页不触发**（渲染生命周期被节流），截图工具也超时。因此「滚到附近 → 触发 build → 淡入」这条链路**只验到 build 之前**（IO 之后的 render/settle/clone/reveal 几何已在无 IO 版本下完整实测通过）。**请在真机确认视觉后再 commit。**

### 2026-07-14 · Claude：产品矩阵（#products）整段换成深色 Z-Pattern 交错版（4 终端）

用户给了原型 `D:/Downloads/html-preview (1).html`，要求**删掉原来的产品矩阵，把这个 demo 融合进来，并把每个产品的介绍再充实一下（适当发挥）**。

- **删除旧 #products**：原 `#products` 是浅色 3 卡片网格（Nano/Pro/Robo）+ GSAP pinned scroll-story（`.product-story-card` / `.product-story-copy`）。整段 DOM 已替换。**旧的 scroll-story JS（约 index.html 4578 行 `gsap.utils.toArray('#products .product-story-card')`）有 `if(productCards.length)` 守卫，新段没有这些类→自动空跑，无报错、无 pin**；旧的内联 CSS `#products.scroll-story` / `.product-story-card`（约 88–124 行）现在是孤儿（需要那些类才生效，新段没有），保留未删，可日后清理。
- **新文件 `product-matrix.css`**：demo 样式全部**类名加 `pm-` 前缀 + scope 到 `#products`**（demo 用了裸 `.eyebrow`/`.main-title`/`.hw-row`/`.c-name`/`.visual-area` 等会撞 page.css/Tailwind）。`:root` token 收进 `#products{--pm-*}`。**keyframes 改名 `pulse/scan/lidarScan → pmPulse/pmScan/pmLidar`**（`pulse`/`scan` 太通用，防撞）。**全段移除 backdrop-filter**（demo 在 `.hw-row`/`.m-robo-screen`/`.m-browser` 上有 blur，本段坐在暗色 Grainient 上会每帧卡顿——同 backend/spaces 的坑）。
- **`index.html`**：`#products` 改成 `has-grainient` + `data-grainient="dark"` + `data-clickspark-theme="dark"`（暗色，接在 #spaces 后，nav 经过自动透明白 logo）。结构 = 引言 + 4 行 Z 字交错卡（奇数行文字左/图右，偶数行反转）+ 收束文案。每行含：英文 c-type + 产品名 + 充实后的描述 + 4 个 value 标签 + 参数基座(2 个 spec + 「了解详情」按钮) + 右侧**纯 CSS 硬件模型**（Pro 大屏+全息脉冲、Nano 一体机+扫描、Robo 透明屏+底座雷达扫描、线上=浏览器窗+手机叠放）。`<head>` 引入 `product-matrix.css?v=20260714-1`。
- **4 个产品 & 详情页链接**：幻真 Pro→`product-pro.html`、幻真 Nano→`product-nano.html`、幻真 Robo→`product-robo.html`、**线上数字客服（新增第 4 项，demo 带的）→`product-huanzhen.html`**（幻真软件即线上大脑，暂指到这；无独立「线上客服」子页，若要另建再说）。
- **文案「适当发挥」**：每个产品的描述都在 demo 基础上扩写得更有业务价值感、更具体（如 Pro 加「十米开外识别来客/数字人与大屏信息同屏」、Nano 加「单点跑通→标准化复制」、Robo 加「让虚拟人走进展厅」、线上加「到店前种草+离店后服务全旅程」）；value 标签从 3 个补到 **4 个/产品**。规格数值沿用 demo。
- **`i18n.js`**：末尾追加 zh-HK + en（产品名 `幻真 Pro/Nano/Robo`、`了解详情` 字典里已有，未重复）。**坑记录**：有几个 spec-val/tag 在简繁下字形完全相同（`75寸 4K 超清大屏`/`55寸 透明 OLED + SLAM`/`智能避障安全`/`Web / H5 / 小程序 / APP`），zh-HK 可省（tr 回退原文即正确），但**en 必须全给**——第一遍漏了前 3 个，导致英文模式残留中文，已补齐。验收时用 TreeWalker 扫 `#products` 在 en 下的残留 CJK=0 才算过。

**验证（浏览器实测）**：4 行 Z 字交错（flexDirection 依次 row/row-reverse/row/row-reverse）；链接 4 个正确；旧 `.product-story-card`=0；暗色 grainient；1440 桌面 `overflowPx=-15`、390 移动 `0`（无横向溢出）；无 console error；zh-CN/zh-HK/en 三语标题·描述·标签·规格·按钮·收束全部正确切换、**en 下无残留中文**；Pro 全息脉冲 / 线上浏览器+手机等纯 CSS 硬件模型均渲染正常；移动端单列堆叠、参数与按钮竖排。~~未提交~~。

**追加（用户反馈，同日）三处改动**：① **改亮色主题**——`product-matrix.css` 重写为浅色（section bg `#f6f5fb`、`data-grainient="dark"→light`、`data-clickspark-theme="dark"→light`、卡片改浅色玻璃 `rgba(255,255,255,.72)`+浅边框浅阴影、文字转深色、标签用深紫 `#7a00c8` on 浅底、按钮浅底深字 hover 紫填充）；仍无 backdrop-filter。② **删掉结尾整段** `.pm-closing`（连 CSS + i18n 两条 key 一起删）。③ **纯 CSS 硬件模型全部换成真实图**——Pro/Nano/Robo 用 `assets/product-pro/nano/robo.png`（`.pm-shot`：contain + 紫色径向光晕 + drop-shadow，hover 上浮）；**线上数字客服用虚拟人半身虚化**（`.pm-online-figure`：`assets/avatar-1.png`，`height:170%` 顶对齐让下半身溢出、`mask` 上下淡出只留上半身、`filter:blur(3px)`+降透明度+紫光晕，hover 略清晰）。原来的硬件模型 CSS/keyframes(`pmPulse/pmScan/pmLidar`)已随重写删除。验证：亮色生效（section bg 246,245,251、title 深色）、4 张图全部加载、结尾已无、`overflowPx` 桌面 -15/移动 0、无 console error、三语切换 en 下无残留中文。

**再追加（用户反馈「图片太大、内容区很空」）——图片尺寸修复**：根因是图片**在文档流里 + 用百分比高度**造成**循环撑高**（Pro/Nano/Robo 用 `.pm-shot img{max-height:82%}`、线上用 `img{height:170%}` 在流内），把行撑到 776/1557/910/1130 各不相同，文字列被拉高留大片空白。改法：① `.pm-shot img` 改**固定像素上限** `max-height:340px; max-width:72%`（切断循环），行高回归由文字决定→四行统一到 ~565–594；② `.pm-online-figure` 改 `position:absolute; inset:0`、内部 `img` 也 `position:absolute`（不占流高度，避免撑高），保留 `height:132%` 顶对齐 + 上下 mask 淡出的半身虚化。**坑**：`.pm-online-figure` 一开始用 `height:100%`，桌面靠 `align-items:stretch` 有定高能撑起，但**移动端 column 布局下父级无定高→figure 塌成 0px、虚拟人不可见**；改成 `absolute inset:0` 后 figure 拿到 `.pm-visual` 的定高（桌面 stretch=内容高、移动=min-height），桌面移动都正常。`.pm-visual` min-height 540→480。验证：桌面四行 594/565/565/565（原 776/1557/910/1130）、移动 figureH 339/img 447 可见、桌面 -15/移动 0 无溢出、无 console error。**未提交（等用户真机确认再 commit）。**

### 2026-07-14 · Claude：首页新增「适合什么空间」段（#spaces，接在 #backend 后）

用户给了原型 `D:/Downloads/html-preview.html`（「适用空间展示」），要求把这段放到首页**幻真 CMS 后台（`#backend`）之后**。已按项目惯例集成（照抄 `backend.css` 的隔离套路）：

- **新文件 `spaces.css`**：原型的样式全部**类名加 `as-` 前缀并 scope 到 `#spaces`**，避免撞 `page.css` 全局类（原型用了裸 `.eyebrow`/`.section-header`/`.criterion-card`/`.space-card`/`.sp-*` 等会撞车）。原型的 `:root` 设计 token 也 scope 成 `#spaces { --as-* }`，不污染全局品牌色。**关键：全段没有 backdrop-filter**——这段坐在动态暗色 Grainient canvas 上，照搬原型的 `backdrop-filter: blur` 会每帧重采样卡顿（同 `#pain`/`#backend` 踩过的坑），已改成纯半透明面板。
- **`index.html`**：在 `#backend` 的 `</section>` 之后、`#products` 之前插入 `<section id="spaces" class="has-grainient" data-clickspark-theme="dark">` + `<div class="grainient-bg" data-grainient="dark">`（和 `#backend` 一样暗色 grainient，视觉连贯；nav 经过时自动透明白 logo）。结构 = 引言(eyebrow「Applicable Spaces」+ 标题 + 副文) + 第一层「四大判断标准」卡片(4 列) + 第二层「五大适用空间」bento(上 3 下 2，`repeat(6,1fr)` + `span 2/2/2/3/3`，每张=灰度建筑摄影背景 + hover 紫光点亮 + 标签浮现 + 标题上移) + 收束文案。`<head>` 引入 `spaces.css?v=20260714-1`。**纯 CSS，无 JS**。
- **`i18n.js`**：末尾追加 zh-HK + en 两个 `Object.assign` 块，覆盖本段全部中文文本节点（标题/副文/4 张标准卡的标题·描述·例子/5 个空间的标题·示例·各 4 个标签/收束两句）。eyebrow「Applicable Spaces」本身是英文无 CJK，不被 walk，三语都保持英文。

**素材（已换成真实本地图，2026-07-14 追加）**：~~Unsplash 外链占位~~ 已全部替换为用户提供的 5 张真实空间摄影图。用户原图放在 `assets/` 且用中文名（商业与消费空间.png 等，每张 2.1–2.9MB PNG）。按 `product_photo/` 先例处理：① 中文原图 5 张**移到 `space_photo/`**（源文件夹，中文名不被 HTML 引用，可作源资产提交）；② 用 PIL 压成 **ASCII 命名的 WebP** 放 `assets/`（q82，共 12.3MB→1.1MB，保留原始 16:9 / 2.7:1 尺寸）：`space-retail.webp`(商业消费) / `space-public.webp`(公共服务) / `space-culture.webp`(文旅展陈) / `space-enterprise.webp`(企业园区) / `space-transport.webp`(交通场馆)。③ `index.html` 五处 `.as-sp-bg` 的 `background-image` 从 Unsplash 改为这 5 个本地 WebP。实测 5 张均加载成功、灰度压暗 + hover 点亮观感正常、移动端单列显示正确。**为什么不直接引用中文名**：HANDOFF 早有记录「中文文件名引用会出问题」，且照片转 WebP 体积省 90%。

**验证（浏览器实测）**：段落插在 `#backend` 与 `#products` 之间（section 顺序确认）；1440 桌面 crit 4 列 / bento 6 列、1000 平板 2 列（卡3/卡5 满行）、390 移动全单列且标签常驻可见——三档均无横向溢出；hover 点亮 + 标签浮现正常；zh-CN/zh-HK/en 三语标题·标准·空间·标签·收束全部正确切换、无残留简体；5 张背景图均加载成功；无 console error。**未提交（等用户真机确认 + 换真实素材后再 commit）。**

**追加（用户反馈，同日）**：① 把开头副标题 `.as-sub` 的文案换成原结尾那句「AI 虚拟员工适合的不仅是某一个特定的行业…被引导完成的空间。」（保留 `.as-sub` 朴素 18px 灰样式，不用结尾的大号紫色高亮）；② **删除底部结尾段** `.as-closing`（内容已上移，避免重复）——`spaces.css` 里 `.as-closing*` 规则一并删除。i18n：原结尾是两段 text node（两个 key），上移后合成**单个 text node**，故把那两个 key 合并成一条完整句 key（zh-HK/en 都改），并删掉不再使用的旧副标题 key（「2077.AI 不是只适用于商业综合体…」两语）。实测三语 `.as-sub` 均正确翻译、`.as-closing` 已不存在、无横向溢出、`node --check i18n.js` 通过。**五大场景图片比例**：卡片高固定 320px、`cover` 裁切，上排 3 张(商业/公共/文旅)展示比 ≈16:9(1.78:1)、下排 2 张(企业/交通)≈2.7:1 宽幅；建议源图上排 ≥1600×900、下排 ≥1920×720，横图、主体居中（会灰度压暗，重纹理不重色）。

### 2026-07-14 · Claude：修复 Why Us 第2点「一家交付」串联三点的连线失控

用户反馈首页 `#moat` Why Us 第 2 张卡片（`.why-card-flow`「一家交付，责任不分段」）左侧串联 Plan→Deploy→Operate 三个点的竖线「完全失控」——线不贴着圆点、上下都溢出。

- **根因**：连线原来画在 `.why-delivery::before/::after` 上，用**容器百分比定位**（`top:20%` / `bottom:18%`，动画 `whyDeliveryLine` 让 `::after` 高度 `0→62%`）。但三个步骤点是 `justify-content:center` **flex 居中**在一个高度可变的卡片里。两套定位系统不一致 → 卡片越高，线越是上溢下溢、脱离圆点。英文/繁体标签换行时行高不均（实测 19.5px vs 39px 两行），container-% 更对不上。
- **改法**（`index.html` 内联 CSS，`#moat` 段）：把连线从「整段容器」挪到「每个 step」上，画成**逐段 dot→next-dot 的线**，几何自适应：
  - 删除 `.why-delivery::before` / `.why-delivery::after` 两条旧规则 + `@keyframes whyDeliveryLine`。
  - 新增 `.why-step:not(:last-child)::before`（灰色轨道）/ `::after`（紫色进度填充），`top:9px`（圆点中心，圆点 18px、顶对齐）、`height: calc(100% + 19px)`（本行高 + flex gap = 正好够到下一个圆点中心）。
  - **关键**：把 `.why-step` 的 `align-items` 从 `center` 改成 `start`，让圆点在每行都固定顶对齐——这样「本圆点→下一圆点」的距离恒等于 `本行高 + gap`，**与下一行是否换行成 2 行无关**，`calc(100% + 19px)` 在中英文/单双行下都精确命中（实测 segEnd 与下一圆点中心误差 = 0）。
  - 紫色填充用 `whyStepConnect`（`scaleY 0→1`，`transform-origin:top`）**逐段顺序生长**：`animation-delay: calc(1.3s + var(--step)*.48s)`，紧跟每段源圆点 `whyStepCheck` 打勾之后，表达「责任沿 Plan→Deploy→Operate 一段段接续」。纯 transform，无 layout 重排。
  - reduced-motion（用户环境常开）：补 `.why-card-flow.is-playing .why-step:not(:last-child)::after { transform: scaleY(1); }`，静态显示已连好的整条线（否则填充动画被全局 `animation:none` 压掉会看不到紫线）。
- **注意**：`#moat` 的卡片只有一份 DOM（bento 靠断点 reflow，不是 `#pain` 那种桌面/移动两份拷贝），改一处即可。圆点的脉冲环 `.why-step-dot::after`（`whyStepFlow`）未动。

**验证（浏览器实测）**：`.why-delivery` 旧伪元素 `content:none`（旧溢出线彻底消失）；两段连线 segEnd 与下一圆点中心误差均为 `0`（386px 英文换行 + 1440px 中文单行两种都测）；最后一个点下方无残留线段；填充动画播完 `scaleY(1)` 连成整条；`whyDeliveryLine` 引用数 = 0；无 console error；无横向溢出。**未提交（等用户真机确认视觉后再 commit）。**

### 2026-06-26 · Codex：删除旧闭环/旧能力矩阵并收敛滚动性能

用户追加两个删除任务，并反馈页面滚动仍有卡顿。本轮处理：

1. **删除旧「从感知到表现，一套完整的智能闭环」整段**：移除了首页 `#logic` section。
2. **删除旧「全栈 AI 虚拟人能力矩阵」整段**：移除了旧 `Core Capabilities` section（含 `#capList/#capStage`）。注意：保留了前面新做的 `#capabilities`「Product Capabilities」十大能力模块，它不是用户这次点名要删的旧标题。
3. **清理无用运行逻辑**：删除 `#logic` 的 GSAP 视差绑定 `para('#logic > .max-w-7xl', ...)`，删除旧能力矩阵的 hover/click/auto-advance 初始化脚本，避免空查询和无用定时器。
4. **进一步优化滚动性能**：给 `#backend` 后台段增加 `bc-inview` 视口开关，`backend.css` 中默认暂停 `.bc-ui-bar`、`.bc-modal`、`.bc-wheel-ring` 的循环动画；只有后台段接近视口时才恢复运行，离开后暂停，减少滚动期间的持续合成压力。

验证：`node --check i18n.js`、`node --check site.js`、首页内联脚本语法检查、`git diff --check` 均通过；浏览器实测 `#logic/#capList/#capStage` 均不存在，旧标题文本不存在，`#capabilities/#backend` 保留；页面横向溢出为 `0`；`#backend` 初始动画为 `paused`，滚入视区后为 `running`；无新增 console error（仅 Tailwind CDN 原有 warning）。

### 2026-06-26 · Claude：Product Capabilities 后新增「幻真 CMS 运营平台」暗色后台段(#backend)

用户给了参考原型 `D:/Downloads/backend_CMS.html`，要求在首页 `#capabilities`（Product Capabilities 十大能力）**之后**、`#logic`（产品逻辑）之前，新增一段介绍**后台/幻真 CMS 运营能力**的内容，**背景用暗色**。

- **新文件 `backend.css`**：照搬原型样式，但**所有类名加 `bc-` 前缀且 scope 在 `#backend` 下**。原型用了 `.eyebrow`/`.btn`/`.btn-primary`/`.dashboard-ui` 等通用类——会撞 `page.css`（`.eyebrow/.btn`）和 Why Us 仪表盘（`.dashboard-ui`，它的 JS 还会 `querySelectorAll('.dashboard-ui').forEach(initDashboard)`，不隔离会被错误初始化）。原型的 `:root` 设计 token 也**没放进全局 `:root`**，而是 scope 到 `#backend` 内（`--bc-*`），避免覆盖站点品牌色。keyframes 重命名 `uiGrow→bcGrow`/`slideReport→bcSlide`/`spin→bcSpin`。
- **`index.html`**：在 3527 行 `#capabilities` 的 `</section>` 后插入 `<section id="backend" class="bc-section has-grainient" data-grainient="dark">`。结构=开场(eyebrow+标题+副文) + 8 张能力卡(4×2) + 看板/报告演示(纯 CSS 动画：KPI/柱状图 `bcGrow`、AI报告弹窗 `bcSlide` 8s 循环滑入) + 真实数据样例(6 张大数字卡，「泊车未入驻」卡紫色高亮) + 正向飞轮(`bcSpin` 旋转光环) + CTA(两个按钮均 `→ contact.html`)。**纯 CSS 驱动，没加 JS**。`<head>` 引入 `backend.css?v=20260626-2`。背景用站点既有的 `data-grainient="dark"` 暗色 Grainient + `#08090c` 实底。
- **`i18n.js`**：末尾追加 zh-HK + en 两个 `Object.assign` 块，覆盖本段全部中文文本节点（注意 i18n 的 `tr()` 用 `zh.trim()` 做 key、`zh.replace(key,t)` 回填，所以带 `✦`/前后空格的节点 key 要写 trim 后的形态；纯数字/英文节点如 `1,147`/`16:00`/`Auto-Generated`/`👍 👎` 不含 CJK 不会被 walk，无需翻译。`次` 已有全局映射→en 为一个空格，未重复定义）。
- 响应式沿用原型断点：>1440 卡片 4 列、看板左右排；≤1440 卡片 2 列、看板上下堆叠；≤768 全单列、报告弹窗固定在底部不滑动。补了 `prefers-reduced-motion` 降级（停 `bcGrow/bcSlide/bcSpin`，内容静止可见）。

验证（浏览器实测）：1600 四列+看板并排、1280 两列、375 单列，三档均 `docScrollW==winW` 无横向溢出；zh-CN/zh-HK/en 三语标题/CTA 均正确切换；`.dashboard-ui` 全页仍只有 1 个(Why Us)，无 `bc-` 与全局类冲突；无 console error。`node --check i18n.js` 通过。

**追加（用户反馈"滑动变卡"后的性能修复，`backend.css` v2）**：根因两处，都是照搬原型带进来的：(1) `.bc-card` 上的 `backdrop-filter: blur(16px)` 实际作用到 **14 张卡**（8 能力卡 + 6 数据卡都带 `.bc-card`），它们叠在动态 Grainient canvas 上，滚动时每帧重采样模糊背景 → 卡顿（和之前 #pain 报告卡同一个坑）。已**全段移除 backdrop-filter**（卡片改纯半透明面板 `rgba(255,255,255,.045)`、弹窗底色提到 `.97` 几乎不透、次按钮去模糊），grep 确认该段 backdrop-filter 元素数=0，视觉几乎无变化（深色实底上模糊本就看不出）。(2) `.bc-modal` 的 `bcSlide` 动画原在动 `right` 属性 → **每帧 layout 重排**且 8s 循环常驻；已改成 `transform: translateX(420px↔0)`（GPU 合成，不碰主线程）。配套改了 base/`reduced-motion`/移动端三处的 modal 复位（base `right:24px`+`translateX(420px)`、reduced-motion `translateX(0)`、移动端 `transform:none`）。剩余循环动画(`bcGrow`/`bcSlide`/`bcSpin`)全是 transform，对滚动近零开销。注意：预览开了 reduced-motion 看不到这些动画，需在正常浏览器实滚确认手感；若仍有残留，下一步可加 IntersectionObserver 让动画仅在 `#backend` 进视区时才跑。

**未提交（等用户确认）**。

### 2026-06-25 · Claude：再修 #pain 第5点「进入时几个报告闪一下叠一起」

用户第 N 次反馈：4→5 滚动进入第5点时，右侧报告卡会先重叠闪一下再正常（很短）。之前的「未激活背面卡 opacity0 / 切到才淡入」没根治。本轮两手：

1. **状态交叉淡入零重叠**：`.service-visual-state.active` 与 `[data-visual="5"].active` 的 opacity 入场延迟从 `.12s` 调到 `.2s`（离场是 `.18s` 快出）→ 旧画面先全淡出、新画面才开始淡入，state4(功能组件)和 state5(报告) 不再有同时可见的窗口。
2. **背面扇形卡延后出现**：把背面卡（slot 1/2/3）改成——在 state5 里默认 `opacity:0`，仅 `.active` 时变 `--o`，且 `transition: opacity .4s ease .5s`（**.5s 延迟**）。即进入第5点后先只显示最前面那张报告，等状态淡入+滚动都稳定（>.5s）后扇形背卡才淡入。快速滚过/边界来回切（<.5s）时背卡根本不会出现，从而**杜绝「几个报告同时闪现」**。位置 `index.html`：`.service-visual-state(.active)` 约 839/852 行；背面卡规则约 1390 行。

注意/坑：预览 tab 在后台时 rAF/setTimeout 被节流，**没法用 eval 逐帧采样这个过渡**，本轮靠 CSS 时序逻辑 + 静止态验收（settled 时扇形 1/.8/.54/.3 正常、只 state5 active、无 console error）。#pain 不受 reduced-motion 影响（过渡照跑）。

**追加（用户反馈"还有一丝闪"后）**：根因确认是报告卡的 `backdrop-filter: blur(18px)`——4 张卡叠放、每张毛玻璃在 opacity 过渡+滚动时重绘采样彼此 → 鬼影闪。已**移除 `.report-card` 的 backdrop-filter**，改用半透明深色底打底（`linear-gradient(0deg, rgba(16,12,24,.55), …)` 叠在原紫色/白色渐变上）保持深色玻璃观感。视觉几乎无变化（深色区块上毛玻璃本就主要是糊深色背景），但消除了重绘闪。位置 `.report-card` background（约 1300 行）。

### 2026-06-24 · Claude：4 个待办（额度快用尽，先记 HANDOFF 再做；未做完的请接力）

用户给了 4 个任务，按下面做。**做到哪算哪，没做完的下一棒继续；都在 `index.html`（#pain + why-section 内联 CSS/JS），动 i18n 的概率低。**

1. **[x] Why Us 第5点仪表盘：第1套(type-bar)高亮柱颜色改品牌紫**。当前扫描后高亮柱是黑色 `#1d1d1f`。改 `.type-bar .bar-wrapper.highlight .bar-shape` 的 `background` 为品牌紫（建议 `linear-gradient(180deg,#bd00ff,#7000ff)` + 紫色 glow `box-shadow`）。位置：index.html `.type-bar .bar-wrapper.highlight .bar-shape` 那条（约 1319 行）。

2. **[x] #pain 第5点「进入时几个报告叠一起」瞬时 bug 仍在**。根因（看用户截图2才确认）：**不是报告卡自己叠**，是 **state4(功能组件:室内实景导航/商铺导引/场内设施/周边景点/周边交通) 和 state5(报告) 在 crossfade 时同时可见**。我之前「未激活背面卡 opacity0」只解决了报告卡之间，没解决 state4↔state5 重叠。**方案**：改 `.service-visual-state` 的过渡，让**离场 state 快速消失、入场 state 略延迟淡入**，避免两层同时出现。具体：base(inactive) `transition: opacity .18s ease, transform .82s …, visibility 0s linear .18s`；`.active` `transition: opacity .55s ease .12s, transform .82s …, visibility 0s`（入场延迟 .12s 让离场先走完）。`[data-visual="5"]` 和 `[data-visual="5"].active` 两条也同步改成这个快出/延迟入。位置：约 824-845 行 `.service-visual-state` 系列。

3. **[x] Why Us 第1点连线**：用户说线还是「插到圆心」——其实线已到 740≈圆左缘 738，但 **`.why-bus-flow` 的大 drop-shadow glow(0 0 8px)** 糊进圆里看着像到圆心。要做两件：(a) 让线/流光**干净止于圆左缘**——可把 8 条 path 的 `H284` 往回收一点(如 `H276`≈736，差 ~2px 不到边缘)或减小 `.why-bus-flow`/`.why-bus-line` 的 drop-shadow 半径，别糊进圆心；(b) **左侧4条线的流光(`.why-bus-flow` whyBusFlow)要和圆里一直转的紫色流光(`.why-status-ring::after` whyStatusSpin)联动**——两者周期都已是 4.6s，可让 bus-flow 流到圆缘的时刻正好接上 ring 的转动（调 animation-delay 对齐，或让 bus-flow 结束相位 = ring spin 起始相位）。位置：`.why-bus-line/.why-bus-flow`(约1736-1753)、`.why-status-ring::after`/`whyStatusSpin`、HTML path d(约3108-3124，含 `H284`)。

4. **[x] Why Us 第5点仪表盘：切换场景时上方3个KPI块整体消失再出现，改成「块常驻、只有内容淡出淡入」**。当前 `.kpi-box` 初始 `opacity:0 translateY`，靠 `.state-loaded` 显形；play() 每轮 remove state-loaded → 块消失再现。**改**：`.kpi-box` 常驻 `opacity:1; transform:none`；只给内部 `.k-label/.k-val-wrapper` 加 `transition:opacity .3s` + `.kpi-box.swapping` 时它们 opacity:0。JS play() 里：换数前给每个 box 加 `.swapping`(内容淡出)，`setTimeout(~350ms)` 后更新文字并移除 `.swapping`(淡入)。移除/忽略原 `.state-loaded .kpi-box` 依赖。位置：CSS `.kpi-box`(约1284)、`.state-loaded .kpi-box`(约1293)；JS 仪表盘 IIFE 的 `kpiBoxes.forEach(...textContent...)`（约4663）。

> 注：Why Us 仪表盘在浅色 `.why-card-ops` 里，用户开了 reduced-motion，相关过渡已在 `@media(prefers-reduced-motion)` 用 `.why-card-ops …!important` 放行（约2370+），新加的 kpi 文字淡入若被 reduced-motion 压成瞬变，记得也在那里补 `.why-card-ops .k-label/.k-val-wrapper { transition:opacity .3s!important }`。

### 2026-06-25 · Codex：接力完成 Claude 的 4 个待办

- 核对并保留 Claude 已完成的仪表盘品牌紫高亮柱，以及 KPI 容器常驻、内容淡出更新再淡入的逻辑。
- 为 reduced-motion 环境补回 `.k-label/.k-val-wrapper` 的 `opacity .3s` 过渡，避免 KPI 内容瞬间跳变。
- 服务场景状态切换改成旧画面 `180ms` 快速淡出、新画面延迟 `120ms` 后以 `550ms` 淡入；第 5 点同步采用相同策略。
- 浏览器真实滚动从第 4 点切换到第 5 点时，入场初期旧画面 opacity 已降至约 `0.003`，稳定后只有第 5 点可见。
- Why 第 1 点的 8 条 SVG path 终点从 `H284` 收回到 `H276`，紫色底线去除外发光，白色流光只保留 `2px` 柔光。
- 实测连线终点与圆环左缘距离约 `1.55px`，不会插入圆内；流光与圆环保持同周期，并调整圆环延迟以在总线光束接近终点时接续。
- 验证仪表盘高亮柱为 `#bd00ff → #7000ff` 渐变，KPI 文字过渡为 `0.3s`，页面无横向溢出、无 JavaScript error。

### 2026-06-25 · Codex：圆环遮线、仪表盘同步与音浪微调

- Why 第 1 点的 `4 in 1` 圆环改为实体白色背景并提升层级，连线即使与圆环边缘重叠，也会被圆环前景完全遮住，不再透到文字和圆心。
- Why 第 5 点新增统一的 `.dashboard-ui.is-swapping` 状态，同时控制 KPI 文本和七组图表元素的透明度。
- KPI 与图表统一使用 `opacity .36s ease`；场景结束时在同一时刻淡出，下一场景数据更新后在同一时刻淡入和生长。
- 删除原来 KPI 在 `320ms` 更新、图表在 `450ms` 才出现的时间差。
- Why 第 3 点目标人声音浪从 `bottom:26px / height:62px / bar-width:4px` 调整为 `bottom:38px / height:54px / bar-width:3px`。
- 九根音浪柱高度整体缩减约 20%，视觉更轻，并整体向上移动约 `12px`。
- 浏览器实测 KPI 和图表在切换中的计算透明度完全一致，页面无横向溢出。

### 2026-06-25 · Codex：新增「产品的能力」十大能力模块

参考：`D:/Downloads/runoob-test (9).html`

新增文件：

- `capabilities.css`
- `capabilities.js`

修改文件：

- `index.html`
- `i18n.js`

模块位置：`Why 2077.AI` 之后、原“三者协同 / Product Logic”之前，锚点为 `#capabilities`。

内容包含 10 项能力：

1. 专家级意图解析与智能问答
2. 主动感知与精准拾音
3. 多语言一键无缝切换
4. 超写实数字人驱动引擎
5. 品牌专属工作空间高度定制
6. 界面智能调度与协同呈现
7. 场景化内容矩阵与千人千面推荐
8. 跨端接力的全域动态导航
9. 开放 API 与深度指令控制
10. 交互数据沉淀与 AI 敏捷运营

布局与适配：

- 桌面端使用交错 Z 型布局，文字与对应动态演示左右交替。
- 移动端改为每项“文字 → 演示”的纵向顺序。
- 新模块使用现有浅色 Grainient 背景与品牌紫色，视觉语言与 Why 区域连续。
- 已补齐简体中文、繁体中文和英文文案。

动画优化共两轮：

1. 第一轮：使用 `IntersectionObserver` 控制 `is-visible / is-running`，动画只在对应能力进入视区后运行，离屏自动停止；文字和视觉使用不同延迟的分层进场。
2. 第二轮：为动画周期加入始终可读的基础状态，避免刚进入时出现空白；统一扫描、解析、锁定和完成阶段的节奏；桌面细指针设备加入轻量视差，移动端禁用。

验证：

- 10 项能力 DOM 均存在，当前视口只运行 1 项能力动画，离屏项动画为 `none`。
- 1280px 桌面中英文均无模块横向溢出。
- 390px 移动端 10 项均为单列，模块自身无横向溢出。
- 英文最长文案仍在对应行高度内，无文字与演示重叠。
- `capabilities.js` 无浏览器 console error。

### 2026-06-25 · Codex：产品能力间距、文案与 GSAP 优化

- 修正宽屏左右间距：`.pc-wrap` 从 `max-width:1560px` 调整为与 `.why-wrap` 相同的 `max-width:1760px`。
- 浏览器在 `1920px` 视口实测：Why 与产品能力两部分均为 `left:77.5px / right:1837.5px / width:1760px`。
- 删除模块标题右侧说明段落，并从 `i18n.js` 删除对应繁体中文和英文映射。
- `.pc-head` 从双列改为单列，主标题最大宽度调整为 `980px`。
- `capabilities.js` 接入 GSAP + ScrollTrigger：
  - Eyebrow 从左侧淡入，主标题从下方揭示。
  - 每一项文字与视觉舞台根据左右布局从相反方向错层进场。
  - 舞台使用轻量 `clip-path + scale` 展开。
  - 普通动态环境下，内部演示随滚动产生 `-16px → 16px` 的轻量纵向视差。
  - 用户开启 reduced-motion 时仍保留更短距离的 GSAP 进场，但关闭持续滚动视差。
- 保留原有 IntersectionObserver，仅负责能力内部循环动画的视区启停；GSAP 只负责页面级滚动呈现，两套逻辑职责分离。
- 1920px、1280px、390px 均已验证，移动端文档横向溢出为 `0`。

### 2026-06-24 · Claude：修正——单块仪表盘应在 Why Us 第5点（不是 #pain 第5点）

上一条把 `point5.html` 仪表盘错放进了 `#pain`「为什么AI虚拟人天然适合服务场景」第5点。用户指出搞错对象：要换的是 **Why 2077.AI(`#moat`) 第5点**（`.why-card-ops`「交付之后，持续产生价值 / Continuous Operations」）。本轮把两边对调回正确位置：

- **`#pain` 第5点 → 还原成报告卡组**（4 张 `.report-card` 扇形叠放 + 点击置顶 JS）。CSS/HTML(桌面 sticky+移动两份)/JS/移动端媒体规则全部恢复。保留上一轮「背面卡内容隐藏」的解重影修复，并**新增**：`#pain` state5 未激活时背面卡 `opacity:0`（`...[data-visual="5"]:not(.active) .report-card:not([data-slot=0])`），切到第5点时背面卡才淡入——根治任务1「刚滑到第5点几个报告闪一下叠一起」的瞬时重影。
- **Why Us 第5点 → 换成 point5.html 仪表盘**：`.why-ops` 内容换成 `.dashboard-ui`（3 KPI + 多形态图表轮播 + AI 扫描 + 洞察气泡）。`.why-ops` 改 `display:flex` 让仪表盘填满；white 面板加可读边框。这里是**浅色区块**，正好配 point5 的浅色设计。
- **仪表盘 CSS** 保留在原 #pain CSS 区（`.dashboard-ui`/`.kpi-*`/`.chart-*`/`.bar-*`/`.ai-*`/`.pos-*`），`.service-dashboard` 这条已还原成报告卡容器。
- **JS**：仪表盘时间轴改成 `document.querySelectorAll('.dashboard-ui').forEach(initDashboard)`（initDashboard 参数直接是 dashboard-ui）；报告卡 bringForward IIFE 恢复（targets `.service-dashboard`）。两者并存、互不干扰（#pain 无 dashboard-ui，why 无 report-card）。
- **reduced-motion**：Why Us 仪表盘是 transition 驱动，在 `.why-card *{transition:.01ms}` 下会瞬变，已在 reduced-motion 块用 `.why-card-ops .bar-wrapper/.ai-scanner/.kpi-box/.bar-shape/.bar-dot/.ai-insight-tooltip` 的 `!important` 恢复过渡，用户(开了减少动态)也能看到柱子生长/扫描/气泡。
- i18n（KPI/气泡的 zh-HK/en）沿用上一轮已补的；`__i18nTr` 渲染时翻译。

验证：`#pain` 第5点 4 张报告卡回归、未激活时背面卡 opacity0(无闪叠)、激活后淡入；Why Us 第5点 dashboard-ui 唯一一个、KPI/7柱/扫描/气泡都动、浅色卡好看；1180/1440/mobile 无横向溢出、无 console error。未提交。

### 2026-06-24 · Claude：现场服务第5点重做 + Why Us 连线/滑块/降噪/收尾 5 项

用户 5 点反馈，全部完成。改动在 `index.html`（#pain + why-section 内联 CSS/DOM/JS）+ `i18n.js`。浏览器实测 1440 + mobile、zh-CN/en、reduced-motion(预览即是)，无 console error、无横向溢出。

1. **第5点「报告叠在一起」transient bug** → 由第 5 点重做（任务5）根治：不再是 4 张报告卡叠放（fan stack），改成单块仪表盘，切到第 5 点不会再有多报告重叠。
2. **Why 第1点 连线**：上一轮线已到球边缘（实测线右端 740 ≈ 球左缘 738）但仍残留「球向左伸出的短线」=`.why-stack-status::after`（动画白桥）。本轮把 `.why-stack-status::before,::after` 全部 `display:none`，只靠延伸到球缘的汇流线 + 沿线流光，无多余短线、不插到圆心。
3. **Why 第4点 语言滑块不丝滑**：根因——用户开了 reduced-motion，全局 `.why-card *{transition-duration:.01ms}` 把 knob 的 `transform` 过渡压成瞬变（snap）。已在 reduced-motion 媒体查询里用 `!important` 恢复 `.why-card-lang .why-lang-knob/.why-lang-opt/.why-asr-line` 的过渡，自动播和点击都顺滑。
4. **Why 第3点 未收音(idle)动画没了**：根因同上——reduced-motion 把环境噪声柱 `whyChaosJitter`、人物声波 `whySoundRipple` 杀掉了（之前只 re-enable 了 suppress/shield/wave）。本轮在 reduced-motion 里补回 `.why-card-audio.is-playing .why-chaos i`(抖动) + `.why-person::before/::after`(声波) 的 `!important` 放行，对齐 `point3.html` 的 idle 杂波动画。
5. **第5点 按 `point5.html` 重做**：把深色玻璃报告卡组整段换成 `point5.html` 的浅色运营仪表盘——顶部 3 个 KPI + 底部多形态图表（柱状/棒棒糖/面积三套场景轮播）+ AI 激光扫描 + 智能洞察气泡，JS 时间轴 8s 一轮、3 场景循环。桌面 sticky 版 + 移动内联版**两份 DOM 都换了**；旧 `.report-*` CSS/JS（含点击置顶 bringForward）已删除（grep 确认 0 残留 report-card 元素）。
   - **i18n**：仪表盘文案是 JS 动态注入（i18n 的 TreeWalker 在 load 时跑、抓不到），所以用 `window.__i18nTr()` 在渲染时按当前语言翻译 KPI label/value/unit + 洞察气泡；`i18n.js` 末尾补了这批 zh-HK/en。坑：`__i18nTr` 用 `dict[s]||s`，空串会被当 falsy 退回原文，所以单位「次」en 映射成一个空格（不可见）而非空串。
   - 容器：`.service-dashboard` 从深色叠卡改成浅色卡片（#fbfbfd 圆角 + 阴影）裹住 `.dashboard-ui`；高度 452（桌面）；移动端 KPI 改竖排、图表压低，`.service-mobile-visual[target=5]` 高度改 auto。
   - #pain 是普通 transition 驱动（非 .why-card），不受 reduced-motion 全局规则影响，仪表盘动画在 reduced-motion 下照常。

验证：第5点真实滚动到位时只有 1 个 state active（无重叠）、仪表盘 KPI/柱子/扫描/气泡都动、en 下文案翻译正常；第1点线到边缘无残留短线；第3/4点 reduced-motion 下动画已恢复。未提交（等用户确认）。

### 2026-06-24 · Claude：Why Us 六处修改（连线/点击不重置/流程动画/降噪锁定/第4点改版+可点击）

用户对首页 Why Us（`#moat`）提了 6 点，全部完成。改动在 `index.html`（why-section 内联 CSS + DOM + JS）+ `i18n.js`。浏览器实测：1440 / mobile，zh-CN + en，reduced-motion(预览本身就是)，无 console error、无横向溢出。

1. **第1点 连线接上球**：`.why-data-bus` 四条 SVG 线汇合后到 `220 128` 就是个圆头端点，和球(`.why-status-ring`)向左伸出的 `::before` 短线之间有缝/有明显端点。改：8 条 path（4 实线 + 4 流光）末尾都加 `H284` 直线段，让汇合后的单线一路延伸到球左缘（实测线右端 740 ≈ 球左 738，重叠 2px、对齐球竖直中点）；并把现在多余的 `.why-stack-status::before` 短线 `display:none`。流光 `.why-bus-flow` 也随之流进球里。
2. **卡片点击不再重置动画**：原 `[data-why-card]` 点击/Enter 会 `replay()`（移除+重加 `is-playing`）重启动画。已删除该点击/键盘监听 → 进入视区自动播一次即可，点击不重置。`.why-card` 的 `cursor:pointer` 改 `default`。
3. **第2点 流程小icon流转动画**：给 `.why-step-dot` 加 `::after` 紫色环，`whyStepFlow` 让三个点按 Plan→Deploy→Operate 顺序依次发脉冲、3s 循环，表达流程流转。
4. **第3点 「目标人声已锁定」只在收音时亮**：原来一直显示。改 `.why-acoustic-state` 默认 `opacity:0`，`whyStateReveal` 跟 8s 降噪周期走——只在「收音/锁定」段(38%–80%，与声波/漏斗激活同步)淡入亮起，其余时间隐藏；并加了个小脉冲点。
5. **第4点 文案改版**：标题「多语言自然切换」→「一键切换语言，自然流转」；正文换成「支持普通话、粤语及英语等多语种的一键切换。底层打通同一套知识库体系，多语言实时流式识别解析，毫秒级无缝接待多国客流。」i18n 补了新标题/正文的 zh-HK + en（英文正文我写得比中文精简，避免英文 4–5 行把卡片撑爆）。
6. **第4点 可点击切换语言**：把上一版纯 CSS 自动轮播改成 JS 驱动——语言块改成真 `<button>`，点击即切到该语言（knob 滑过去、对应流式转写样例打字出现）。进入视区自动每 3.6s 轮播，点击后从该语言重新计时。EQ/录音点/光标用 CSS 持续动；打字用 `whyAsrType`（reduced-motion 下不跑动画，文字直接显示，保证用户能看到内容）。

布局：第4点正文变长，把 `.why-grid` 行高从上轮的 `320/400/360` 调成 `320/400/392`（1080 断点 `520/400/392`），并把第4点视觉 gap 16→12、`.why-asr` 上下 padding 13→11，确保中英文都不裁切/不和正文重叠（实测 en switch 与正文间距 +,zh 充裕；mobile 间距 +16）。

reduced-motion：新动画都在 `@media(prefers-reduced-motion)` 里按既有套路用 `.why-card-flow / .why-card-audio / .why-card-lang .is-playing ... !important` 重新放行（第2点环、第3点状态、第4点 EQ/点/光标）。新增类：card2 `why-card-flow`。删除了旧的 `whyLangKnob/whyLangOpt/whyAsrL1-3/whyAsrEq` keyframes（纯 CSS 轮播版已弃用）。未提交（等用户确认）。

### 2026-06-24 · Claude：修复现场服务第5点报告卡「重叠/重影」

用户反馈「为什么虚拟人天然适合服务场景」(`#pain` serviceScene) 第 5 点右侧报告卡组，刚滑到时内容重叠。

- **根因**：第 5 点是 4 张 `.report-card` 的扇形叠放卡组（点击置顶）。背面卡（slot 1/2/3）只靠卡片级 `opacity`(--o .8/.54/.3) 压暗，但**卡内文字没单独压暗**——标题等子元素仍是满不透明度，加上向右下偏移，背面卡的标题/内容就「重叠/重影」压在前卡上方（截图里能读到「需求热词报告/时段热力报告/反馈优化报告」等多张卡标题叠在一起）。
- **修复**（`index.html` 一处 CSS，约 1376 行）：把原来「部分压暗」(main-grid .34 / metrics .2 …) 改成**背面卡内容整体隐藏** `.report-card[data-slot]:not([data-slot="0"]) > * { opacity:0; pointer-events:none }`，只保留卡面底色 + 顶部渐变线，背面卡变成干净的层叠面板（不再有可读文字溢到前卡）。子元素加 `transition: opacity .4s`，**点击某张背面卡置顶后其内容会淡入**（slot 变 0 → 规则不再命中 → 内容显示）。
- 同一条 CSS 同时作用于桌面 sticky 版和移动内联版两份拷贝，移动端也一并干净。
- 验证（浏览器实测 1440）：强制 state5 激活后，背面卡 `report-head` opacity=0、前卡=1；点击「时段热力报告」置顶 → 它 opacity 变 1、其余变 0，置顶+淡入正常；无 console error。未提交（等用户确认）。

### 2026-06-24 · Claude：Why Us 第4点重做（语言切换+流式转写）+ 第3点降噪卡解挤

按用户给的 `D:/Downloads/runoob-test (7).html` 原型，重做首页 Why Us（`#moat`）第 4 点「多语言自然切换」卡片，并给第 3 点「为真实现场设计」解挤。全部在 `index.html`（why-section 内联 CSS + DOM + JS）+ `i18n.js`，浏览器实测通过（1440/1120/375 + zh-CN/en + reduced-motion）。

1. **第 4 点改成原型样式（滑块切换 + 流式转写终端）**：
   - 旧版是「一句引用 + 3 个可点按钮（JS 轮播）」。新版 = 苹果式物理滑块（`.why-lang-switch` + `.why-lang-knob`，knob 用 `translateX(0/100%/200%)` 在 3 档间滑，CSS 纯动画）+ 下方 ASR 终端（`.why-asr`：录音点脉冲 + 流式转写标签 + EQ 声波 + `clip-path` 打字式逐字出字）。3 句样例语料（普通话/粤语/英语）18s 循环（每句 6s）。
   - **语言数沿用站点既有的 3 种（普通话/粤语/English），没采用原型里的 4 种（原型多了日语）**——因为全站文案/能力都只声明这 3 种，加日语会和卡片描述「普通话、粤语与英语」及产品口径冲突。样例语料是「语言演示」，i18n 不翻译（en/zh-HK 下保持原语言），只给 UI 词「流式转写」补了 zh-HK/en。
   - **原型的手指游标没移植**（小卡放不下、易显乱），核心的滑块+终端样式都在。
   - ⚠️ **reduced-motion**：用户环境开了「减少动态」，`@media(prefers-reduced-motion)` 里 `.why-card *{animation:none}` 会把新动画也关掉 → 已仿照降噪卡(card-audio)的做法，用 `.why-card-lang.is-playing ...!important` 把 knob/opt/stream/eq/dot/caret 动画重新放行。新 `<article>` 加了 `why-card-lang` 类做钩子。实测预览本身就是 reduced-motion，动画照常跑。
   - 删了原 `[data-why-language]` 的 JS 轮播块（新卡纯 CSS 驱动）；卡片点击/Enter 仍会 `replay()`（移除/重加 `is-playing`）重启动画。
2. **第 3 点降噪卡解挤**：根因是 `.why-acoustic min-height:198px` 比可用高度大 → 底部被 `overflow:hidden` 裁掉（英文 3 行文案下更明显）。改：`min-height:0` 让它按 flex 填充可用空间（不再强制溢出）；`.why-card-audio` gap 22→18；声波/漏斗/人物位置微调（shield top25→28/h105→92、wave bottom24→26/h74→62、people bottom15→16）。
3. **bento 行高加大**：`.why-grid` `grid-template-rows: 320 380 320 → 320 400 360`（1080 断点 `520 360 310 → 520 400 360`）。第 2 行 +20 给第 3 点降噪卡（兼带第 1 点全栈卡更多空间），第 3 行 +40 给第 4 点新终端卡（兼带第 5 点运营卡，图表更高，观感更好）。

验证：无 console error；1440 下 zh-CN copy123/visual172、en copy147/visual149 均不裁切；第3点底部留白 33px 不再裁切；375 移动端无横向溢出；reduced-motion 下新动画正常。未提交（等用户确认）。

### 2026-06-24 · Codex：联系商务标题单行 + 移除刷新图标 + 强化现场降噪动画

按用户截图和反馈完成：

1. 联系商务标题第二行增加 `.contact-title-line`：
   - 中文桌面端缩放至标题字号的 `.8em` 并强制单行，避免最后一个「工」掉到第三行。
   - 英文翻译文本明显更长，因此 `html[lang^="en"]` 下允许自然换行，避免侵入右侧表单。
   - 720px 以下恢复正常换行。
2. 删除 Why Us 卡片右上角所有 `.why-replay` 刷新图标和对应 CSS；卡片进入视区后的自动演示与点击卡片重播逻辑仍保留。
3. 重做第 3 张「为真实现场设计」降噪视觉：
   - 声波区域加宽并增加中心人声提取带。
   - 杂乱环境波形循环收敛，周边噪声压成低线，中心人声变成清晰紫色峰值。
   - 新增「实时降噪处理中」状态和脉冲点。
   - 将语义不清的 `94.8%` 改为「环境噪声抑制 -32 dB」。
   - 底部处理进度随降噪过程同步增长。
   - 发现用户环境开启 `prefers-reduced-motion`，原 Why Us 降级规则会关闭所有动画；本轮为降噪演示单独保留更慢、更克制的关键动画，保证核心业务含义仍可见。
4. `i18n.js` 补充「现场声场 / 实时降噪处理中 / 环境噪声抑制」的 zh-HK 与英文映射。

验证：刷新图标 DOM 数量为 0；减少动态效果环境下 `whyNoiseFocus` 仍运行；两次采样声波高度从杂乱 `[38,15,40...]` 变为中心峰值 `[7,9,9,7,31,52,39...]`，降噪过程可见；脚本和 CSS 检查通过。

### 2026-06-24 · Codex：FAQ 字号增大并允许全部收起

- FAQ 问题字号由 `15px` 调整为 `17px`，答案由 `14px` 调整为 `15px`。
- 删除第一项默认 `.active`，页面初始状态四个问题全部收起，`aria-expanded` 均为 `false`。
- 调整点击逻辑：点击关闭状态的问题会展开并关闭其他项；再次点击当前展开项会正常收起，因此允许 FAQ 处于全部关闭状态。
- 桌面端 `.faq-list` 的固定 `min-height:426px` 保留，所以全部收起时 FAQ 区域和页脚仍不会跳动。
- 浏览器实测：初始 `[false,false,false,false]`；第一项点击后展开，再次点击后恢复关闭；问题计算字号为 `17px`。

### 2026-06-24 · Codex：收敛 Why Us 文案与卡片底色 + FAQ 固定高度平滑手风琴

按用户最新反馈完成三项调整：

1. 删除 Why Us 标题右侧整段说明文案，只保留 eyebrow 与主标题，标题区域改为单列。
2. Why Us 卡片从不协调的冷灰实底改成带轻微紫灰色调的半透明浅面板：
   - `rgba(250,248,252,.78)` 背景；
   - 紫灰低对比边框；
   - `blur(18px) saturate(1.08)`，让 Grainient 轻微透入卡片；
   - hover 提升为半透明白色并使用柔和紫灰阴影。
3. FAQ：
   - 左侧标题改为单行「常见问题」并禁止换行。
   - 放弃原生 `details` 的突变展开，改成 button + CSS Grid `0fr → 1fr` 的自定义手风琴。
   - 展开与收起使用 `.55s cubic-bezier(.22,1,.36,1)`，答案文字单独淡入上移。
   - 桌面端 FAQ 列表固定最小高度 `426px`，且始终保持一项展开；点击当前项不会关闭。
   - 浏览器实测切换前后：FAQ 列表均为 `426px`，整个 section 均为 `694.78125px`，页面和页脚不再跟着上下跳动，只有右侧 Q&A 内部重新排布。
   - `aria-expanded` 会随选中项同步更新。

验证：脚本语法、CSS 大括号、`git diff --check` 均通过；浏览器确认长说明已删除、卡片半透明背景生效、FAQ 高度稳定且单项切换正常。

### 2026-06-24 · Codex：Why Us 接入动态背景 + FAQ 改为编辑式双栏结构

根据用户反馈调整首页两个区域：

1. **Why Us 背景统一**
   - 新版 `#moat.why-section` 原本只有纯白背景，没有接入全站现有的 Grainient。
   - 已增加 `has-grainient` 和 `<div class="grainient-bg" data-grainient="light">`，并给 `.why-wrap` 设置相对定位和 `z-index:1`，确保动态浅色 Grainient 位于 Bento 卡片后方。
   - 浏览器确认 Grainient canvas 已挂载，并覆盖完整 Why Us 高度。

2. **FAQ 按参考截图重构**
   - 原来的“居中标题 + 独立圆角卡片”改为编辑式双栏：左侧为两行「常见 / 问题」，右侧为横向 FAQ 列表。
   - 每项只保留上下分隔线、问题、答案和右侧圆形 `+ / -` 状态按钮，不再使用卡片背景、阴影和大圆角。
   - 第一项默认展开；新增脚本保证同时只展开一个问题。
   - 继续使用原生 `details/summary`，支持键盘操作；展开答案使用轻微淡入位移动画。
   - 820px 以下改为标题在上、列表在下的单列布局。

验证：`node --check i18n.js`、`node --check site.js`、首页内联脚本解析、CSS 大括号计数通过；浏览器验证 FAQ 单项展开切换有效，桌面和 390px 移动端均无横向溢出。

### 2026-06-24 · Codex：新增并重做首页 Why Us 工业 Bento 模块

根据用户提供的 `D:/Downloads/runoob-test (3).html`，在首页现场服务 5 个要点模块后新增 Why Us，并保留 Gemini Demo 的浅色工业 Bento 信息架构，但重写了动画、交互和响应式。

- `index.html`：新增 `#moat.why-section`，内容为：
  1. 全栈自研：4 层系统模块自动扣合、扫描并显示 `4 in 1 System Ready`。
  2. 一家交付：需求、部署、运维三阶段按顺序推进并完成。
  3. 真实现场：嘈杂声场动态收敛为中心人声信号，信号识别率随之提升。
  4. 多语言：普通话 / 粤语 / English 自动轮换，按钮可真实点击切换。
  5. 持续运营：KPI、柱状趋势、扫描游标与需求峰值提示共同演示。
- 动画不再依赖 hover：模块进入视区后使用 `IntersectionObserver` 分批启动；点击卡片或按 Enter / Space 可重播；语言演示进入视区自动轮换、离开后暂停。
- 响应式：桌面 3 列 Bento，1920 下最大宽度 `1760px`；1080 以下改 2 列；720 以下完全单列，不再压缩桌面结构。
- 可访问性：卡片支持键盘重播，多语言使用真实 button；`prefers-reduced-motion` 下直接展示完成状态，不隐藏内容。
- 原页面后方旧版深色 Why Us 与新模块内容重复，已改为 `#moat-legacy` 并设置 `hidden`，新模块接管原 `#moat` 锚点。旧 HTML/CSS/JS 暂时保留，后续确认新版定稿后可清理。
- `i18n.js`：补充新模块全部主要文案的 zh-HK / en 映射。
- 验证：`node --check i18n.js`、`node --check site.js`、首页内联脚本解析、CSS 大括号计数通过；浏览器实测 1280×720、1920×1080、390×844，无横向溢出，多语言点击切换有效。

注意：
- `DESIGN_GUIDELINES.md` 是用户上一轮要求生成的设计规范文档，目前仍是未跟踪文件，本提交不应误带本地 `.claude` 配置或 `product_photo/`。
- 旧版 `moat-acc` / `cmp-*` CSS 和 `#moatAcc` JS 因 legacy 区块隐藏已不再产生可见效果，可以在用户确认新版后单独清理。

### 2026-06-24 · Codex：按新原型重做现场服务第 2 点「入口不需要学习」

根据用户提供的 `D:/Downloads/runoob-test (2).html`，替换首页 `#pain` 模块第 2 点右侧视觉。改动已同步到桌面 sticky 版和移动端内联版。

- `index.html`：移除原来的“语音球 + 四个胶囊标签 + 单行气泡”，换成三阶段视觉叙事：
  1. 「下载 App / 繁琐注册 / 扫码关注」三个毛玻璃入口依次被划除并向上模糊消散。
  2. 带透镜外环的紫色流体光球唤醒，内部声波持续响应，外环有克制的扩散反馈。
  3. 显示「走到屏幕前，直接开口」和打字出现的「洗手间在哪个方向？」。
- 动画不在页面加载时直接播完：桌面端在 sticky 状态切换到第 2 点时移除并重新添加 `.voice-play`；移动端使用 `IntersectionObserver`，组件进入视区时重播，离开后复位。
- 响应式：桌面视觉最大宽度 `1040px`，适配 Claude 上一轮加宽后的右侧空间；移动端为第 2 点单独设置 `500px/560px` 高度，并压缩标签、光球与文字尺寸。
- `i18n.js`：补充「繁琐注册」「走到屏幕前，直接开口」「洗手间在哪个方向？」的繁体和英文映射。
- 验证：`node --check i18n.js`、`node --check site.js`、首页内联脚本解析、CSS 大括号计数均通过；浏览器实际检查 1280×720 和 390×844，动画可重播，组件自身无横向越界。

注意：
- 第 2 点结构仍然存在桌面 / 移动两份 DOM，后续改文案或结构要同步。
- 移动端页面整体仍有约 `32px` 的既有横向溢出，检查后本次新增的 voice 组件所有子元素都位于 390px 视口内，溢出来自该模块其他既有视觉内容。

### 2026-06-24 · Claude：现场服务段三轮微调（1920 填满右侧 + 点3 轮播改拖拽/点击）

接用户在真机 1920 上的两条反馈，已 commit & push（`62f7d38` 填右侧、`096bba1` 轮播交互）。改动都在 `index.html`(#pain 内联 CSS+JS)。**注意：本环境 preview 上限 ~1440 且截图工具失效，1920 效果靠 DOM 计算 + 用户真机截图校准。**

1. **1920 右侧太空 → 加宽 + 放大右侧视觉**：
   - `.service-scroll-grid` `max-width: 1320 → 1760`，`gap: clamp(48px,4.5vw,104px)`，左列 `minmax(300px,420px)`（左列仍对齐 hero slogan 40px）。
   - 放大有上限的右侧视觉，让它们在 1920 往右铺：报告 `.service-dashboard` `min(106%,850)→min(102%,1120)`、点4 `.svc-widgets` `min(100%,760)→min(100%,1040)`、点3 `.va-stage` `max-width 720→1000`。点1 沙盘本就满列填充未动。
   - 这些 px 上限只在宽屏(~1920)生效；1280/1440 下由列宽的 % 项缩放，实测无横向溢出/无裁切。用户反馈"舒服多了"。
   - ⚠️ 仍剩约 160–280px 右边距（与 hero 左对齐构图一致）；**点 2 语音入口是居中语音球，宽列下两侧仍留白**，用户暂未要求改；要填满可改成更宽的"大屏"样式。

2. **点 3 轮播交互改版**：去掉左右箭头按钮 + 底部圆点；改为 **拖拽/点击切换**——按住左右拖动（左拖→next、右拖→prev，阈值 40px），或点击左半→prev/右半→next；`pointerdown`+window `pointerup`，`cursor:grab/grabbing`，`user-select:none`、`img -webkit-user-drag:none`、`touch-action:pan-y`。自动轮播(4.2s)保留、hover 暂停。JS 在「Virtual-human carousel」IIFE，作用于所有 `[data-va]`(两份拷贝)。实测拖/点都能正确切换。

**坑/待办**
- 旧 CSS `.va-arrow/.va-prev/.va-next/.va-dots` 已无 DOM 引用（保留未删，可清理）。
- 报告/沙盘/三个组件在 index.html 仍是桌面 sticky + 移动内联两份拷贝，改要同步。
- 1920 各视觉的精确大小是按计算放的，若用户要更满/更小，调 `max-width` 与各视觉 px 上限即可（都在 #pain 内联 CSS）。


### 2026-06-24 · Claude：现场服务段二轮打磨（间距/沙盘更扁/点4不裁/点3轮播改 coverflow）

接用户对上一版 4 点反馈，全部在 `index.html`(#pain 内联 CSS+DOM 两份拷贝) + `i18n.js` 完成，DOM 测量在 1280/1440 均验收（本环境截图工具失效，**用户给的真机 1920 截图确认点 4/5 观感 OK**）。

1. **5 个点左右间距加大**：`.service-scroll-grid` 列改 `minmax(280px,400px) minmax(0,1fr)`、`gap: clamp(56px,7vw,132px)`、`max-width:1320`；实测左文案与右视觉间距从 ~43px 拉到 95–107px，不再挤。左列仍对齐 hero slogan(40px)。
2. **点 4 内容被吞修复**：`.svc-widgets` 高度 `min(72%,470)`→`min(88%,540)`，并收紧 `.svc-transit gap 12→7`、`.svc-w-hd margin 12→10`；实测 1280/1440 五张卡均 0 裁切。（注：1920 容器更高本就不裁，裁切只在小屏出现。）
3. **点 3 轮播改 coverflow + 文案改“形象描述”**：原单图居中显空旷("太low")→ 中间清晰 + 左右 dim/blur 预览图的 coverflow（JS 给 active/prev/next 三态）；箭头缩小半透、加环境光背景。**下方文字从“服务角色”改为“形象/着装描述”**：未来科技装/职业通勤装/商务正装/活力运动装/商务西装/休闲格纹装/卡通 IP 形象（按 avatar-1~7 实际外观，已核对图片）+ 副标签；i18n 同步替换（旧角色名 key 已弃用）。
4. **点 1 沙盘更扁**：POI 垂直带 35–72% → **47–70%**（更扁、更像地面），横向拉到 15%–83%，`.sb-grid` rotateX 72→77deg；14 个气泡实测全在框内。
- **附带修复**：点 5 报告卡因变窄又裁切 → 卡片高度 584→624、`.service-dashboard` 调 `min(106%,850)/translateX(-1%)`；并修了「state5 active 时容器 overflow:visible 导致其它隐藏 state(沙盘大网格/coverflow 侧图)外溢撑出横向滚动」——给 `.service-sticky-visual .service-visual-state` 加 `overflow:hidden`、仅 state5 visible。实测 1280/1440 全程无横向溢出、无 console error。

**坑/待办**
- **1920 空右侧**：grid `max-width:1320` 左对齐，1920 下右侧约 580px 留白（与 hero 左对齐构图一致，但若想更铺满可加大 max-width；未改，等用户定）。
- 截图工具本环境失效，全靠 DOM 测量 + 用户真机截图校准。
- 旧 CSS（sound-wave/avatar-closeup/ui-layers/vis-map）仍保留未删（无引用）。组件仍是桌面+移动两份拷贝。


### 2026-06-24 · Claude：现场服务段 5 个点右侧视觉全面重做（沙盘/语音/虚拟人轮播/功能组件/报告）

用户对 #pain「问询发生在现场」整段提了 7 条（含 /goal：让 5 个点的 UI 和谐、大气、自然）。全部完成，浏览器用 preview_eval 量 DOM 验收（截图工具本环境一直超时/缩成小图，未能出图，**视觉细节建议醒来在真机再扫一眼**）。已 commit & push。改动集中在 `index.html`（#pain 内联 CSS + DOM，桌面 sticky + 移动内联**两份拷贝都改了**）和 `i18n.js`。

1. **点 1 沙盘变扁 + 场地两侧铺开**：7 个 POI 重新布点，垂直范围从 20%–78% 收到 **35%–72%**（变扁），`大型商超`右、`三甲医院`左分到两侧；实测 14 个气泡全部在容器内不裁切。
2. **点 5 报告卡位置修正**（之前太靠左太挤）：`.service-dashboard` 收成 `width:min(106%,850px); translateX(-1%)`，slot 偏移收紧（110/198/272 → 80/146/200）；卡片统一 `height:624px`（4 张全 624、前卡不裁切）；实测离左文案 44px 不压字、最深卡右边 1259 < 1440 不溢出。点击置顶交互保留。
3. **删掉副标题段**：移除 `.service-scene-lead` 那段长导语，intro 改单列。
4. **点 4 右侧做了 5 个大屏功能小组件**（`.svc-widgets` 网格）：室内实景导航（带动态路线 mini map）+ 商铺导引（列表）+ 场内设施（图标格：洗手间/母婴室/ATM/停车）+ 周边景点（图块）+ 周边交通（线路）。玻璃质感，和报告卡一致。
5. **点 3 虚拟人轮播**（`.va-carousel`）：用 `assets/avatar-1~7.png` 7 个全身虚拟人，7 个角色名（商场导购/政务专员/景区导览/展厅讲解/酒店接待/银行客服/机场向导）+ 副标签；**自动轮播 4.2s + 左右箭头 + 圆点手动切 + hover 暂停**，JS 在「Virtual-human carousel」IIFE，作用于所有 `[data-va]`（两份拷贝都驱动）。avatar 是透明 PNG，用 object-fit contain + 落地光晕/投影呈现（未硬裁原图）。
6. **点 2 自由发挥 → 语音入口组件**（`.voice-entry`）：呼应「入口不需要学习」——中心发光语音球（脉冲环 + 声波）+「下载App/注册账号/扫码关注」划掉 +「✓ 开口即用」高亮 + 一句「走到屏幕前开口即答」气泡。
7. **/goal 和谐大气**：5 个组件统一玻璃风（rgba 白 + blur + 细边 + 紫粉渐变点缀）、统一圆角/间距，套同一个 `.service-visual-state` 容器与 CSS 交叉淡入；左列已和 hero slogan 对齐（40px）。

i18n：点 2/3/4 新增约 35 条中文（角色名/副标签/组件文案/设施名等）都补了 zh-HK + en（i18n.js 末尾两个 Object.assign），切语言不残留简体。`node --check i18n.js` 通过、首页内联脚本解析 `inline scripts ok:2`、无 console error、无横向溢出。

**坑 / 待办**
- **截图工具本环境失效**（桌面宽度缩成小图、窄屏/动画多时超时），本轮纯靠 `preview_eval` 量 DOM 验收；视觉观感（配色平衡、轮播切换手感、组件留白）建议真机再核。
- 旧 CSS `.service-sound-wave / .service-avatar-closeup / .service-ui-layers / .service-vis-map` 已无 DOM 引用（被替换），保留未删，可日后清理；`.service-scene-lead` 的 i18n key 也成孤儿（无害）。
- 报告卡 + 沙盘 + 三个新组件在 `index.html` 仍是**两份拷贝**（桌面 sticky + 移动内联），改要两处同步。
- 移动端（≤1080）这几个新组件套用的是 `.service-mobile-visual` 固定高度容器，本轮主要按桌面调；移动端观感未逐一精修，可能需要再调高度/间距。
- `.claude/settings.local.json`（含上一轮加的宽放行）、`bg/dark.webm`、`product_photo/` 仍未提交（本地/素材）。


### 2026-06-24 · Claude：现场服务段——沙盘视觉 + 布局收紧 + 报告卡统一/增强 + 脱敏

接手 Codex 留在 HANDOFF 顶部的 4 个任务，外加用户新增的「沙盘 + 布局」两件事。全部在 `index.html`（#pain 段，内联 CSS + DOM）和 `i18n.js` 内完成，浏览器实测通过（preview 截图在桌面宽度会缩成小图，用 preview_eval 量 DOM/位置验收）。已 commit & push。

**用户新增任务**
1. **第 1 点右侧换成「全行业空间沙盘」**：参考用户给的 `D:/Downloads/runoob-test (1).html`。把原来的网格 + 3 个光点（`service-vis-map`）换成 3D 透视沙盘：7 个行业 POI（商超/医院/政务/机场/展厅/景区/园区，各自配色 + 脉冲点 + 标签）+ 悬浮问询气泡。
   - 实现：新增一套 `sb-` 命名的 CSS（`.service-sandbox` 作用域，避免和站点类名冲突），keyframes 改名 `sbPulse`/`sbFloat`。**桌面 sticky 版和移动内联版都换了**（两处）。
   - 脱敏：原型里的「海底捞」改成「热门餐厅」；其余气泡都是通用问法，无真实地名/品牌。
   - i18n：7 个场景标签 + 14 条气泡都补了 zh-HK / en（i18n.js 末尾两个 Object.assign 块），切语言不残留简体。
2. **5 点左右布局收紧 + 左侧对齐 hero slogan**：原来 `.service-scroll-grid` 是 45%/55% + gap 最大 82px，且 wrap 被 `section > .max-w-7xl{max-width:none}` 撑满全宽，导致左文案在宽列里飘、左右隔太开。
   - 改：`grid-template-columns: minmax(300px,440px) minmax(0,760px)`、`gap: clamp(28px,3vw,56px)`、`max-width:1256px`，块级左对齐。`.service-scene-intro` 同步加 `max-width:1256px`。
   - 实测：intro / grid / 左文案 / eyebrow 的 left 全部 = 40px，和 `#hero .hero-pio-wrap` 的 left(40px) **完全对齐**。

**Codex 留的 4 个任务**
3. **第 5 点报告卡尺寸统一**：原 `min-height:520px`（内容撑高，各卡高矮不一）→ 固定 `height:584px`（桌面）；实测 4 张卡 offsetHeight 全 = 584，前卡内容不再裁切。卡片整体加宽并左移占用更多空间（`.service-dashboard width:min(116%,900px); translateX(-6%)`），但留 12px 不压到左文案。点击置顶交互保留（实测点 slot-2 → 「时段热力报告」切到最前）。移动端 `@media≤1080/≤720` 用 `height:640/760px` 覆盖避免裁切。
4. **报告数据放大/更有价值感**：前卡（运营周报）总交互量 1,147→**12,408**、日均 80.1→**1,772**、峰值 84→**1,034**、占比 68.1%→71.2%；需求结构计数 193→2,853 / 84→1,489；热词实体 47/31/28→**1,860/1,204/1,057**；标签补「母婴室」。两份拷贝用 replace_all 同步改。（UI 风格沿用 Codex 的玻璃质感，未加霓虹。）
5. **脱敏**：全站 `奧海城/奥海城` → `XX城`，并修了 i18n 英文里残留的真实地名「Olympian City」→「XX City」。`grep` 复查 0 残留。
6. **第 1 点左侧文案**：改成「……即时产生的，那么用户需要的答案也应该在现场即时出现。」index.html + i18n(zh-HK/en) 同步。

**验收**：`node --check i18n.js` 通过；首页内联脚本解析 `inline scripts ok: 2`；无 console error；无横向溢出；脱敏 0 残留。

**坑 / 待办**
- 报告卡内容在 `index.html` 里有**两份拷贝**（桌面 sticky aside + 移动内联），改数据/结构要么 replace_all 同步、要么两处都改。沙盘同理。
- `preview_screenshot` 在桌面宽度（≥1080）会缩成极小图（本环境的截图缩放 bug），窄屏正常；验收主要靠 `preview_eval` 量 DOM。
- 数字是「看起来有价值」的示例值，未严格内部对账（如日均×7≠总量），需要严谨可再调。
- 报告卡左移幅度（translateX -6% / width 900）是按 1280/1440 调的，若改布局宽度需复核别压到左文案（留了 ~12px 余量）。
- `.claude/settings.local.json` 本轮加了宽放行（Edit/Write/Bash(*)/preview）方便无人值守，按惯例本地配置不提交。`bg/dark.webm`(15MB 用户放的、未被引用) 和 `product_photo/` 仍未提交。


### 2026-06-23 · Codex：第 5 点运营数据改为可点击重叠报告卡组

根据用户反馈“占的空间可以再往左扩张一点，做成重叠式，点击后显示被点击的那个”，继续增强首页现场服务模块第 5 点右侧可视化。
- `index.html`：将原单张 dashboard 改成 4 张 `.report-card` 叠放卡组：服务空间运营周报、需求热词报告、时段热力报告、反馈优化报告。
- `index.html`：卡组整体宽度加到 `min(112%, 860px)` 并向左偏移 `translateX(-7%)`，第 5 状态激活时放开视觉容器 overflow，避免左扩张被裁切。
- `index.html`：新增点击/键盘 Enter/Space 交互，点击后被点中的报告卡切到最前面，其余卡片依次后退。
- `i18n.js`：补充新增报告卡、指标、洞察和 aria-label 的 zh-HK / en 映射。
- 验证：`node --check i18n.js`、`node --check site.js` 通过；首页内联 CSS 大括号计数通过。

### 2026-06-23 · Codex：丰富首页现场服务第 5 点运营数据可视化

根据用户提供的 `operation-report-single-2026-06-16-2026-06-22.html` 运营报告内容，重做首页“问询发生在现场，AI 就应该在现场响应”模块第 5 点（交互沉淀真实需求）右侧视觉。
- `index.html`：把原来的 3 张简单数据卡，替换为“服务空间运营周报”dashboard：周期、总交互量 1,147、日均 80.1、峰值时段 16:00-17:00 / 84、设施及服务 68.1%、7 日趋势柱状图、高频需求结构、热门实体标签和 3 条运营洞察。
- `index.html`：新增 `.report-*` 系列样式，保持深色玻璃质感和品牌紫粉点缀；桌面端完整 dashboard，移动/平板端给第 5 个 visual 单独增加高度并压缩 KPI 卡尺寸，避免内容被裁切。
- `index.html`：更新 sticky 状态切换动画目标，把新 dashboard 的 `.report-metric`、`.report-panel`、`.report-insight` 纳入淡入 stagger。
- `i18n.js`：补充新增 dashboard 文案的 zh-HK / en 映射。
- 验证：`node --check i18n.js`、`node --check site.js` 通过；首页内联 CSS 大括号计数通过。

### 2026-06-23 · Codex：微调首页现场服务模块标题文案

按用户要求将首页现场服务模块标题第二行从“AI 就该在现场响应”改为“AI 就应该在现场响应”。同步更新 `i18n.js` 中 zh-HK / en 的翻译 key，避免语言切换后该句无法匹配。

### 2026-06-23 · Codex：修复首页 hero 上导航偶发白底

用户反馈从其它页面点击首页、点击页面或刷新时，首页首屏导航偶发变成白色背景；按设计在 hero 深色首屏上应保持透明。根因是共享导航主题只在初始化和 scroll/resize 时判断暗色区，浏览器 bfcache、延迟滚动恢复或脚本把位置拉回顶部时，`.nav-light` 可能保留但没有再次校正。
- `site.js`：增强 `initSharedUi()` 的导航主题同步逻辑。首页 hero 范围内通过 `scrollY + refY` 和 hero offset 强制判定为暗色区，避免 `getBoundingClientRect()` 在恢复时机异常导致误判。
- `site.js`：每次判定后都移除 `.nav-scrolled`，防止旧的滚动态 class 把导航强制成白底。
- `site.js`：新增 `requestAnimationFrame`、`setTimeout(80/260)`、`load`、`pageshow`、`hashchange`、`visibilitychange` 的二次校正，覆盖刷新、返回缓存、跨页返回首页等场景。
- `index.html`：首页 `site.js` 版本号更新到 `?v=20260623-navfix1`，避免浏览器缓存旧判断逻辑。
- 验证：`node --check site.js` 通过；`http://127.0.0.1:4178/` 和新版 `site.js` 返回 200。

### 2026-06-23 · Codex：修复 ClickSpark 在用户环境不可见

用户反馈“点击之后没有火花出现”。排查后发现上一版 ClickSpark 在 `prefers-reduced-motion: reduce` 下直接不初始化，并且 CSS 里也隐藏了 `.click-spark`；这个项目此前多次遇到用户/预览环境开启 reduced-motion 导致动效不可见，所以本轮改为：点击反馈不再受 reduced-motion 禁用。
- `site.js`：移除 `initClickSpark()` 里 reduced-motion 早退；新增 `clickSparkStyle` 内联兜底样式，避免浏览器缓存旧 `site.css` 时只有 JS 更新但火花没有样式。
- `site.css`：移除隐藏 `.click-spark` 的 reduced-motion media rule，保留共享样式。
- `index.html`：把首页 `site.js` 版本号从 `?v=20260622-ui2` 更新为 `?v=20260623-clickspark2`，强制首页刷新脚本缓存。
- 注意：曾尝试批量给全部 HTML 的 `site.js` 引用加版本号，但 PowerShell 写回会破坏部分中文页面编码；已按用户确认恢复所有 HTML，只保留首页版本号变更。后续如需全站统一 cache busting，建议用保持原编码的脚本或逐页补丁，不要用 PowerShell `Set-Content` 直接写中文 HTML。
- 验证：`node --check site.js` 通过；`site.css` 大括号计数通过；`http://127.0.0.1:4178/`、`/site.js`、`/site.css` 返回 200。

### 2026-06-23 · Codex：全站接入 ClickSpark 点击火花效果

按用户要求引入 reactbits `ClickSpark-JS-CSS` 的点击反馈。项目当前是无构建静态站，不是 React/shadcn 项目，所以没有直接运行 `npx shadcn@latest add @react-bits/ClickSpark-JS-CSS`，而是在共享资源里做了等价 vanilla 迁移，避免引入不匹配的 React 工程结构。
- `site.js`：新增 `initClickSpark()`，在全站 `pointerdown` 时生成 7 条短火花，默认参数严格按用户给的配置：`sparkSize:12`、`sparkRadius:20`、`sparkCount:7`、`duration:450`、`easing:'ease-out'`、`extraScale:1.1`。
- 深浅背景自动适配：暗色区域使用白色火花 `#ffffff`，亮色区域使用黑色火花 `#000000`。判断顺序为导航栏当前主题、`data-clickspark-theme` 显式标记、`#hero` / `.site-footer` / `.has-grainient` / `.section.dark`，最后用点击元素祖先背景色亮度兜底。
- `site.css`：新增 `.click-spark-layer` 固定覆盖层和 `.click-spark` 动画；覆盖层 `pointer-events:none`，不会挡住导航、FAB、表单或链接点击。
- 预留扩展：后续如某个区块判断不准，可直接在区块上加 `data-clickspark-theme="dark"` 或 `"light"` 强制指定。
- 降级：`prefers-reduced-motion: reduce` 下不初始化火花，CSS 也做了兜底禁用。
- 验证：`node --check site.js` 通过；静态检索确认 ClickSpark 只改动 `site.js` / `site.css` / 本交接文档。

### 2026-06-23 · Claude：sticky 修复 + 引入 Grainient 动态背景 + 导航改 Sierra 式

本轮四件事，全部**浏览器实测通过**（用 preview_eval 量 DOM / readPixels，首页截图也确认）。已 commit & push。

#### 1. 修复现场服务模块（#pain）sticky「左右不对齐」
- 现象：右侧 sticky 演示面板不吸附、随页面滚走，左读到一半右边早跑没了。
- 根因两个：① `.service-scene-section` 上的 `overflow:hidden` 会破坏后代 `position:sticky`；② 首页视差脚本 `para('#pain .service-scene-wrap', ...)` 给**包着 sticky 的 wrapper** 加了 transform，和 sticky 打架。
- 改：`index.html` 去掉 `.service-scene-section` 的 `overflow:hidden`（装饰 `::before` 是 inset:0，不会溢出）；删掉 `#pain` 那条 `para()`。两处都留了注释，别再加回去。实测右面板稳定吸在 `top:15vh`、左右一一对应。

#### 2. 修复右侧演示状态切换「过渡时重叠/重影」
- 根因：切换用 `gsap.fromTo(state,{opacity:0},{opacity:1})` 给状态元素写了**行内 opacity**，行内样式压过 CSS 的 `opacity:0`，非激活状态永远不消失 → 叠在一起；内部 `gsap` 还写了 `transform` 把 `.service-ui-card` 的 CSS 层叠位移覆盖掉。
- 改：`index.html` 的 `animateState`——状态级淡入淡出**全交给 CSS**（`.service-visual-state[.active]`），gsap 只对内部元素做**纯 opacity** stagger（不碰 transform）。实测静止只 1 个状态可见、切换是干净交叉淡入。

#### 3. 引入 Grainient 动态背景（reactbits 的 JS-CSS 版，vanilla 移植）
- 项目是**无构建静态站**，所以没用 `shadcn add`（那是 React 的），而是把 reactbits Grainient（ogl + fragment shader）**1:1 移植成 vanilla**。新增三文件：
  - `grainient.js`：ES module，导出 `mountGrainient(el, opts|presetName)`、`PRESETS`、`DEFAULTS`；支持 `data-grainient="dark|light"` 声明式自动挂载（+ `data-grainient-options` JSON 覆盖单参）；`window.mountGrainient` 全局；含 `prefers-reduced-motion` 降级、运行时 `update()`、`destroy()`。
  - `grainient.css`：`.grainient-bg`（背景层 + 同色 fallback 渐变）、`.has-grainient`（用 `isolation:isolate` + bg `z-index:-1` 把背景垫到内容下面，**不动现有结构、不破坏 sticky/pin**）。
  - `grainient-demo.html`：上下两屏演示 dark/light 两套。
  - 依赖 `ogl@1.0.11`，从 `cdn.jsdelivr.net/.../+esm` 按需加载（零构建）。将来要离线可 vendor 进项目。
- **两套预设**（用户给的参数，都只改了三色 + `timeSpeed:1.25`）：
  - `dark`：`#16161A / #2A0B4C / #4c4c4c`（深色区块用）
  - `light`：`#e2cff6 / #FFE5F1 / #ada1c4`（浅色区块用）
- **首页 12 个 section 全部整段铺**（hero 不动，用户要求）：`#pain`/`#moat` 用 dark，其余 10 段 light。每段加 `has-grainient` 类 + 首子元素 `<div class="grainient-bg" data-grainient="...">`。
- **性能**：`grainient.js` 的自动挂载是**懒加载 + 离屏卸载**（`rootMargin:100%`），同屏存活的 WebGL 实例只 1–4 个，远低于浏览器 ~16 上限；离屏即 destroy 释放，回来重建，fallback 同色不闪白。实测全程 maxLive=4。
- index.html `<head>` 已加 `grainient.css` + `<script type="module" src="grainient.js">`。
- ⚠️ **light 版偏淡**（亮色 + contrast 1.5 接近白），现在像"白底带一层薰衣草呼吸"。要更明显就把预设的 `contrast` 调低（~1.1）或调 `colorBalance`。

#### 4. 导航改成 Sierra 式（紧贴顶部全宽栏 + 按区块明暗自动切换）
- 用户要求参考 sierra.ai：**去掉悬浮胶囊**、导航紧贴顶部全宽；**暗色区透明（白 logo/字）、亮色区白底（深 logo/字）**。
- `site.css`：`#navbar` padding 归零；`.site-nav-shell` 改为 `width:100%; border-radius:0; background:transparent; backdrop-filter:none; border-bottom:1px solid transparent`（默认透明）；`.nav-light/.nav-scrolled` = 白底 + 底部 hairline 分隔线。（注：`index.html` 头部内联还有一份旧导航 CSS，但 `site.css` 在其后加载、同优先级**后者胜**，所以以 site.css 为准；那份内联可日后清理。）
- `site.js`：① 模板去掉 `#navbar` 的 `px/py` 和 shell 的 `rounded-full px-7 py-3`；② **切换逻辑从「滚动距离>50」改成「检测导航此刻压在哪个区块」**——收集 dark 区（`#hero` + `data-grainient="dark"` 的 `.has-grainient` 段），导航中点（y=36）落在 dark 区就透明、否则白底。rAF 节流。
- 子页面（无 dark 区）走 else 分支保持白底 flush 栏。实测：hero/#pain/#moat 透明白 logo，#logic/#products/#contact 白底深 logo，子页 products.html 白底 flush，全部无横向溢出、无 console 报错。
- ⚠️ `about-background.html` 的 hero 是深色但没被标成 dark 区 → 现在是白底导航压深色 hero（和改之前一样，非回归）。要它也透明的话，给那段加个 dark 标记（或 `id="hero"` 之外的判定）。

#### 未提交 / 待办 / 坑
- `bg/dark.webm`（15MB 视频，用户放的，**未被引用**）和 `product_photo/`（渲染图原图）**未提交**，避免仓库膨胀。`.claude/launch.json` 本地配置也未提交。
- **子页面和页脚还没铺 grainient**（它们用 page.css/site.js 框架，是另一套 section 结构）；要全站一致需另做一轮。
- 预览截图 `preview_screenshot` 在首页偶发超时（持续动画 + 多 WebGL），用 `preview_eval` 量尺寸/`readPixels`/`elementFromPoint` 验收更稳。
- `node --check site.js` 通过；首页 CSS 大括号未额外校验（改动只在 site.css/site.js）。

### 2026-06-23 · Codex：首页现场服务模块改为 Sticky Scroll

根据用户提供的 `D:/Downloads/runoob-test.html` 原型和开发说明，重做首页 `#pain` 模块：

- `index.html`：将上一版左右等高卡片式模块改为 sticky scrollytelling 架构。桌面端左侧 5 个能力卖点纵向滚动，右侧 `.service-sticky-visual` 使用 `position: sticky` 固定在视口中，并随左侧卖点切换视觉状态。
- 右侧 5 个状态按原型意图重建为纯 CSS 小组件：空间热力点、动态声波、人物面部特写、大屏 UI 毛玻璃层、数据仪表盘。当前都封装在独立 class 结构里，后续可替换成 Lottie / webm / ECharts。
- 移动端不使用 sticky，改为纵向堆叠：每个 `.service-feature-item` 后跟自己的 `.service-mobile-visual`，避免小屏 sticky 体验差。
- 交互逻辑：废弃上一版自动轮播和点击切换，改为滚动驱动。初版 IntersectionObserver rootMargin 存在左右错位，已改成基于几何位置的实时同步：滚动时计算左侧 5 个卖点中心点，谁离视口中心最近，右侧状态就切到谁。
- `i18n.js`：补充本轮新增可见文案的 zh-HK / en 翻译，包括“现场服务能力”“室内实景导航”“累计接待次数”等。

验证：

- `node --check i18n.js` 通过。
- `node --check site.js` 通过。
- `index.html` 内联脚本解析通过。
- `index.html` / `site.css` / `page.css` CSS 大括号平衡检查通过。
- `http://127.0.0.1:4178/` 返回 `200 OK`。

注意：

- 本轮仍未做真实浏览器截图验收；如果用户反馈视觉错位或节奏问题，优先调整 `.service-feature-list` 的 `padding` / `.service-feature-item` 的 `margin-bottom`，以及 JS 中 `targetY = window.innerHeight * 0.5` 的对齐点。

### 2026-06-23 · Codex：收敛首页现场服务模块圆角

- `index.html`：按用户反馈降低首页 `#pain` 现场服务模块的圆角，减少“AI 卡片味”：右侧演示面板 `34px -> 20px`，左侧切换项 `24px -> 16px`，内部图标/状态/对话气泡同步收小。
- 未改文案、结构、动态切换逻辑和 i18n。
- 验证：`index.html` 内联脚本解析通过；`index.html` / `site.css` / `page.css` CSS 大括号平衡检查通过。

### 2026-06-23 · Codex：按用户指定文案替换首页现场服务区块

本轮继续调整首页 `#pain`（现场服务叙事）区块：

- `index.html`：将 eyebrow、主标题、副标题、左侧 5 个切换项和右侧 5 组动态演示文案，全部替换为用户本轮提供的最终文案。
- 右侧演示从上一版“现场提问 / AI 虚拟员工回答 / 结果卡片”简化为用户指定的“用户 / 幻真”两段对话，并删除对应 DOM 与脚本里的 `serviceArtifact*` 字段。
- 左侧 `.service-chapters` 改为桌面端与右侧 `.service-live-panel` 等高：`service-scene-stage` 使用 stretch，对左侧列表设置 `min-height: 620px`，5 个切换项等分填充；移动端恢复自然高度。
- `i18n.js`：补充本轮最终文案的 zh-HK / en 翻译，并清理上一版“服务发生在现场”旧文案翻译块，避免后续误判。

验证：

- `node --check i18n.js` 通过。
- `node --check site.js` 通过。
- `index.html` 内联脚本解析通过。
- `index.html` / `site.css` / `page.css` CSS 大括号平衡检查通过。
- `http://127.0.0.1:4178/` 返回 `200 OK`。

### 2026-06-23 · Codex：首页“服务发生在现场”区块改版

根据用户要求，重做首页原 `#pain` 区块（原“服务空间的现实困境”）：

- `index.html`：保留锚点 `#pain` 不变，移除旧的“现实困境/痛点” bento 卡片 DOM，改为“服务发生在现场，答案也应该站在现场”的现场服务叙事区块。
- 新区块参考用户给的 `service-scene-section.html` 布局思路：上方大标题 + 导语；下方左侧 5 个可点击章节，右侧 sticky 的现场交互演示面板。
- 新文案方向从“痛点消耗成本”改为“为什么 AI 虚拟人天然适合服务现场”：主动站在入口、自然语言入口、拟人化表达、边说边给结果、服务数据沉淀。
- 右侧演示面板使用现有 `assets/product-robo.png` 作为现场服务终端视觉，占位模拟现场提问、AI 回答、导航/推荐/讲解/材料清单/CMS 数据回流等状态。
- `index.html` 内联脚本新增 `serviceScene` 章节联动逻辑：自动每 6.4 秒轮换，也支持点击左侧章节手动切换；滚动视差 selector 从 `#pain > .max-w-7xl` 改为 `#pain .service-scene-wrap`。
- `i18n.js`：补充本次新增区块静态文案和右侧动态演示文案的 zh-HK / en 翻译。

验证：

- `node --check i18n.js` 通过。
- `node --check site.js` 通过。
- `index.html` 两段内联脚本 `new Function(...)` 解析通过。
- `index.html` / `site.css` / `page.css` CSS 大括号平衡检查通过。
- `http://127.0.0.1:4178/` 返回 `200 OK`。

未完成 / 注意：

- 尝试接入 Codex 内置浏览器做截图验收时，当前环境的 browser runtime 报 `sandbox-state-meta` 缺少字段，未能完成真实视觉截图。建议下一棒在浏览器里重点看 `#pain` 区块桌面端与移动端：左侧章节是否过高、右侧 Robo 图是否裁切、sticky 面板与后续区块衔接是否自然。
- 旧 `.pain-*` CSS 仍保留但当前首页不再使用；为降低风险本轮未做清理，后续可以在视觉确认后再删。

### 2026-06-23 · Codex：完成服务空间文案统一 + 独立联系商务页

根据用户要求接手 Claude 留下的两个任务，本轮完成：
- 全站将「商业空间」统一改为「服务空间」，包括首页 hero、副文案、痛点标题、应用场景标题、底部联系区、关于页、案例页、详情页数据和 i18n key/value。
- 按用户要求保留「商业综合体」解决方案名称和相关场景命名，未改成「服务综合体」。
- 新增 `contact.html` 独立联系商务页，套用统一子页骨架（`#site-nav` / `#site-footer` / `#site-fab` + `page.css` / `site.css` / `site.js`），内容复用首页联系信息与表单。
- 保留首页原 `#contact` 区块不删除；只是把所有联系商务入口改到 `contact.html`。
- `site.js`：`contactHref` 统一为 `contact.html`，覆盖桌面导航、移动 CTA、FAB、mega menu 联系入口。
- `index.html` hero 联系商务按钮、5 个产品详情页、`detail-page.js` 详情模板、`about-background.html` CTA 均改为 `contact.html`。
- `i18n.js`：补充 `contact.html` 新增标题、导语、表单 placeholder 的 zh-HK/en 翻译，并同步修正服务空间相关英文译文。

验证：
- 静态搜索确认页面/脚本中不再有 `index.html#contact` 或 `href="#contact"`（仅 `HANDOFF.md` 历史任务描述、首页内部 parallax 脚本仍出现 `#contact`，属于保留首页联系区的内部定位）。
- 静态搜索确认页面/脚本/i18n 中不再有可见「商业空间」，「商业综合体」保留。
- `node --check site.js` / `node --check i18n.js` / `node --check detail-page.js` 通过。
- `index.html` / `contact.html` 内联脚本解析通过。
- `page.css` / `site.css` / `index.html` / `contact.html` CSS 大括号平衡检查通过。
- 本地 HTTP 检查通过：`/`、`/contact.html`、`/products.html`、`/product-nano.html`、`/product-pro.html`、`/product-robo.html`、`/about-background.html`、`/solutions.html`、`/cases.html` 均返回 `200 OK`。

### 2026-06-23 · Claude：替换产品渲染图 + 产品矩阵改版 + zh-HK + 交接两个待办给 Codex

用户额度快用尽，本条把**本会话已完成**和**两个待 Codex 继续的任务**都写清。本会话改动**已 commit & push 到 main**（见下）。

#### 本会话已完成（已推送）

1. **三张产品渲染图替换**：用户把渲染图放在 `product_photo/`（中文名 `幻真Nano/Pro/Robo.png`）。我拷到 `assets/` 并用 ASCII 名 `product-nano.png / product-pro.png / product-robo.png`（避免中文文件名引用问题）。替换了 3 处占位：
   - 首页 `index.html` 产品矩阵 3 张 `.product-shot`（原是注释掉的 img + 占位 span，已改为真实 `<img>`）。
   - `products.html` 总览页 Nano/Pro/Robo 三张 `.overview-media`（原 `avatar-1/2/7.png`）。
   - `product-nano.html / product-pro.html / product-robo.html` 详情页 hero 图（第 37 行，原 `avatar-*.png`）。
   - ⚠️ 软件产品「幻真 / 幻真CMS」**没有**渲染图，仍用 avatar 占位，未动。
2. **图片压缩**：三张原图很大（Robo 9MB），已用 PIL 缩到最长边 1800px + optimize，现 Nano 346KB / Pro 814KB / Robo 1007KB，**保留透明通道**（都是 RGBA 抠图）。`product_photo/` 原始大图**未提交**（避免仓库膨胀），仍在工作区。
3. **首页产品矩阵「大气」改版**（`index.html` 内联 CSS，约 851 行 `.product-shot`）：原来是「9:16 带边框小方盒 + object-fit:cover」会把超高的 Nano 裁掉头。改为：去掉边框盒子，三台设备 **等高悬浮**（`display:flex; align-items:flex-end; height:clamp(380px,33vw,520px)`，img `height:100%;width:auto;object-fit:contain`）在一束 `radial-gradient` 品牌光晕上，加 `::after` 落地椭圆投影 + img `drop-shadow`。三张图已统一裁成 1800px 等高，所以设备视觉等高、很整齐。
4. **产品矩阵 3 个 CTA 按钮统一**：原来是「了解详情 / 预约演示 / 联系商务」三个不同文案 + 都指向 `#contact`。现统一为 **「了解详情」**，分别链到 `product-nano.html / product-pro.html / product-robo.html`（Pro 卡保留渐变按钮样式作旗舰强调）。`了解详情` 的 i18n（繁/英）字典里已有。
5. **zh-TW → zh-HK（香港繁体）**：用户要求繁体改成香港 locale。改动：
   - `i18n.js`：字典 key `'zh-TW'` → `'zh-HK'`（含所有 `Object.assign(window.__I18N_DICT['zh-HK'], ...)`）。
   - `site.js`：语言按钮 `data-lang="zh-HK"`、`VALID` 数组、地理判断、`el.lang` 改为 `zh-Hant-HK`；并加了 `if (saved === 'zh-TW') saved = 'zh-HK';` 迁移旧偏好。
   - `site.css` / `index.html`：字体选择器 `html[data-lang="zh-HK"]`（Noto Sans HK）。
   - **用词核对结论**：字典本来就已是港式/通用繁体用词（`軟件`/`數碼`/`數據`/`智能`/`數碼人`，非台湾的 軟體/數位/資料/智慧），仅有的 12 处 `智慧` 全是「智慧政務/智慧迎賓/智慧決策」固定词（香港也这么用），**无需改词**。实测切到 zh-HK：`html lang=zh-Hant-HK`、`软件平台→軟件平台` 正常。
   - ⚠️ **观察到并行编辑**：任务 5 进行中我发现 `i18n.js`/`site.js` 在我动手前已被改成 zh-HK（含我才刚想到的迁移行），疑似用户在并行跑 Codex 改同一仓库。我没覆盖，只补了它漏的 `site.css` 那行并验证。**Codex 接手时注意先 `git pull`，避免互相覆盖。**

#### 待 Codex 继续的两个任务（用户明确指派，本会话因额度未做）

**任务 A：首页「商业空间」改「服务空间」**
- 用户截图圈的是**首页底部联系商务区块的标题**：`index.html:1816` `<h3>为你的商业空间，<br>...配一位永不下班的 AI 员工</h3>` → 把「商业空间」改「服务空间」。
- 注意首页还有多处「商业空间」：`index.html:907`（hero「给你的商业空间」）、`:912`（hero 副文案「让商业空间和公共服务场所」）、`:1009`（「商业空间的现实困境」）、`:1484`（「为不同商业空间」）。**用户只指了 1816 那处**，但「服务空间」更贴合定位——建议先确认是只改 1816 还是全站统一改。
- 改完记得在 `i18n.js` 给「服务空间」相关新句补 zh-HK/en（若整句变了，旧 key 的翻译会失效，需要新增对应 key）。

**任务 B：把「联系商务」做成独立子页面，所有联系商务按钮跳过去**
- 新建 `contact.html`，套用**子页面统一框架模板**（见本文档上方模板：`#site-nav`/`#site-footer`/`#site-fab` 占位 + head 引 fonts/tailwind/lucide/i18n.js/page.css/site.css + body 末 site.js）。
- 内容就是**首页 `#contact` 区块**（`index.html:1813-1868`）：左侧标题/导语 + 商务直线 Molly 186 7638 7250 / 邮件 Molly@2077.ai / 官网 www.2077.ai / 总部地址；右侧表单（姓名/电话/邮箱/公司/咨询需求 + 立即提交申请）。把这段 DOM 搬/复制进 contact.html 正文（注意 contact.html 用的是 page.css 体系，原 `#contact` 用的是 Tailwind 工具类——可以直接保留 Tailwind class，因为子页也引了 tailwind CDN）。
- **所有「联系商务」入口改指向 `contact.html`**（当前都指向 `#contact` / `index.html#contact`）：
  - `site.js:4` `const contactHref = isIndex ? '#contact' : 'index.html#contact';` → 直接改成 `'contact.html'`（一处搞定 nav 按钮 `:108`、移动 CTA `:120`、FAB `:153` 三个共享入口）。
  - 首页 hero 按钮 `index.html:915` `href="#contact"` → `contact.html`。
  - 5 个产品页 `product-*.html:29`、`detail-page.js:267`、`about-background.html:303` 里的 `index.html#contact` → `contact.html`。
- contact.html 的 `<title>` 等新中文记得补 i18n（表单 label/标题等大多已在字典里，因为原 #contact 在已翻译的 index.html 上；新增的标题句补 zh-HK/en 即可）。
- 用户没要求删首页 `#contact` 区块——保留首页那段还是删掉、改成入口卡片，建议跟用户确认；最简做法是**首页保留**，只是按钮都改跳 contact.html。

#### 验证/坑提示
- 本地预览：Claude_Preview 用 `npx serve -l 4181`（`.claude/launch.json`，本地配置未提交）。本会话 `preview_screenshot` 在首页频繁超时（首页 GSAP/Lenis/聊天轮播持续动画 + 大图，截图等不到 idle），用 `preview_eval` 量 DOM 尺寸/文本来验收更稳；要看视觉可临时建一个无动画的简单页截图。
- `node --check i18n.js` / `node --check site.js` 通过。

### 2026-06-22 · Codex：补充首页首屏背景视频素材规格

用户询问首页首屏背景视频应该提供什么格式。本轮无代码改动，只补充素材交接要求，方便后续 Claude 替换首屏背景：
- 推荐桌面端素材：`MP4`，`H.264` 编码，尽量无音频；比例 `16:9`；优先 `3840×2160`，最低 `1920×1080`；时长 `8-15 秒`；最好能无缝循环；文件大小尽量控制在 `10-25MB`。
- 推荐移动端单独素材：`hero-bg-mobile.mp4`，`9:16`，建议 `1080×1920`。
- 如果用户只给一份，先用桌面端 `MP4 16:9 1920×1080+` 即可。
- 画面构图要求：主体尽量偏右或居中偏右，左侧保留较暗、干净、低细节区域，避免遮挡首页 slogan 和「联系商务」按钮；视频里不要放重要文字。
- 后续替换建议：把桌面端命名为 `hero-bg.mp4`，移动端命名为 `hero-bg-mobile.mp4`，放入项目资源目录后再改 `index.html` 首屏 `.hero-media` 的视频/图片引用。

### 2026-06-22 · Codex：补强 mega CTA 隐藏与左侧气泡闪白修复

用户反馈上一轮后首页 mega menu 右侧黄色 CTA 仍显示，且闪白仍存在于左侧消息气泡。本轮补强：
- `index.html`：给首页 `site.js` 引用加版本号 `?v=20260622-ui2`，避免浏览器继续使用旧导航模板缓存。
- `index.html` / `site.css`：新增 `.mega-preview-copy span { display: none !important; }`，即使旧模板里的 `<span>` 仍被缓存渲染，也会被强制隐藏。
- `index.html`：左侧用户消息气泡 `.chat-msg.user` 改为更实的暗色背景，单独关闭 `backdrop-filter` / `-webkit-backdrop-filter`，避免玻璃模糊把背后的白色首屏大字或高光透出来造成闪白。

验证：
- 静态搜索确认 `site.js` 已没有 mega preview CTA DOM；首页和共享 CSS 都有强制隐藏兜底。
- `node --check site.js` / `node --check i18n.js` 通过。
- `index.html` 内联脚本解析通过。
- `index.html` / `site.css` CSS 大括号平衡检查通过。
- `http://127.0.0.1:4178/` 返回 `200 OK`。

### 2026-06-22 · Codex：精简 mega menu CTA、首屏按钮胶囊化、修聊天气泡闪白

用户基于截图反馈三点，本轮调整如下：
- `site.js`：删除所有 mega menu 右侧预览卡片里的 CTA `<span>`（如「查看幻真 / 查看方案 / 查看案例 / 联系商务」），不再改成品牌渐变，直接让右侧说明更简洁。
- `index.html` / `site.css`：清理 `.mega-preview-copy span` 样式，避免保留无用黄色按钮规则。
- `index.html`：首页首屏「联系商务」按钮 `.hero-primary` 从小圆角改为胶囊形状（`border-radius: 999px`）。
- `index.html`：移除 `.chat-msg` 入场时自身的 `filter: blur()` 过渡，改用 opacity + transform，并加 `contain: paint` / `will-change` 限制重绘范围，处理三套对话第一个气泡下半区域轻微白色闪烁的问题。

验证：
- `node --check site.js` 通过。
- `node --check i18n.js` 通过。
- `index.html` 内联脚本解析通过。
- `index.html` / `site.css` 内联/文件 CSS 大括号平衡检查通过。
- `http://127.0.0.1:4178/` 返回 `200 OK`。

### 2026-06-22 · Codex：首屏第三套对话追加机器人移动/讲解状态气泡

用户要求首屏第三套（同学A 展厅导览场景）在最后一句「精华路线约 20 分钟，全程由我为您讲解。」之后继续出现两条状态气泡：
- `index.html`：在 `data-scene="exhibit"` 的聊天流末尾新增两个 `.chat-msg.agent.chat-card.chat-status-only`。
- 第一条状态：`机器人移动中` → `到达A区`。
- 第二条状态：`机器人讲解中` → `机器人讲解完成`。
- 复用现有 `.chat-status` / `.st-load-*` / `.st-done-*` 组件与 JS 的逐条 reveal + loading→done 逻辑，没有新增独立动画代码。
- `i18n.js`：同步补充繁中和英文翻译，避免语言切换后新增状态仍显示简体。

验证：
- `node --check i18n.js` 通过。
- `node --check site.js` 通过。
- `index.html` 内联脚本解析通过。
- `index.html` 内联 CSS 大括号平衡检查通过。
- `http://127.0.0.1:4178/` 返回 `200 OK`。

### 2026-06-22 · Codex：修正首页状态 icon 实际 SVG 尺寸与间距

用户截图反馈「路线规划完成」左侧 icon 高度和右侧文字间距仍不对。本轮继续只调整首页首屏对话状态行：
- `index.html`：发现 lucide 会把原 `<i>` 替换为 `<svg>`，上一轮 `.chat-status i` 规则没有完全约束最终渲染出的 SVG，导致 icon 仍偏大并挤到文字。
- `index.html`：新增 `.chat-status svg` 尺寸约束，`--status-icon-size` 调为 `.96em`，让图标视觉高度贴近右侧文字。
- `index.html`：状态 grid 的 `column-gap` 调到 `8px`，并让 `.st-load-ic/.st-done-ic` 在图标列中居中显示，避免图标溢出压到文案。

验证：
- `index.html` 内联脚本解析通过。
- `node --check site.js` 通过。
- `index.html` 内联 CSS 大括号平衡检查通过。

### 2026-06-22 · Codex：缩小首页路线规划状态 icon

用户反馈「路线规划中」左侧状态 icon 太大，应该和右侧文字高度一致。本轮只调整首页首屏对话状态行：
- `index.html`：`.chat-status` 增加 `--status-icon-size: 1em`，grid 第一列和 lucide icon 宽高都跟随当前文字字号。
- `index.html`：状态行 `line-height` 收紧到 `1.12`，icon `stroke-width` 单独控制，保证视觉重量仍清晰但不压过文字。
- `index.html`：降低 loading 呼吸动画和 done 弹入动画的放大幅度，保留动态感但避免 icon 动起来时显得过大。

验证：
- `index.html` 内联脚本解析通过。
- `node --check site.js` 通过。
- `index.html` 内联 CSS 大括号平衡检查通过。

### 2026-06-22 · Codex：让首页路线规划状态 icon 保持动态

用户反馈「路线规划中」左侧 icon 应该是动态的，不应该只是静态变成「路线规划完成」左侧 icon。本轮只调整首页首屏对话状态 icon：
- `index.html`：移除 `prefers-reduced-motion` 下禁用 `.st-load-ic` 旋转的规则，避免用户系统开了减少动态时 loading icon 变静态。
- `index.html`：`.st-load-ic` 增加持续旋转 + 轻微呼吸动画；`.st-done-ic` 在完成态弹入，并做短暂绿色光晕 pulse。
- 状态文字的交叉淡入淡出逻辑保持上一轮方案不变。

验证：
- `index.html` 内联脚本解析通过。
- `node --check site.js` 通过。
- `index.html` 内联 CSS 大括号平衡检查通过。
- `http://127.0.0.1:4178/` 返回 `200 OK`。

### 2026-06-22 · Codex：增强视差幅度、启用丝滑滚动、放慢首页气泡节奏

根据用户反馈「视差太保守，鼠标滚动不丝滑」以及「首页首屏右侧对话气泡出现太急」，本轮做了参数级增强：
- `index.html`：Lenis 不再因为 `prefers-reduced-motion` 被关闭，首页鼠标滚轮现在始终由 Lenis 接管；参数改为 `lerp: 0.065`、`wheelMultiplier: 0.82`、`touchMultiplier: 1`，滚动惯性更明显。
- `site.js`：子页面 Lenis 同步启用同样参数，解决非首页滚动不丝滑的问题。
- `index.html`：首页视差幅度整体加大，首屏背景 `-34`、文案 `30`，moat 背景 `±58`，主要区块从约 `±11/13` 提升到 `±18/22`。
- `site.js`：子页面视差幅度整体加大，hero 内容 `26`、背景层 `-58`，section 内容 `±16`、背景层 `±68`，产品/概览图片 `-30`。
- `about-background.html`：关于页独立视差同步增强，hero 背景 `34`、hero 文案 `26`，内容区和图片层也提高位移幅度。
- `index.html`：首屏聊天轮播节奏放慢，单条气泡出现间隔从 `1400ms` 调到 `1850ms`，整轮从 `10000ms` 调到 `13500ms`；状态完成延迟从 `1100ms` 调到 `1450ms`，避免气泡和完成态抢节奏。

验证：
- `index.html` 内联脚本解析通过：`inline scripts ok: 2`。
- `node --check site.js`、`node --check detail-page.js` 均通过。
- `page.css` / `site.css` 大括号平衡检查通过。
- 本地 HTTP 检查通过：`/`、`/about-background.html`、`/products.html`、`/solutions.html`、`/cases.html`、`/site.js`、`/page.css` 均返回 `200 OK`。

未完成 / 注意：
- 本轮未做真实浏览器截图级验收；如后续能用 Chrome/Claude 预览，请重点确认滚轮惯性是否过强、hero 文案位移是否不会和首屏内容冲突、聊天气泡节奏是否仍需进一步慢一点。

### 2026-06-22 · Codex：修复 reduced-motion 下看不到视差 + 优化首页对话过渡

接手 Claude 留下的两个待办后完成收口：
- **全站视差可见性**：`index.html` 首页视差位移不再被 `prefers-reduced-motion: reduce` 整体关闭；`site.js` 子页 `initPageMotion()` 也移除了 reduced-motion 早退。现在 reduced-motion 下仍保留克制的景深位移。
- **保留降级边界**：Lenis 平滑滚动仍然在 reduced-motion 下关闭；首页产品矩阵 pinned scroll、案例横向 scrub、子页卡片大幅入场动画仍保留 no-preference / reduced 守卫，避免强动态过载。
- **CSS 修复**：`page.css` 不再在 reduced-motion 下隐藏 `.page-parallax-layer`，否则子页即使 JS 创建景深层也看不到。
- **首页聊天丝滑化**：`index.html` 首屏对话气泡入场改为更长、更柔的 easing；状态条从 `display:none` 硬切换改为 loading / done 图标与文案在同一 grid 位置交叉淡入淡出；`.route-reveal` 增加位移和 blur 补间，让「路线规划中 → 路线规划完成」更连贯。
- **接纳 Claude 未提交改动**：`about-background.html` 中 Claude 已做的关于页视差增强和 reduced-motion 处理一并保留。

验证：
- `index.html` 内联脚本解析通过：`inline scripts ok: 2`。
- `node --check site.js`、`node --check detail-page.js` 均通过。
- `page.css` / `site.css` 大括号平衡检查通过。
- 本地 HTTP 检查通过：`/`、`/about-background.html`、`/products.html`、`/solutions.html`、`/cases.html`、`/site.js`、`/page.css` 均返回 `200 OK`。

未完成 / 注意：
- 仍未做真实浏览器截图级视觉验收；如果后续能用 Chrome/Claude 预览，请重点看 reduced-motion 环境下首页和子页是否能看到背景/内容层的轻微位移，以及首屏聊天状态切换是否足够柔和。

### 2026-06-19 · Claude 交接给 Codex（两个待解决问题，额度不足）

用户额度快用尽，让 Codex 接力。**有两个用户明确提出、尚未解决的问题，请优先处理：**

#### 待办 1（高优）：全站「看不到视差」——根因大概率是用户系统开了「减少动态效果」

- 用户反馈：首页、关于页、其它子页**都看不到视差效果**。
- **根因判断（高置信）**：用户环境开启了 `prefers-reduced-motion: reduce`（系统级「减少动态/Reduce Motion」），站点各处都有 reduced-motion 守卫，于是全站视差 + Lenis 平滑滚动被关掉。本地 Claude_Preview 预览环境**也是 reduced-motion**，所以截图里同样永远看不到视差 —— 这点很关键，别再靠预览截图判断视差。
- **证据**：preview 里所有 `para()` / Lenis 在 reduced-motion 下不动；但用 eval **手动绕过守卫**时 `.about-hero-bg` 能随滚动位移 73px → 说明 GSAP/ScrollTrigger 机制本身没坏，纯粹是被 reduced-motion 关掉了。
- **已做**：`about-background.html` 末尾的视差脚本已**去掉 reduced-motion 早退**（深度位移始终运行，只有「卡片入场动画」在 reduced 时跳过）。但**首页 `index.html` 和 `site.js` 的 `initPageMotion()` 仍在 reduced-motion 下整体关闭视差**，所以首页/其它子页依旧没视差。
- **给 Codex 的选择**：
  1. **首选**：先确认用户系统是否真的开了「减少动态」（让用户在 Windows 设置→辅助功能→视觉效果→动画效果 关掉；或在 Chrome DevTools → Rendering → Emulate CSS prefers-reduced-motion: no-preference 验证）。如果是系统设置，关掉后视差就回来了，可能根本不用改代码。
  2. 若希望「即使开了减少动态也保留克制视差」：把全站的**视差位移**改成不受 reduced-motion 限制（只把 Lenis 平滑滚动、大幅入场动画留给 reduced 守卫），就像我刚给关于页做的那样。关键位置：`index.html` 主内联脚本里 `prefersReducedMotion` 的用法（hero/moat/各 section 的 `para()` 目前的 gating）、`site.js` `initPageMotion()` 里的 `if (prefersReducedMotion) return;`。
- **验证方法**：必须在 no-preference 环境看（DevTools emulate 或真机关掉减少动态），preview 默认 reduced 看不出来。

#### 待办 2：首屏对话气泡过渡「太僵硬」，要更丝滑（参考 https://sierra.ai/）

- 用户原话：首屏对话气泡的过渡还是太生硬、不够丝滑；**「路线规划中 → 路线规划完成」这个状态切换也很僵硬**。要多参考 sierra.ai 首屏对话的丝滑感。
- 现状（都在 `index.html`）：
  - 气泡逐条出现：`.chat-msg` 用 `max-height / opacity / transform / filter` 的 transition，由主脚本 chat `play()` 里的 setTimeout 逐条加 `.show`（间隔 `STEP=1400`，每套 `CYCLE=10000`）。
  - 状态切换：`.chat-status` 用 `.done` class 切换两组元素（`.st-load-ic/.st-load-txt` ↔ `.st-done-ic/.st-done-txt`）和 `.route-reveal`（路线在 done 后展开）。目前是 **display 硬切换 + max-height**，所以「规划中→完成」是硬切、不连贯。
- **给 Codex 的建议**：
  - 气泡入场：换更柔的缓动（如 `cubic-bezier(.16,1,.3,1)`、或带轻微 overshoot 的 spring 感），时长略长；避免 `max-height` 从 0 突变造成的生硬（可考虑固定/估算高度做淡入+轻微上移，或用 FLIP）。
  - **状态过渡做交叉淡入淡出**：loading 的 spinner + 「路线规划中」文案 **淡出**，done 的对勾 + 「路线规划完成」文案 **淡入**（用 opacity/transform 补间而不是 `display:none` 硬切），并让颜色从中性→绿色平滑过渡；路线 `path`（`.route-reveal`）出现也用高度+透明度补间。
  - 相关 CSS：`index.html <style>` 里 `.chat-msg`、`.chat-status`、`.st-load-*/.st-done-*`、`.route-reveal`、`@keyframes chatIn/stspin`；相关 JS：主脚本里 chat 的 `play()`（reveal 时序）和状态 `.done` 的 setTimeout。

#### 本会话已完成（都已 push 到 main，最新附近 commit）

- **关于页 `about-background.html`** 重做为 **meetjamie 浅色编辑风**（浅底 #fafafa、中等字重标题、超大轻字重数字、信条行、深色 CTA 面板）+ **合作伙伴 logo 墙**（30 个，自动读 `logo_cloud/`）+ **媒体报道板块** + **首屏 100vh 深色静态图（无对话）** + **内容区全宽对齐导航栏** + 视差脚本（已去 reduced 守卫）。中繁英三语齐（i18n.js 末尾多个 Object.assign）。
- 首页：大气版式、宽度对齐导航栏、痛点→bento、案例→3×2 网格、首屏视差数值加大、产品矩阵 3 个 **9:16** 图位、**首屏 Sierra 式对话气泡**（商超/政务/展厅三套，10s 轮播，固定高度滚动流、loading→done 状态、逐条 reveal）。
- 导航：「关于我们」→「关于」，下拉「公司介绍」→「团队」。
- ⚠️ 提醒：`about-background.html` 末尾有未提交的视差脚本改动（去 reduced 守卫），随本次交接一起 commit。


### 2026-06-19 · Claude：关于页改成 meetjamie 式「浅色编辑风」

用户反馈上一版「没参考给的网站设计」。我用 Claude-in-Chrome 实测了 meetjamie.ai/about 的真实设计 token（截图会冻结，改用 JS 读 computed style）：**浅色底 `#fafafa`、近黑文字 `#191919`、干净系统无衬线、标题中等字重(500-600 而非 800)、超大轻字重数字(60px/-1.5px tracking)、圆角图卡、紫色强调 `#946bf5`、大量留白**。之前那版是深色+重渐变卡片，正好相反。

本轮把 `about-background.html` 正文整体改成这套浅色编辑风（首屏仍是用户要的"首页式深色静态图 hero、无对话"）：
- body 浅底 `#fafafa`；自定义 `.ed` 编辑式区块、`.ed-h2`(Sora 600)、`.stat .num`(超大轻字重数字)、`.belief`(带分隔线的编号信条行)、`.vision-statement`(大字使命)、`.pillar/.tcard/.award`(浅色圆角卡)、结尾 `.cta-panel`(深色圆角面板，桥接到深色页脚)。紫色强调统一 `#8b5cf6`。
- 文案全部沿用上一版（i18n 直接复用，scan missing 仅 `<title>`，无需新增翻译）。
- 验收：浅色编辑风逐段截图正常、无 console error、无横向溢出；preview 环境 `prefers-reduced-motion:reduce` 故该页 Lenis 不启用（设计内降级，真机正常）。

### 2026-06-19 · Claude：重做「关于 / 团队」页（about-background.html）

用户要求把「团队」页（导航 关于 → `about-background.html`）重做成完整的关于页：首屏像首页那种（但背景是静态图片、无对话气泡组件），并参考 meetjamie.ai/about 的结构，纳入公司现有官网 withufuture.com/about 的内容。

- **`about-background.html` 从 detail-page.js 模板页改成独立完整页**：不再用 `data-detail`/`#detail-root`/`detail-page.js`（detail-page.js 里的 `about-background` 数据项已成死数据，无害，留着）。页内自带 `<style>`。
- **首屏**：自定义 `.about-hero`，静态背景图 `StartRoom_Post.0210.png` + 深色渐变遮罩，左下大标语「为世界『智』造 / 一亿服务劳动力」+ 双 CTA，**无对话气泡**，风格对齐首页 hero。
- **内容结构**（参考 meetjamie + 公司官网）：使命/愿景 → 我们的来历(新浪爱问→2077) → 全栈自研四能力(Agent/数字人/CMS/硬件，卡片链到 about-agent/avatar/cms/hardware) → 价值观(客户至上/协作共赢/科技引领) → 团队构成(5 个角色卡，用 avatar 占位，无真实姓名) → 实力与认可(华为VR大赛/NVIDIA/洲明灯云奖/多项知识产权 + 数据条) → 联系我们(电话/邮箱/地址)。
- 真实信息取自 withufuture.com/about：使命「为世界提供一亿服务劳动力」、愿景「硬件+软件+服务+内容生态圈」、价值观、团队构成、获奖、地址电话邮箱。
- i18n：`i18n.js` 末尾追加该页全部文案的 zh-TW/en（扫描 missing 仅剩 `<title>`，head 内不翻译，符合预期）。
- 验收：1440 屏逐段截图正常，内容区对齐导航栏(36/41)、无横向溢出、无 console error，中/英切换正常。
- 备注：首屏用的 `StartRoom_Post.0210.png` 是 8.7MB 大图（与首页同量级），首次截图偶发超时，刷新后正常；后续若要提速可压缩首屏图。


### 2026-06-19 · Claude：导航文案微调 + 首图加 Sierra 式对话气泡（三场景轮播）

- **导航文案**：`site.js` 把导航主项「关于我们」→「关于」（nav-top + 移动端两处），mega menu 里「公司介绍」→「团队」。`i18n.js` 补了 `关于`(關於/About)、`团队`(團隊/Team)。
- **首图对话气泡**（参考 sierra.ai 首图右下的对话演示）：`index.html` 首屏 `#hero` 右下新增 `#heroChat` 玻璃气泡叠层，做了 3 套场景（`data-scene` = mall 商超 / gov 政务 / exhibit 展厅），每套 2 轮(4 条)对话(用户↔幻真)，CSS `chatIn` 逐条入场动画。**每 10s 自动切到下一套**（主内联脚本顶部一个 setInterval IIFE，切 `.chat-set.active`）。用户会自行让首图视频时长与之对齐。
  - CSS 在 `.hero-scroll-cue` 规则后那段 `/* hero chat overlay */`；`@media(max-width:1024px)` 下隐藏；`prefers-reduced-motion` 关动画。
  - 对话文案已补 `i18n.js`(zh-TW/en)，切语言不残留简体。
  - 改文案/轮数：直接编辑 `#heroChat` 里的 `.chat-set`；切换节奏改那个 `setInterval` 的 10000。
- 验收：1440 屏首图右下气泡正常轮播、无 console error、无横向溢出；导航三语 Home/Product Line/Solutions/Cases/About 一致，下拉「团队/Team/團隊」。

### 2026-06-19 · Claude：首页大气版式 pass + 痛点/案例区块重做 + 视差加大

用户反馈「首图以外的内容偏窄、小气，区块表现形式重复」，要求版式更大气、内容区宽度对齐导航栏、并参考 pio.com / custo.io / on.energy。本轮**只改 `index.html`（首页内联 style + 痛点/案例两段 DOM）和 `site.js`（子页视差力度）**，已浏览器验收、无 console error、无横向溢出。

- **内容区对齐导航栏**：首页内联 style 末尾新增「大气版式 pass」块。去掉各 section `.max-w-7xl` 的 1280 居中限制（`max-width:none`），区块左右内边距改成与导航栏一致（`body>section:not(#hero)` padding 36/26）。实测 1440 屏内容区 left36/right41，与 `.site-nav-shell` 完全一致。
- **大气尺度**：区块主标题 `h3.text-4xl.font-sora` 放大到 `clamp(2.75rem,4.6vw,5.25rem)`、字距收紧；区块上下 padding `clamp(8rem,10.5vw,13.5rem)`；导语放大加宽。移动端有降级。
- **产品矩阵预留 3 个 16:9 图位**：3 张 `.product-story-card` 顶部各加 `.product-shot`（`aspect-ratio:16/9` 占位，标注「幻真 XXX · 16:9」）。**用户会给 16:9 图**；替换时取消卡内 `<!-- <img src="assets/product-nano.jpg"...> -->` 注释并删占位 `<span>` 即可。
- **「行业痛点」重做**：横向跑马灯(`.pain-marquee`/`.pain-track`) → 静态 bento 网格(`.pain-bento`，4 列、首张 `.pain-cardx` 跨 2 列，7 张铺满 2 行)。复用原 `.pain-cardx` 样式。注意：marquee 复制脚本里仍列了 `painTrack`，但该 id 已移除→ `if(track)` 守卫跳过，无副作用。
- **「落地案例」重做**：横向漂移(`#caseTrack`) → 大气 3×2 卡片网格(`.cases-grid`/`.case-tile`)，每卡顶部 16:9 视觉位(现 emoji+渐变占位)，整卡链接到案例页(信和→case-sino、消防→case-fire-education，其余→cases.html)。`#caseTrack` id 已移除→ 首页 GSAP 里的 caseTrack scrub 守卫跳过。
- **视差力度按用户要求加大**（上一条记录的数值再上调）：`index.html` 首页 `para()`（heroVisual -22、hero 文字 22、moatBg ±40、内容区 ±11~13）；`site.js` `initPageMotion()`（hero 容器 18 / 光晕 -38、section 容器 ±10 / 光晕 ±42、产品图 -18）。

大气版式已推到全部子页（2026-06-19 续）：
- 在 `page.css` 末尾追加「大气版式 pass」块，覆盖所有子页（products、5 个产品页、solutions/cases/news/about 及 detail-page.js 渲染的 16 个详情页）。`.container` 去掉宽度限制对齐导航栏(36/26)、`.section`/`.page-hero` 上下留白加大、`.section-title`/`.lead`/`.section-copy`/`h1` 字号放大。
- **坑（已解决，务必知道）**：子页加载了 Tailwind CDN，它的 `.container` 工具类(`max-width:1280px`)会盖过 page.css 里普通的 `.container` 规则。所以宽度对齐必须用更高优先级选择器 `.page-hero > .container, .section > .container { max-width:none }` 才生效。
- 实测 1440 屏：products / 产品页 / solution-mall(detail-page.js) 的 hero 与 section 容器都是 left36/right41，与导航栏完全一致，无横向溢出、无 console error。

未完成 / 待办：
- **客户评价**段仍是横向跑马灯（用户选择保留）。
- bug #4（moat 底部间距）用户已说「没了，不用管」。
- 用户会提供：产品矩阵 3 张 16:9 产品图、案例真实图。

### 2026-06-19 · Claude：浏览器验收视差（任务 A），未改代码

用户让我检查 Codex 做的视差是否合适。用本地预览（`localhost:4181` 静态服务）做了真实浏览器滚动验收，**仅验收、未改任何代码**。

验收结论（视差实现可用、手感克制）：
- **首页 index.html**：Lenis 平滑滚动生效；13 个 ScrollTrigger，`#products` 仍是 pinned；滚到产品矩阵段时 section `rect.top` 在 +300/+700px 两个位置都稳定为 0，**pin 在 Lenis 下不抖动、不脱节**；无 console error（只有 Tailwind CDN 生产提示，预期内）。
- **子页面 products.html**：Lenis 生效（anchors offset -96 处理了导航高度）；每个 `.page-hero/.section` 注入 1 个 `.page-parallax-layer` 紫色光晕，滚动时景深层 `translateY` 随滚动变化（如 dark 段 -64→-79px），首屏层与文字反向位移；**`.container` 是 `position:relative;z-index:1`，光晕层是 `z-index:0`，文字不会被光晕盖住**；`.overview-card/.feature-card` 入场 opacity/blur 正常恢复到 1 / blur(0)，未覆盖原 hover 上浮。
- ~~整体景深位移幅度偏小而克制~~ → **用户反馈"克制了一点"，已按要求调大力度并重新浏览器验收（见下）。**

**2026-06-19 后续：按用户要求调大视差力度（仅改数值，未动结构）：**
- `index.html` 首页 `para()`：`#heroVisual` -12→**-22**、`#hero .hero-pio-wrap` 14→**22**、`#moatBg1/2` ±20→**±40**、各内容区 `.max-w-7xl` ±5/6→**±11~13**。
- `site.js` `initPageMotion()`：hero 容器 10→**18**、hero 光晕层 -18→**-38**、section 容器 ±5→**±10**、section 光晕层 ±22→**±42**、产品图 -10→**-18**。
- 重新验收：首页 `#heroVisual` 在滚动 400px 内位移约 50px（背景明显慢于前景文字），`#products` pin 仍稳定在 top:0 不抖；子页 dark 段光晕层相对位移翻倍（~21px）；hero 背景上移后底部无露黑缝、与下一段衔接干净；无 console error。`node --check site.js` + 首页内联脚本解析通过。
- 若以后还要再加强/减弱，直接调这些 `para()` 的 yPercent 即可。

未做：移动端真机滚动手感、reduced-motion 真机验证（代码路径已正确 guard，CSS 也隐藏了光晕层）。

### 2026-06-19 · Codex：解决方案 / 落地案例 / 关于我们条目拆独立子页面

用户要求「解决方案、落地案例和关于我们里的每一条都要有单独的子页面」。本次按当前页面实际展示的条目补齐独立 URL，并尽量避免重复复制大量 HTML：
- 新增共享详情渲染脚本：`detail-page.js`。每个详情页通过 `body data-detail="..."` 指定内容 key，正文由该脚本渲染；页面仍复用 `site.js` 的导航、页脚、FAB、语言切换和子页视差。
- 新增 6 个解决方案详情页：`solution-mall.html`、`solution-gov.html`、`solution-tourism.html`、`solution-exhibit.html`、`solution-hotel.html`、`solution-finance.html`。
- 新增 4 个落地案例详情页：`case-sino.html`、`case-fire-education.html`、`case-museum-exhibit.html`、`case-scenic-center.html`。
- 新增 6 个关于我们详情页：`about-background.html`、`about-agent.html`、`about-avatar.html`、`about-cms.html`、`about-hardware.html`、`about-mission.html`。
- `site.js` 中 mega menu / footer 的旧锚点链接已改成独立页面链接，例如 `solutions.html#mall` -> `solution-mall.html`，`cases.html#sino` -> `case-sino.html`，关于我们里的公司介绍入口 -> `about-background.html`。
- `site.js` 新增 `initOverviewDetailLinks()`：在 `solutions.html`、`cases.html`、`about.html` 的对应条目下自动追加「查看独立页面」按钮，避免大改原页面结构。

验证：
- `node --check site.js`、`node --check detail-page.js`、`node --check i18n.js` 均通过。
- 16 个新增详情页在 `http://127.0.0.1:4178/` 下均返回 `200 OK`。
- `detail-page.js` 引用的 16 个图片资源均存在。
- 本地 href 扫描通过：排除 JS 模板占位符后，未发现缺失的本地页面链接。
- 编码烟测通过：未发现 Unicode 替换字符。

未完成 / 注意：
- 新增详情页目前用现有图片占位，后续用户提供真实项目图、现场图、产品图后应替换。
- `detail-page.js` 里的新增中文文案尚未补完整 `zh-TW/en` 字典；当前页面可运行，但切换语言时这些新详情正文仍会保持简体中文。后续如要完善多语言，优先补 `detail-page.js` 中新增文案的 i18n key。
- 仍未做真实浏览器截图级视觉验收；Codex 内置浏览器在当前 Windows 沙箱里仍无法启动。

### 2026-06-19 · Codex：把视差效果铺到所有实际页面

用户要求“每个页面都要做视差效果”。本次在不改页面信息结构的前提下，把任务 A 从首页扩展到全部实际页面：
- 页面范围：`products.html`、`solutions.html`、`cases.html`、`news.html`、`about.html`、`product-huanzhen.html`、`product-cms.html`、`product-nano.html`、`product-pro.html`、`product-robo.html`。首页 `index.html` 已在上一轮单独接入，未重复初始化。
- 以上子页面 `<head>` 统一补入 Lenis / GSAP / ScrollTrigger CDN，供共享 `site.js` 使用。
- `site.js` 新增 `initPageMotion()`：仅在非首页运行；初始化 Lenis 并与 ScrollTrigger 同步；按 `prefers-reduced-motion` 做降级；为 `.page-hero` 和 `.section` 动态注入非交互式景深层；给页面主体、section 容器、产品图做轻量滚动位移；给卡片做透明度/模糊入场，不写卡片 transform，避免覆盖原有 hover 上浮。
- `page.css` 新增 Lenis 基础样式、通用 `.page-parallax-layer` 景深层、section/hero 的定位与 reduced-motion 降级样式。

验证：
- `node --check site.js`、`node --check i18n.js` 均通过。
- `page.css` 大括号平衡检查通过。
- 子页面依赖检查通过：10 个实际子页面都包含 `lenis@1.3.23` 与 `ScrollTrigger.min.js`。
- 编码烟测通过：检查未发现 `�?` 替换字符。注意：第一次批量写入时 PowerShell 默认编码曾导致页面中文异常，已从 `HEAD` 恢复页面原文后用显式 UTF-8 重新插入依赖。
- 本地 HTTP 检查：`/`、`/products.html`、`/solutions.html`、`/cases.html`、`/news.html`、`/about.html`、5 个 `product-*.html` 均返回 `200 OK`。

未完成 / 注意：
- 真实浏览器视觉验收仍未做，原因同上一条：Codex 内置浏览器在当前 Windows 沙箱中无法启动。建议后续人工重点检查子页面滚动是否过度、卡片 hover 是否仍自然、锚点跳转是否因 Lenis offset 符合导航高度。

### 2026-06-19 · Codex：接入首页 Lenis 平滑滚动与多区块景深视差

接手 Claude/Codex 交接里的任务 A 后，按用户确认的「Lenis 平滑滚动 + 全站景深视差」方向做了首页实现，未改产品矩阵结构。

本次改动：
- `index.html` 头部新增 Lenis CDN：`https://unpkg.com/lenis@1.3.23/dist/lenis.css` 和 `lenis.min.js`。
- 在首页主 GSAP 脚本中初始化 Lenis，并按 Lenis + ScrollTrigger 官方推荐方式打通：`lenis.on('scroll', ScrollTrigger.update)`、`gsap.ticker.add(time => lenis.raf(time * 1000))`、`gsap.ticker.lagSmoothing(0)`。这样现有 pinned 产品故事、案例横向 scrub、moat 视差不会和顺滑滚动脱节。
- 新增 `prefers-reduced-motion` 降级：系统开启减少动态效果时，不启用 Lenis，也不跑新增的滚动视差。
- 扩展首页多区块景深：首屏背景与文字反向轻微位移、痛点/产品逻辑/moat/应用场景/案例/联系表单等主要区块增加低幅度 `scrub` 位移；`moat` 背景层位移幅度略增强。
- 保留原有产品矩阵三张硬件卡片和 pinned scroll timeline，只做滚动手感接入，没有再次重构内容。

验证：
- `node` 解析 `index.html` 内联脚本通过：`inline scripts ok: 2`。
- `node --check site.js`、`node --check i18n.js` 均通过。
- `http://127.0.0.1:4178/` 返回 `200 OK`。

未完成 / 注意：
- 真实浏览器截图级视觉验收仍未完成。Codex 内置浏览器在当前 Windows 沙箱中仍报 `CreateProcessAsUserW failed: 5`，无法启动；建议 Claude 或用户在浏览器里重点检查：滚动是否足够顺滑、产品矩阵 pin 是否抖动、顶部导航回到首屏是否仍保持胶囊位置、移动端是否没有过度视差。
- 如果用户觉得“视差感还不够像 custo.io”，下一步优先调 `para(...)` 的 yPercent / scrub 数值，不要先改产品矩阵结构。

### 2026-06-19 · Codex：验收并收口产品独立子页任务 B

接手 Claude 未提交的任务 B 改动后完成静态验收和小修：

- 保留并验收 5 个新增产品页：`product-huanzhen.html`、`product-cms.html`、`product-nano.html`、`product-pro.html`、`product-robo.html`。
- `products.html` 已作为产品总览页，软件 / 硬件卡片都跳到对应独立页。
- `site.js` 中产品 mega menu 和页脚产品链接已指向 `product-*.html`，未发现旧 `products.html#nano/#pro/#robo/#huanzhen/#cms` 残留。
- 修复 `page.css` 末尾一段重复响应式规则和多余 `}`，并确认 CSS 大括号平衡。
- 静态验收：`node --check site.js`、`node --check i18n.js` 通过；6 个产品相关页面 + `site.js/page.css/i18n.js` 在 `http://127.0.0.1:4178/` 下均返回 `200 OK`；产品页正文 i18n 扫描 `missingCount=0`；内部本地 href 和图片资源均存在。

未完成：

- 真实浏览器视觉验收仍未做。本地没有 Playwright 包，Codex 内置浏览器此前在 Windows 沙箱下不可用；下一棒如有浏览器能力，建议再人工检查 products 总览、5 个子页、mega menu hover 和语言切换。

### 2026-06-19 · Claude 交接（任务 B 框架已做完代码，未验收未提交；任务 A 已定方案未动手）

用户额度用尽，让 Codex 接力。**本轮所有改动都还在工作区，未 commit、未 push，也未做浏览器视觉验收。** 下一棒请先验收再提交。

#### 任务 A（视差）——已定方案，未写任何代码

- 用户本轮明确说「截图不用发了，你来做视差」，并通过选项确认方案：**Lenis 平滑滚动 + 全站多层景深视差**（不是只首屏、也不是只加 scrub 不加平滑滚动）。
- 即：引入 Lenis 接管滚轮做丝滑惯性滚动，并在首屏 / moat / 产品矩阵等多区块加 `data-depth` 多层景深（背景慢、前景快），对齐 custo.io + cayenne 两个参考站的共同手感。
- **关键坑（务必处理）**：首页 `index.html` 已有一套 GSAP ScrollTrigger（首屏/moat 的 `scrub` 视差、`#products` 的 **pinned** 产品故事 timeline、`#cases` 横向 scrub）。接 Lenis 必须用 `lenis.on('scroll', ScrollTrigger.update)` + `gsap.ticker.add(t => lenis.raf(t*1000))` + `gsap.ticker.lagSmoothing(0)` 打通，否则 pin 和 scrub 会错位/抖动。务必保留 `prefers-reduced-motion` 降级（reduced 时不启用 Lenis）。现有 GSAP CDN 在 `index.html:13-14`，GSAP 主脚本块在 `index.html` 约 1645-1750 行。
- 子页面（products / product-* 等）目前没有 GSAP，如要给子页也加视差需另引 CDN；建议先把首页做好确认手感，再决定是否铺到子页。

#### 任务 B（产品矩阵拆独立子页）——框架已做完，待验收

已完成（**未验收/未提交**）：

- **新增 5 个独立产品子页**（套用统一框架模板，含 `#site-nav`/`#site-footer`/`#site-fab` + 引 fonts/tailwind/lucide/i18n.js/page.css/site.css + 末尾 site.js）：
  - `product-huanzhen.html`（软件·幻真）、`product-cms.html`（软件·幻真CMS）
  - `product-nano.html`、`product-pro.html`、`product-robo.html`（硬件）
  - 每页结构：page-hero（含「联系商务」+「返回产品矩阵」按钮）→ 产品总览(product-card)→ 核心能力(feature-grid)→ 适用场景/点位(grid-3) 或 多端部署 → 规格/模块(dark + spec-list)→ 关联产品(related-grid)。图先用 `assets/avatar-*.png` 占位（用户说素材后补）。
- **`products.html` 改为产品总览页**：软件段(dark, 2 张 overview-card)+ 硬件段(soft, 3 张 overview-card)，每张卡片点进对应 `product-*.html`，底部保留 metric-row。
- **`page.css` 末尾新增一组组件样式**：`.btn/.btn-primary/.btn-ghost`、`.hero-actions`、`.feature-grid/.feature-card/.feature-ico`、`.spec-list/.spec-row`、`.related-grid/.related-card`、`.overview-grid/.overview-card` 及其 1020px 响应式收拢。
- **`site.js` 已改链接**：mega menu 里 5 个产品锚点 `products.html#huanzhen/#cms/#nano/#pro/#robo` → 各自独立页 `product-*.html`；页脚「产品」列的硬件/软件链接也改为 `product-nano.html / product-huanzhen.html / product-cms.html`（「产品矩阵」仍指向 `products.html` 总览）。mega menu 右侧预览卡（preview-*）和 `data-preview` 逻辑没动，仍正常。
- **`i18n.js` 已补全翻译**：末尾追加两个 `Object.assign` 块（zh-TW + en），共补 138 条新页面文案。用脚本扫描 6 个产品页（products + 5 子页），现仅剩 6 个 `<title>` 字符串「未翻译」——这是预期的，因为 site.js 的 i18n walker 只遍历 `document.body`，`<head>` 里的 `<title>` 本来就不翻译。术语已对齐现有字典：数字人→數位人、智能→智慧、营销→行銷、数据→資料、运营→營運、交互→互動、超写实克隆→超寫實複製/Hyper-Real Cloning 等。
- 已校验：`node --check i18n.js` 通过。`node --check site.js` 我还没跑完就被打断（改动只是替换了几个 href 字符串，风险极低，但下一棒最好补跑一次确认）。

下一棒（Codex）建议顺序：
1. `node --check site.js` 补确认；启动本地服务，**浏览器验收任务 B**：products.html 总览卡片能点进 5 个子页、子页排版正常、mega menu/页脚链接都跳新页、**切英文/繁体时 5 个子页正文不残留简体**（重点看 hero、spec-list、feature-card）。
2. 验收 OK 后 commit & push（任务 B 这批：products.html、product-*.html ×5、page.css、site.js、i18n.js）。
3. 再开始任务 A（按上面「任务 A」方案做 Lenis + 景深，注意 ScrollTrigger 打通那段坑）。

### 2026-06-18 · Claude 接手（仅梳理，未改功能）

本次主要是接手梳理 + 处理用户新指派的两个任务（任务 A 视差 / 任务 B 产品拆页，见顶部）。已做：

- 通读 HANDOFF，确认 Codex 已在 `024d1f7` 完成全站导航/页脚/i18n 统一（`site.js` 注入式），6 页共用。
- 读了 `products.html`（103 行）现状：软件段 `#huanzhen`/`#cms` + 硬件段 `#nano`/`#pro`/`#robo` 全在一页，这是任务 B 要拆的。
- **任务 A 卡在「看不到参考站」**：Claude-in-Chrome 能连上，但 `custo.io` 和 `cayenneblackedition.com` 两个域名都被 `navigate` 策略拦截（`Navigation to this domain is not allowed`）；WebFetch 取不到 JS 滚动行为。详见顶部任务 A 的「最大障碍」与可选解法。
- 本次**没有改任何代码**（除本 HANDOFF）。`git` 没有新功能提交。

下一棒（无论新开的 Claude 会话还是 Codex）：先解决任务 A 的「看到参考站」问题，或直接先做任务 B（产品拆页框架，不依赖参考站）。



### 2026-06-18 · Codex：Parallax.js 尝试已撤回，交给 Claude 继续

用户提出希望应用 Parallax.js 时差效果。Codex 曾短暂尝试在首屏 `#heroVisual` 上接入 `parallax.min.js`，把背景、遮罩和光晕拆成 `data-depth` 图层；随后用户要求撤回并交给 Claude 做。

当前状态：

- `index.html` 已撤回 Parallax.js CDN、`#heroParallaxScene` DOM、相关 CSS 和初始化脚本。
- 首页首屏恢复为原来的静态 `StartRoom_Post.0180.png` 背景 + CSS 遮罩。
- 产品矩阵没有再改动。

给 Claude 的建议：

- 如果继续做 Parallax.js，建议先和用户确认作用范围：首屏背景、导航浮窗、卡片/装饰层，还是全页面滚动视差。
- 不要改现有“产品矩阵”结构；用户已明确说没让改这里。
- 可优先只给首屏背景和装饰层加 Parallax.js，并保留 `prefers-reduced-motion` fallback。

### 2026-06-18 · Codex：撤回首页产品矩阵重构

根据用户反馈，“产品矩阵”区块不是本轮要改的范围，已撤回上一轮对首页 `#products` 的结构性重构：

- `index.html`：首页产品矩阵恢复为上一版三张硬件卡片布局（Nano / Pro / Robo）及对应的轻量 pinned scroll 卡片动画。
- `index.html`：保留用户明确要求的联系表单调整：姓名 / 联系电话两列，邮箱地址单独一行，底部协议提示删除。
- `i18n.js`：删除上一轮产品矩阵重构新增但现已不用的文案翻译；保留邮箱字段及 placeholder 翻译。

后续如果继续做 `https://custo.io/` 那类滚动效果，应优先另起一个新的首页区块或改全局滚动节奏，不要再擅自重构现有“产品矩阵”内容。

### 2026-06-18 · Codex：联系表单排版 + 产品矩阵滚动重构

根据用户反馈继续调整：

- `index.html` 联系商务表单：姓名 / 联系电话改为桌面端两列，邮箱地址单独一行，避免三项挤在同一行；删除“点击提交即代表您同意我们的《隐私协议》与《服务条款》”提示。
- `index.html` 产品矩阵区：上一版只是 pin 住三张卡片，滚动体感不明显；本次改为更接近 `https://custo.io/` 的 sticky scrollytelling 结构：左侧是 3 段产品叙事（幻真、幻真CMS、Nano/Pro/Robo），右侧大视觉层随滚动切换，底部进度条同步高亮。
- `i18n.js`：删除已移除协议提示的翻译，并补齐新产品矩阵区简体文案对应的繁体 / 英文翻译。

验证：

- `node --check i18n.js` 通过。
- 首页 2 段内联脚本均可解析。
- `http://127.0.0.1:4178/` 返回 `200 OK`。
- 尝试用内置浏览器视觉检查仍失败，错误仍是 Windows 沙箱 `CreateProcessAsUserW failed: 5`，建议下一棒人工在真实浏览器里滚动验收这一段。

### 2026-06-18 · Codex：产品顺序 / 联系邮箱 / 首页滚动叙事

根据用户最新反馈完成三项收口：

- `site.js`：产品矩阵 mega menu 内部顺序改为 **软件在上、硬件在下**；默认右侧预览从 Nano 改为“幻真”软件，避免用户悬停前默认内容仍偏硬件。
- `products.html`：产品页正文同步调整顺序，首屏后先展示“软件：幻真与幻真CMS”，再进入“硬件：三种终端形态”与 Nano / Pro / Robo 详情。
- `index.html`：联系商务顾问表单新增“邮箱地址”输入框，首行在桌面端变为姓名 / 电话 / 邮箱三列，移动端单列堆叠。
- `i18n.js`：补充“邮箱地址”及相关 placeholder 的繁体 / 英文翻译。
- `index.html`：参考 `https://custo.io/` 的长页面产品叙事节奏，在首页 `#products` 段新增 GSAP + ScrollTrigger 桌面端 pinned scroll progression：滚到产品矩阵时短暂固定，三张产品卡片随滚动推进进入并轻微上浮；移动端不 pin，保留普通滚动。

注意事项：

- 产品矩阵卡片不再使用旧 `.reveal` 入场动画，避免旧动画写入 `transform` 与新的滚动 CSS 变量冲突。
- 本轮只增强首页产品矩阵段的滚动观感，没有把整站做成整页滚动或强制平滑滚轮，避免影响可读性和移动端性能。
- 仍建议下一棒在真实浏览器里手动滚动验收：重点看 `#products` pin 段是否过长、是否遮挡固定导航、以及低性能机器上的顺滑度。

### 2026-06-18 · Codex：产品矩阵拆分硬件 / 软件

根据用户最新要求，产品矩阵已从单一“终端形态”改为两层结构：

- **硬件**：幻真 Nano、幻真 Pro、幻真 Robo。三者仍作为线下触点和空间呈现终端。
- **软件**：幻真、幻真CMS。幻真是 AI 虚拟员工软件本体，幻真CMS 是知识库、话术、内容发布、设备和运营数据的管理后台。

具体改动：

- `products.html`：首屏文案改为“硬件终端 + 软件平台”，新增“硬件：三种终端形态”说明段，并把原底部软件概述升级为“软件：幻真与幻真CMS”双卡片。
- `site.js`：产品矩阵 mega menu 增加“硬件 / 软件”分组，新增 `products.html#huanzhen` 和 `products.html#cms` 入口；页脚产品链接同步改为硬件与软件入口。
- `site.css`：新增 `.mega-section-label`，并补 `huanzhen/cms` 两个预览卡 hover 规则。
- `i18n.js`：补齐新增产品页和导航浮窗文案的繁体/英文翻译。

验证：

- `node --check site.js`、`node --check i18n.js` 通过。
- 新增文案 i18n 缺失扫描为 `missing=0`。
- `products.html`、`site.js`、`site.css`、`i18n.js` 在 `http://127.0.0.1:4178/` 下均返回 `200 OK`。

### 2026-06-18 · Codex 接手：统一全站导航 / 页脚 / i18n

完成 Claude 留给 Codex 的「方案 A」收口：

- 新增并接入共享 `site.css` / `site.js`：由 `site.js` 统一注入顶部导航、mega menu、移动端汉堡菜单、页脚和右下 FAB；首页与 5 个子页面都改为使用 `#site-nav` / `#site-footer` / `#site-fab` 占位。
- `index.html` 已移除重复的导航 DOM、页脚 DOM、FAB DOM，以及旧的内联导航滚动、FAB、汉堡和 i18n 脚本；首页保留自己的 GSAP、logo cloud、交互区脚本。
- `products.html` / `solutions.html` / `cases.html` / `news.html` / `about.html` 已统一引入 `i18n.js`、`page.css`、`site.css`、`site.js`，并移除旧 `.navbar` / `.footer` / 单页 `lucide.createIcons()`。
- `i18n.js` 追加了子页面正文和共享导航 hover 预览文案的 `zh-TW` / `en` 覆盖项。用脚本扫描过 5 个子页面正文和 `site.js` 注入文本，缺失项为 0。
- 已提交并推送：`024d1f7 Unify site navigation footer and i18n`（远端 `main` 已更新）。

验证：

- `node --check site.js`、`node --check i18n.js` 均通过。
- `http://127.0.0.1:4178/`、`products.html`、`solutions.html`、`cases.html`、`news.html`、`about.html`、`site.css`、`site.js`、`i18n.js` 均返回 `200 OK`。
- 搜索确认 6 个页面不再残留 `<nav class="navbar">`、`<footer class="footer">`、旧 `lucide.createIcons();`。

注意：

- `index.html` 里仍保留一批旧导航/页脚/FAB 的内联 CSS，当前已被 `site.css` 覆盖且 DOM 不再使用；后续可做一次纯清理，但本次为了降低首屏回归风险没有继续删。
- `page.css` 也仍有旧 `.navbar` / `.footer` 样式，当前无 DOM 使用；后续可清理。
- 内置浏览器自动验证在当前 Windows 沙箱里启动失败（`CreateProcessAsUserW failed: 5`），所以本次没有截图级视觉验收；建议后续人工或 Claude 再在浏览器里点一次语言切换和移动端汉堡。
- `news.html` 仍是占位型新闻页，后续需要真实新闻标题、日期、媒体链接和现场图。

### 2026-06-18 · Claude 接手复盘（暂未改功能）

额度恢复后接回项目。先通读了本文档并核对了真实状态，结论：

- **Git 状态**：Codex 这一轮的所有改动（`index.html` 改动 + 新增 `products/solutions/cases/news/about.html`、`page.css`、`assets/logo.svg`、`assets/logo-dark.svg`、`HANDOFF.md`）**全部未提交**。最后一个 commit 仍是我的 `65185a8 Remove stray pdf_text.txt`，远端 GitHub 上也还没有这些。**没有任何工作丢失，但也都没入库。**
- **`site.css` / `site.js`**：是我额度用光前没做完的「把首页内联 CSS/JS 抽到外部文件」的半成品。`index.html` 没引用它们，Codex 也没用。**当前是死文件**，后续要么接上、要么删掉，先留着不影响运行。
- **运行验证**：首页无 console error，`i18n.js`(中繁英) 与 GSAP 都正常加载。

**实测到的质量问题（待修）**：
1. **顶部导航主菜单在 ≤~1024px 宽度下整体隐藏**。实测 962px 时 5 个 `.nav-top`(首页/产品矩阵/解决方案/落地案例/关于我们) 的 `offsetWidth` 都是 0，只剩 logo + 地球 + 联系商务。等于新导航在很多笔记本宽度下看不见，需要把断点放宽或重排。
2. **首屏占位图 `StartRoom_Post.0180.png` 裁切很难看**（人物没头、构图怪）。Codex 已注明等用户给视频替换，但在此之前首屏观感差。
3. **子页面未接入 i18n**，切英文/繁体时子页仍是简体。
4. `news.html` 是纯占位。

**用户授权**：用户回复「你来定，全面过一遍」，即放手让我按判断把整站质量从头过一遍。

#### 已完成 · 导航修复与打磨（index.html）

1. **修复导航在窄屏整体隐藏**：原 `<div class="hidden lg:flex nav-menu">` 在 <1024px 下整条菜单消失。改为保留桌面菜单（lg+），并**新增汉堡菜单**覆盖 <1024px：
   - 右侧新增 `#navHamburger`（`lg:hidden`），桌面 `联系商务` 按钮改为 `hidden lg:inline-flex`（窄屏隐藏，避免挤出视口）。
   - 新增移动端面板 `#navMobile`（`.nav-mobile` / `.nav-mobile.open`，CSS 在 `.nav-caret` 规则下方），点击汉堡展开，含 5 个主项 + 新闻动态 + 联系商务 CTA；点击空白或链接自动收起。
   - JS 在「Floating action button」段落后新增 hamburger toggle IIFE。
   - 实测 962px：汉堡显示、桌面菜单隐藏、无横向溢出、面板正常展开。
2. **桌面导航压紧**：`.nav-menu` gap 10→4，`.nav-top` padding `0 16`→`0 12`、gap 7→6，避免桌面下偏挤。
3. **补 i18n**：`i18n.js` 加了 `解决方案 / 关于我们 / 新闻动态`（中/繁/英）以及首页副标题（Codex 新写的那句）。现导航三语一致：Home / Product Line / Solutions / Cases / About。

#### 已完成 · 首屏占位图裁切

`.hero-media` / `.hero-media img` 的 `object-position` 由 `center right` 改为 `72% 12%`，现在首屏人物露脸+上半身，不再「没头」。等用户给视频后按本文档底部规格替换即可。

#### 已提交并推送

以上导航 + 首屏改动 + Codex 的多页结构，已一起 commit & push：`7c5da46 Multi-page restructure (nav/subpages) + nav & hero fixes`（远端 GitHub 已更新）。`site.css`/`site.js`/`.claude/settings.local.json` 未纳入提交，仍是本地未跟踪。

#### ⭐ 下一个最该做的：统一所有页面的导航/页脚/i18n（关键质量问题）

**现状问题**：`index.html`（首页）和 5 个子页面是两套独立实现：
- 首页导航 = `.site-nav-shell`（深色/浅色切换 + 汉堡 + 语言切换 + 完整 i18n 脚本），样式在 index.html 内联。
- 子页面导航 = `.navbar`（`page.css` 里，较简版），**没有汉堡、没有语言切换、没引 `i18n.js`、没有 i18n 脚本** → 子页切语言完全无效，且与首页观感不一致。

**推荐做法（二选一）**：
- **方案 A（推荐，彻底）**：做一套共享头/尾。把首页那套「nav + footer + fab + 运行时脚本(含 i18n)」抽成 `site.js`（注入到每页的 `#site-nav` / `#site-footer` 占位）+ `site.css`（共享样式）。每个页面（含 index.html）都改成引用它们。这样所有页面 nav/footer/i18n 完全一致、只维护一处。注意：我之前已经抽了半成品 `site.css`(493行) / `site.js`(578行)，但里面的 nav 是更早的设计，需要按现在 Codex 这版（`.site-nav-shell` + mega menu + 汉堡）重写后再用，别直接套旧的。
- **方案 B（省事）**：把首页的整段 nav/footer/fab/i18n 脚本复制进每个子页面，并给子页 `<head>` 引 `i18n.js`。缺点是 6 份重复、以后改一处要改六处。

无论 A/B，都要把子页面正文文案 key 补进 `i18n.js`（中/繁/英），否则英文/繁体下子页正文还是简体。

#### 其它待办

- **mega menu 右侧预览文案** 未 i18n。
- `news.html` 还是占位，需要真实新闻条目（标题/日期/媒体/链接/图）。
- 子页面整体内容与响应式还要再精修。
- `site.css` / `site.js`：要么按方案 A 重写后接上，要么删掉，别一直挂着。

---


## 项目现状

这是一个无构建流程的静态官网项目，核心页面直接由 HTML/CSS/JS 驱动。

主要文件：

- `index.html`：首页主文件，当前仍包含大量内联 CSS 和 JS，是首页的主要实现入口。
- `i18n.js`：中繁英多语言字典。
- `page.css`：本次新增，供新增子页面共用的基础样式。
- `products.html`：本次新增，产品矩阵页。
- `solutions.html`：本次新增，解决方案页。
- `cases.html`：本次新增，落地案例页。
- `news.html`：本次新增，新闻动态页。
- `about.html`：本次新增，关于我们页。
- `assets/`：logo 和 avatar 素材。
- `logo_cloud/`：客户 logo 跑马灯素材和 `manifest.json`。

注意：接手时工作区里已有未跟踪文件 `site.css`、`site.js`，看起来像 Claude Code 尝试从 `index.html` 抽离出来的样式/脚本，但当前 `index.html` 没有引用它们。本次没有使用、覆盖或删除这两个文件。

## 本次 Codex 已完成的改动

### 1. 顶部导航改版

原首页导航是锚点式：

- 首页
- 行业痛点
- 产品逻辑
- 核心优势
- 应用场景
- 落地案例

已改为用户要求的页面级导航：

- 首页
- 产品矩阵
- 解决方案
- 落地案例
- 关于我们

导航对应跳转：

- `产品矩阵` -> `products.html`
- `解决方案` -> `solutions.html`
- `落地案例` -> `cases.html`
- `关于我们` -> `about.html`
- 关于我们下拉里包含 `新闻动态` -> `news.html`

### 2. 导航 hover 浮窗改版

参考用户给的 Twenty 导航截图，首页导航下拉已从简单列表改成“两栏 mega menu”：

- 左侧：可 hover 的条目列表。
- 右侧：对应条目的简介预览区域。
- 通过 CSS `:has()` 实现 hover 切换，无额外 JS。

目前已有右侧预览的导航组：

- 产品矩阵：幻真 Nano / 幻真 Pro / 幻真 Robo。
- 解决方案：商业综合体 / 政务公共服务 / 文旅景区 / 展厅导览 / 酒店机场 / 银行金融。
- 落地案例：信和集团·中港城 / 文旅与公共服务。
- 关于我们：公司介绍 / 新闻动态 / 联系我们。

### 3. 导航首屏视觉适配

由于首页首屏现在是深色媒体背景，导航默认状态已改为深色半透明玻璃效果：

- 默认：深色半透明、白色文字，适配首屏。
- 滚动后：切换为浅色背景和深色文字，适配下面的白色内容区。
- 后续按用户截图继续调整过宽度与对齐：桌面端 `#navbar` 左侧 padding 为 `36px`，与首屏 slogan 左侧对齐；右侧 padding 为 `26px`，与右下悬浮联系球右边界对齐。首页导航外框已移除 `max-w-[1760px] mx-auto` 居中限制，改为 `w-full max-w-none mx-0`。
- 导航 logo 已由 `assets/logo.png` 替换为用户新增的 `assets/logo.svg`。另外新增 `assets/logo-dark.svg`，只把文字部分 `2077 . i` 改为深色，A 的品牌渐变保持不变。首页导航使用双层 logo：深色首屏显示原始白色 SVG，滚动到浅色内容区后切换为 `logo-dark.svg`；子页面白底导航也直接使用 `logo-dark.svg`。
- 后续按用户要求缩小过首页导航 logo：`.nav-logo-mark` 从 `226px × 32px` 调为 `190px × 27px`。导航外框圆角已改为胶囊形：`.site-nav-shell { border-radius: 9999px; }`。
- 修复过一个导航吸顶 bug：原滚动脚本在回到顶部时会 `navbar.classList.remove('py-4')`，导致导航贴到视口顶部；现在滚动脚本只切换 `.nav-scrolled`，不再改导航 padding。

相关 CSS 在 `index.html` 的 `.site-nav-shell`、`.site-nav-shell.nav-scrolled`、`.nav-top` 附近。

### 4. 首页首屏改版

用户要求参考 PIO 首屏，不要复杂的产品舞台和信息堆叠。

当前首页首屏已改为：

- 全屏媒体背景。
- 左下方大 slogan。
- 短描述。
- 单个 CTA：`联系商务`，颜色与导航栏联系商务按钮一致，使用品牌紫粉渐变。
- 右下角向下滚动提示。

当前 slogan 已按用户要求恢复为原文：

> 给你的商业空间，配一位 7×24 在岗的 AI 虚拟员工

当前背景暂时使用已有图片：

- `StartRoom_Post.0180.png`

后续建议替换为用户提供的视频素材。

### 5. 首屏文案位置调整

用户反馈文案位置应更接近参考案例，目前已将文本从居中偏上改到左下：

- `.hero-pio` 改为 `align-items: flex-end`
- `.hero-pio-wrap` 取消 `max-width: 1280px` 居中限制
- `.hero-pio-wrap` 增加 `padding-bottom: 104px`

这样文本更接近 PIO 截图里的左下布局。

### 6. 新增子页面

新增了 5 个静态子页面和 1 个共用 CSS：

- `products.html`
- `solutions.html`
- `cases.html`
- `news.html`
- `about.html`
- `page.css`

这些页面目前是信息架构版，内容已能支撑导航跳转和基础展示，但还不是最终精修版。

#### `products.html`

包含：

- 幻真 Nano
- 幻真 Pro
- 幻真 Robo
- 线上渠道能力说明

#### `solutions.html`

商业综合体已放在首位。包含：

- 商业综合体
- 政务公共服务
- 文旅景区
- 展厅导览
- 酒店机场
- 银行金融

#### `about.html`

已加入用户要求的信息：

- 2077.AI 前身是新浪爱问。
- 从新浪爱问的知识问答背景延展到 AI Agent 虚拟员工。
- 强调 Agent、数字人、CMS、终端硬件全栈自研。

#### `cases.html`

包含：

- 信和集团·中港城
- 文旅与公共服务
- 客户与生态合作说明

#### `news.html`

目前是占位型新闻动态页，建议后续补真实新闻标题、日期、媒体链接和现场照片。

## 本地服务

当前本地服务通过 Python 静态服务器启动：

```powershell
Start-Process -FilePath 'C:\Users\iKun\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe' -ArgumentList '-m','http.server','4178','--bind','127.0.0.1' -WorkingDirectory 'E:\Claude_Projects\2077landingpage_demo' -WindowStyle Hidden -PassThru
```

已验证以下地址返回 `200 OK`：

- `http://localhost:4178/`
- `http://localhost:4178/products.html`
- `http://localhost:4178/solutions.html`
- `http://localhost:4178/cases.html`
- `http://localhost:4178/news.html`
- `http://localhost:4178/about.html`
- `http://localhost:4178/page.css`

## 首屏视频素材需求

后续如果用户提供首屏动图/视频，建议规格：

- 格式：优先 `MP4`，H.264 编码，静音，循环自然。
- 备选：`WebM`。
- 尺寸：最低 `1920x1080`，推荐 `2560x1440` 或 `3840x2160`。
- 时长：`8-15 秒`。
- 文件大小：建议控制在 `15-25MB` 内。
- 构图：主体偏中间或偏右，左侧 35%-45% 留给标题文字。
- 色调：偏深、科技、空间感强，避免画面自带大段文字。
- Poster：建议额外提供同画面的 `JPG/WebP`，最低 `1920x1080`。

建议文件名：

- `assets/hero-loop.mp4`
- `assets/hero-poster.jpg`

接入方式建议：

```html
<video autoplay muted loop playsinline poster="assets/hero-poster.jpg">
    <source src="assets/hero-loop.mp4" type="video/mp4">
</video>
```

当前为了避免视频文件不存在导致 404，首页首屏暂时使用 `<img src="StartRoom_Post.0180.png">` 占位。

## 后续建议

1. 首页首屏需要换成真实视频素材。现在图片只是临时占位。
2. 新增子页面目前是内容框架，后续应补真实产品图、案例图、新闻素材和更精细的响应式检查。
3. 首页 `index.html` 仍然很大，长期建议把 CSS/JS 稳定抽离到独立文件，但不要直接使用未确认的 `site.css/site.js`，需要先 diff 和验证。
4. 多语言 `i18n.js` 目前只覆盖原首页大量文本，新增页面暂未接入 i18n。
5. 首页导航 mega menu 使用 CSS `:has()`，现代浏览器支持较好；如果要兼容更老浏览器，可以改成 JS hover 状态。
6. 当前 logo cloud 的 `manifest.json` 在终端里看到过编码异常的文件名，浏览器实际表现需要继续检查。

## 当前 Git 工作区提示

本次修改/新增的主要文件：

- 修改：`index.html`
- 新增：`page.css`
- 新增：`products.html`
- 新增：`solutions.html`
- 新增：`cases.html`
- 新增：`news.html`
- 新增：`about.html`
- 新增：`HANDOFF.md`

接手前已存在但未处理的未跟踪文件：

- `.claude/settings.local.json`
- `site.css`
- `site.js`

不要误删这些文件，除非用户明确要求清理。

## 2026-06-24 Codex：第五点报告切换修复与 Why 首卡改版

### 1. 服务场景第五点首次切换重叠修复

修改文件：`index.html`

- 为 `data-visual="5"` 单独取消状态容器的缩放位移，只保留透明度切换，避免报告卡片首次进入时同时继承父级和自身 transform 动画。
- 从 `animateState()` 的 GSAP 入场目标中移除 `.report-metric`、`.report-panel` 和 `.report-insight`。这些元素属于多张绝对定位报告卡片，统一执行淡入会短暂把所有后层内容同时显示出来。
- 后层报告卡片的指标区、列表和面板保持低透明度，确保前后层级稳定且主报告始终清晰。
- 桌面端和移动端均已删除“点击切换报告”提示文字；报告卡片本身仍可点击切换。

验证结果：

- 首次进入第五点时，四张报告直接按 `slot 0-3` 的既定位置和透明度显示。
- 未发现 GSAP 写入的残留内联透明度。
- “点击切换报告”节点数量为 `0`。

### 2. Why 2077.AI 第一张卡片改版

参考：`D:/Downloads/runoob-test (4).html`

- 将原来的简单堆叠动画改为三段式系统架构图：
  - 左侧：大脑决策层、平台管理层、渲染交互层、终端硬件层。
  - 中部：四条数据路径汇流到统一系统核心。
  - 右侧：`4 in 1 / System Ready` 状态环。
- 增加模块依次锁定、数据流沿路径汇聚、核心状态点亮的循环动画。
- 桌面端保持横向架构；`720px` 以下隐藏复杂数据连线，改为模块列表和状态环纵向排列。
- 已检查页面无横向溢出。

### 本轮验证

- `node --check i18n.js`
- `node --check site.js`
- 首页 2 段内联脚本均可解析
- CSS 花括号数量一致
- `git diff --check`
- 浏览器实测 `http://127.0.0.1:4178/#pain` 与 `#moat`

## 2026-06-24 Codex：Why 首卡连线对齐与流光

- 将中间数据总线固定为与四个模块组一致的 `256px` 高度，四条线路起点现在精确对应四个模块的垂直中心。
- 模块右边缘与总线左边缘无间隙；汇流线末端增加到 `4 in 1` 状态环的短连接。
- 连线高亮改为短光束沿路径流动，不再整条线同时点亮。
- 状态环增加半圆流光旋转，并与汇流动画衔接。
- 在系统开启“减少动态效果”时保留时长更慢的核心流光，其他装饰动画仍按原规则关闭。
- 浏览器测得四个模块中心与线路起点坐标完全一致，页面无横向溢出。

## 2026-06-24 Codex：现场声学卡片与白色流光

- 参考 `D:/Downloads/runoob-test (5).html` 重做 Why 2077.AI 第三张“为真实现场设计”卡片。
- 新视觉包含顶部十麦克风阵列、环境噪声节点、声学护罩、中心目标人声波形和三个人物声源。
- 动画流程表现环境噪声活跃、麦克风阵列启动、旁侧噪声压制、中心人声被提取和锁定。
- 第一张卡片的四条底线改为品牌紫色常亮，流光改为白色短光束。
- 汇流出口到 `4 in 1` 圆环之间使用紫色常亮连接，并增加白色流光，几何上已与圆环左边缘精确相接。
- 桌面浏览器验证无横向溢出；“减少动态效果”环境下使用更慢的核心动画。

## 2026-06-24 Codex：声学卡片空间与连接线二次修正

- Why 网格第二行高度由 `320px` 增加到 `380px`，第三张声学卡片不再挤压内容。
- 声学卡片文字与演示区增加 `22px` 间距，演示区域高度提高到 `198px`。
- 修正连接线的垂直轴线：此前状态区包含下方说明文字，导致圆环连线比汇流点高约 `27px`。
- 圆环组下移后，汇流中心、连接线和圆环中心处于同一水平线。
- 连接线左端与数据总线重叠 `2px`，右端与圆环重叠 `2px`，避免抗锯齿产生视觉断口。
- 移动端隐藏连接伪元素，避免总线隐藏后残留短线。

## 2026-07-14 Codex：首页产品矩阵、落地案例、交付运维与 Logo Cloud

### 1. 产品矩阵：线上数字客服视觉重做

修改文件：`index.html`、`product-matrix.css`、`i18n.js`

新增资产：`assets/avatar-1_half.png`、`assets/avatar-1_half-clean.png`

- 将“线上数字客服”左侧原有的虚化人物替换为半身虚拟人主体。
- 在人物周围增加 Web、APP、小程序、幻真 CMS 四个液态玻璃渠道浮层。
- Web 加载条、小程序状态点、APP 消息条和 CMS 同步条均有独立循环动画。
- 文案由“超写实 3D 形象”改为“写实 3D/2D 形象”。
- 清理人物素材边缘并使用渐隐遮罩，使透明人物自然融入产品矩阵背景。
- 补齐繁体中文和英文翻译，并处理移动端尺寸与减少动态效果模式。

### 2. 首页落地案例模块

新增文件：`cases-showcase.css`

修改文件：`index.html`、`i18n.js`

- 删除旧的“应用场景”和“行业落地”首页模块。
- 在产品矩阵后新增深色 Sticky Stack 落地案例区。
- 当前包含四个真实服务方向：
  - 信和集团 · 中港城
  - 天津消防教育基地
  - 博物馆 / 展馆
  - 景区游客中心
- 每个案例包含现场挑战、落地方案、关键结果和独立详情页入口。
- 桌面端使用粘性叠放，平板与手机端自动切换为普通纵向卡片，避免移动端滚动负担。
- “查看全部案例”按钮已放在模块主文案下方。

### 3. 售后运维 / 全流程交付模块

新增文件：`aftercare.css`、`aftercare.js`

修改文件：`index.html`、`i18n.js`

- 在落地案例后新增“从需求梳理到持续运营，全程负责”模块。
- 六个阶段为：需求梳理、现场勘测、AI 配置、设备部署、培训验收、持续运营。
- 使用统一交付工作台，而不是六张独立悬浮卡；桌面端六格等高，移动端单列堆叠。
- 阶段进度线会跟随悬停高亮，离开后回到“持续运营”。
- 增加“一个团队 / 7×24 / 持续迭代”三项服务保障，以及持续在线状态动画。
- 已补齐简体中文、繁体中文和英文文案。

### 4. 三轨 Logo Cloud

新增文件：`logo-cloud.css`、`logo-cloud.js`

修改文件：`index.html`、`i18n.js`、`logo_cloud/manifest.json`

- 删除旧的“量化收益 / 看得见的降本增效”模块。
- 在售后运维后新增三轨交错 Logo Cloud，三行采用不同方向和速度循环滚动。
- 悬停当前轨道会暂停；Logo 默认使用保留细节的反相灰阶，悬停恢复原品牌色。
- 修复了旧纯白滤镜将不透明背景 Logo 压成色块的问题。
- 中文标题“从科技巨头到实体标杆，都在选择 2077.AI”始终保持单行，并随视口动态缩放；英文保留自然换行。
- `logo-cloud.js` 优先读取 `logo_cloud/` 的服务器目录列表，开发环境中新增文件后刷新即可出现。
- 图片 URL 每次加载都会附带时间版本参数；替换同名 Logo 后刷新即可绕过浏览器缓存。
- 静态托管不提供目录列表时，自动回退到 `logo_cloud/manifest.json`。
- 本次提交前已将 manifest 与目录中的 34 个 Logo 完整同步，包括用户本轮重命名、替换和删除的资源。

### 5. 本轮验证

- `node --check i18n.js`
- `node --check aftercare.js`
- `node --check logo-cloud.js`
- `logo_cloud/manifest.json` JSON 解析和目录一致性检查
- `git diff --check`
- 浏览器实测桌面端 `1440px`、平板 `768px`、手机 `390px`
- 三轨均正常移动，悬停暂停有效，34 个 Logo 均被读取，无横向溢出
- 简体中文 Logo Cloud 标题在上述三个宽度下均为单行

### 6. 接手注意事项

- 本地预览仍运行于 `http://127.0.0.1:4178/`。
- `logo_cloud/` 新增或替换同名图片后，本地刷新即可生效。
- 若部署平台不允许浏览器读取目录列表，需要在新增或删除 Logo 时同步更新 `logo_cloud/manifest.json`。
- `.claude/launch.json` 的本地端口改动、`.agents/`、`.claude/skills/` 与 `skills-lock.json` 属于本机工具配置，不应跟随本次官网代码提交。

## 2026-07-15 Codex：行业与媒体认可、新闻动态及产品命名

### 1. 行业与媒体认可模块

新增文件：`recognition.css`

修改文件：`index.html`、`i18n.js`

- 删除首页旧的“实力与认可”模块，在 Logo Cloud 后新增深色“被行业与主流媒体共同认可”模块。
- 使用当前官网已有的真实信息，不沿用参考 Demo 中虚构的日期和报道标题：
  - `40+` 软著与发明专利
  - `40+` 资质与荣誉奖项
  - `50+` 主流媒体报道
  - 国家级高新技术企业
  - 深圳市“专精特新”中小企业
- 两项官方资质位于三组量化数据上方，信息顺序为：模块标题 → 官方资质 → 量化数据 → 新闻动态。
- 卡片圆角、边框、层级和品牌色延续首页当前的深色高级感，并补齐桌面、平板和手机断点。
- 简体中文、繁体中文和英文文案均已补齐。

### 2. 新闻动态卡片

新增文件：`recognition-news.js`

- “主流媒体持续关注”改名为“新闻动态”，并删除右侧解释文案。
- 参考 `D:/Downloads/html-preview (5).html`，新闻卡支持以下独立字段：
  - `source`：媒体来源
  - `cover`：封面图片
  - `date`：发布日期
  - `title`：报道标题
  - `url`：报道原文链接
- 整张新闻卡均可点击，包含封面、来源标签、发布日期、标题和外链箭头；桌面端采用循环横向滚动，悬停暂停。
- 当前尚未收到可核验的真实报道资料，因此日期和标题明确显示为“待补充”，链接临时指向 `news.html`，没有将示例内容伪装为真实报道。
- 后续拿到真实数据时，只需修改 `recognition-news.js` 顶部的 `newsItems`，无需调整 HTML 或 CSS。

### 3. 首页内容精简与产品命名

- 删除“客户评价 / 客户真实反馈”整段 DOM，并移除其首页专用滚动样式和轨道复制逻辑。
- 产品矩阵最后一项由“线上数字客服”改名为“幻真Omni”；功能介绍、渠道浮层和多端接入视觉保持不变。
- “幻真Omni”已补充繁体中文和英文 `Huanzhen Omni` 映射。

### 4. 本轮验证

- `node --check i18n.js`
- `node --check recognition-news.js`
- `git diff --check`
- 浏览器实测桌面端 `1440px` 和手机端 `390px`
- 新闻区 6 张原始卡片及循环副本均正常渲染，封面资源全部加载成功
- 手机端无横向页面溢出，数据卡与资质卡正确切换为单列
- “客户评价”节点数量为 `0`
- 行业认可模块 DOM 顺序确认：`rc-head → rc-plaques → rc-metrics → rc-media-head → rc-marquee`

### 5. 接手注意事项

- 真实媒体报道上线前，请将每条新闻的准确发布日期、正式标题、封面和原文 URL 一并补入 `recognition-news.js`。
- `.claude/launch.json`、`.agents/`、`.claude/skills/` 和 `skills-lock.json` 仍是本机配置，本次提交不应包含这些文件。
