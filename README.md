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
| `i18n.js` | 简 / 繁 / 英词典（仅词典；引擎在 `site.js`） |
| `grainient.js` `grainient.css` | 动态颗粒渐变背景（WebGL） |
| `sub.css` `sub.js` | 所有子页面的共用基础：版心、标题、按钮、设备外框；`sub.js` 处理标题换行，避免一行只剩一个标点 |
| `act-core.js` `acts.css` | 滚动场景：`createAct()` 把滚动位置换成 0–1 的进度，首页和子页面共用 |
| `p-*.css` `p-*.js` | 每个子页面自己的版式和交互，一页一套，互不复用（对应关系见「页面类型」） |
| `clip.js` `assets/clips/` | 透明角色视频的播放器与素材；`real-*` 是客户端录屏 |
| `device3d.js` `stage3d.js` `stage3d.css` | Pro、Nano、Robo 的三维模型、渲染、拖动和标注 |
| `contact.js` | 联系表单的校验、整理内容、复制和邮件发送；`?topic=` 可预选意向 |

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
2. **子页面（22 个）** —— 正文直接写在各自的 HTML 里，改文案就改 HTML，再同步 `i18n.js`。每页一种讲法，**不要让两个页面共用同一套结构**：

   | 页面 | 讲法 | 专属文件 |
   | --- | --- | --- |
   | `products.html` | 先选地方，再给建议 | `p-products` |
   | `product-huanzhen.html` | 把一次回答拆成七条轨道 | `p-huanzhen` |
   | `product-cms.html` | 整页是可操作的后台（浅色） | `p-cms` |
   | `product-pro.html` | 从十米外走到屏幕前 | `p-pro` |
   | `product-nano.html` | 拖动数量，从一台放到一整栋 | `p-nano` |
   | `product-robo.html` | 跟着一次带队讲解：建图、避让、回充 | `p-robo` |
   | `product-omni.html` | 一部手机从早到晚 | `p-omni` |
   | `solutions.html` | 六个现场横向展开 | `p-solutions` |
   | `solution-mall.html` | 坐电梯，一层一个问题 | `p-mall` |
   | `solution-gov.html` | 问一句，打印一张材料清单 | `p-gov` |
   | `solution-tourism.html` | 镜头跟着游客走完一天 | `p-tour` |
   | `solution-exhibit.html` | 同一件展品，三种讲法 | `p-exhibit` |
   | `solution-hotel.html` | 拖动 24 小时 | `p-hotel` |
   | `solution-finance.html` | 问题分流：她答、系统、交给人 | `p-finance` |
   | `cases.html` | 实拍照片墙，可筛选 | `p-cases` |
   | `case-sino.html` | 一座商场变成四座，加一周数据（浅色） | `p-sino` |
   | `case-fire-education.html` | 自己按出心肺复苏的节奏 | `p-fire` |
   | `case-museum-exhibit.html` | 三个场馆的屏幕，按真人比例变大 | `p-museum` |
   | `case-scenic-center.html` | 230 位游客，点开听问题 | `p-scenic` |
   | `about-background.html` | 同一个问题的三种回答方式，最后拉远到一亿 | `p-about` |
   | `news.html` | 报纸式排版（浅色） | `p-news` |
   | `contact.html` | 填空句，她边看边回应 | `p-contact` `contact.js` |

3. **跳转页** —— `about.html`、`about-mission.html` 跳到 `about-background.html`；`about-agent.html`、`about-avatar.html` 跳到 `product-huanzhen.html`；`about-cms.html` 跳到 `product-cms.html`；`about-hardware.html` 跳到 `products.html`。

### 内容依据

- 信和已上线地点：中港城、奥海城、朗壹中心、帝国中心（用户确认）。运营数据来自一座商场一周的报告：561 个问题，16 点最多，84 个；报告里被打码的第一名不能写上页面，所以标题写「常问什么」，不写「问得最多」。
- `assets/cases/` 是现场实拍，路人的脸已打码，可公开。
- 公共服务和景区的时间、费用、满意度数字来自公司介绍。
- 以下是生成的占位图，不能当成现场照片：`act-*.webp`、`scene-*.webp`、`piece-*.webp`、`space-*.webp`。

## 首页分段（index.html）

按滚动顺序：

| Section | 内容 | 专属文件 |
| --- | --- | --- |
| `#hero` | 首屏：虚拟人视频、2026→2077 开场、三个可点的提问 | `hero-2077.js` `hero-2077.css` |
| `#pain` | 走近终端 | `act-arrive.js` |
| `#actListen` | 听懂你 | `act-listen.js` |
| `#actHuman` | 像真人 | `act-human.js` |
| `#actServe` | 办成事 | `act-serve.js` |
| `#realDemo` | 真机录屏：八个问题 | `real-demo.js` |
| `#capabilities` | 一套系统 | `act-flow.js` |
| `#insight` | 越用越懂：一周 561 个问题 | `act-insight.js` |
| `#backend` | 可操作的 CMS 演示（浅色） | `cms-demo.js` |
| `#products` | 四种终端 | `act-flow.js` |
| `#cases` | 现场实拍 | `act-flow.js` |
| `#aftercare` | 交付与运维 | `aftercare.css` `aftercare.js` |
| `#logoCloud` | 客户 Logo | `logo-cloud.css` `logo-cloud.js` |
| `#contact` | 联系商务 | 内联 |
| `#faq.faq-section` | 7 组、30 条问答 | `faq.css` `faq.js` |

整屏场景的样式在 `acts.css`，首页覆盖规则在 `home.css`，后者必须放在 `<head>` 最后。

FAQ 对外文案采用 [分组与问答清单](Develop_doc/官网FAQ分组与问答清单_2026-12-08.md) 的 7 组、30 问，正文静态维护于 `index.html#faq`，繁中 / 英文对照维护于 `i18n.js`。`faq.css` 全部 scope 到 `#faq`；保留分组结构、无分类序号，问答沿用官网字体、24px圆形加减号和无边框灰色答案。普通模式开合采用420ms统一高度过渡、单层无延迟的文字淡入 / 淡出；按用户明确要求，减少动态模式也保留180ms功能性高度过渡和100ms淡入淡出，不额外增加位移或循环。分组不设420px最小高度，以免下一组在过渡中途提前停住。`faq.js` 在同组内保持单项展开、可再次点击全部收起，负责 ARIA / inert 与组内方向键，并等待所有高度过渡真正结束后合并刷新滚动位置；没有 JS 时答案保持可读。不要重新加入旧四问的固定工期、24 语种或无条件对接承诺。

## 改动约定

这些是踩坑踩出来的，`HANDOFF.md` 里有详细案例：

- **新增首页段落 = 新建一个 CSS 文件**，类名加统一前缀并 scope 到 section id（如 `faq.css` 全部 scope 到 `#faq`）。原型 demo 里的裸类名（`.eyebrow`、`.btn`）和 `:root` 变量会和全站样式冲突；`@keyframes` 名字也要一并加前缀防撞。
- **坐在 Grainient 背景上的元素不要用 `backdrop-filter`** —— 背景是每帧都在动的 canvas，毛玻璃要跟着每帧重采样，滚动直接卡顿。改用纯半透明底色。
- **图片资源用 ASCII 文件名 + WebP**，放 `assets/`；中文名的原图留在 `space_photo/` 之类的源目录（已 gitignore）。
- **生成式图片必须披露来源与用途**，并在页面中按「能力/场景示意」使用；不能用生成图冒充真实客户现场。
- **详情页先选叙事分型，再组织内容**：能力、运营、硬件、旅程、治理、体验、公开档案、项目复盘和场景蓝图解决的问题不同，不要为了复用而强行合并成同一 DOM 结构。
- **验收标准是浏览器实测**，不是「看起来没问题」：至少跑 1440 / 768 / 390 三档确认无横向溢出、三语切换后英文下无残留中文、无 console 报错，JS 改动过 `node --check`。
