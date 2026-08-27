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

`.claude/launch.json` 里已配好名为 `static` 的 preview 配置（端口 4181）。

## 全站共享结构

每个页面的 body 里只放三个占位 div，`site.js` 会把导航、页脚、悬浮按钮注入进去：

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
| `detail-page.js` | 详情页内容生成器（见下方「页面类型」） |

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

1. **首页** —— `index.html`（长单页，见下方分段表）
2. **手写页面** —— `products.html` / `product-{nano,pro,robo,huanzhen,cms}.html` / `solutions.html` / `cases.html` / `about.html` / `about-background.html` / `news.html` / `contact.html`，用 `page.css` 的通用版式
3. **详情页空壳（15 个）** —— `about-{agent,avatar,cms,hardware,mission}.html`、`case-{sino,fire-education,museum-exhibit,scenic-center}.html`、`solution-{mall,gov,tourism,exhibit,hotel,finance}.html`

   这些文件只有 ~1KB，body 长这样：

   ```html
   <body data-detail="about-agent">
     <div id="site-nav"></div>
     <main id="detail-root"></main>
     ...
   ```

   **正文内容全部由 `detail-page.js` 按 `data-detail` 的值生成** —— 要改这些页的文案，改 `detail-page.js`，别去改 HTML。

## 首页分段（index.html）

按滚动顺序：

| Section | 内容 | 专属文件 |
| --- | --- | --- |
| `#hero` | 首屏：虚拟人 + 三场景对话气泡轮播 | 内联 |
| `#pain` | 「问询发生在现场」——Sticky Scroll 五点叙事 | 内联 |
| `#moat` | Why Us 工业风 Bento | 内联 |
| `#capabilities` | 「一台设备」十大能力 | `capabilities.css` `capabilities.js` |
| `#backend` | 幻真 CMS 运营平台（暗色） | `backend.css` |
| `#spaces` | 适用空间：四大判断标准 + 五大空间 bento | `spaces.css` |
| `#products` | 产品矩阵：4 款终端 Z 字交错 | `product-matrix.css` |
| `#cases` | 落地案例（桌面 Sticky Stack） | `cases-showcase.css` |
| `#aftercare` | 全流程交付与运维（六阶段） | `aftercare.css` `aftercare.js` |
| `#logoCloud` | 三轨客户 Logo 跑马灯 | `logo-cloud.css` `logo-cloud.js` |
| `#recognition` | 行业与媒体认可 + 新闻动态 | `recognition.css` `recognition-news.js` |
| `#contact` | 联系商务 CTA + 表单 | 内联 |
| `.faq-section` | 常见问答手风琴 | 内联 |

`#moat-legacy` 是旧版 Why Us，已 `hidden`，尚未清理。

## 改动约定

这些是踩坑踩出来的，`HANDOFF.md` 里有详细案例：

- **新增首页段落 = 新建一个 CSS 文件**，类名加统一前缀并 scope 到 section id（如 `backend.css` 用 `bc-`、`spaces.css` 用 `as-`、`product-matrix.css` 用 `pm-`、`recognition.css` 用 `rc-`）。原型 demo 里的裸类名（`.eyebrow`、`.btn`）和 `:root` 变量会撞 `page.css`；`@keyframes` 名字也要一并加前缀防撞。
- **坐在 Grainient 背景上的元素不要用 `backdrop-filter`** —— 背景是每帧都在动的 canvas，毛玻璃要跟着每帧重采样，滚动直接卡顿。改用纯半透明底色。（`recognition.css` 和 `product-matrix.css` 目前各有一处违反了这条，见 `HANDOFF.md` 的已知问题。）
- **图片资源用 ASCII 文件名 + WebP**，放 `assets/`；中文名的原图留在 `space_photo/` 之类的源目录（已 gitignore）。
- **验收标准是浏览器实测**，不是「看起来没问题」：至少跑 1440 / 768 / 390 三档确认无横向溢出、三语切换后英文下无残留中文、无 console 报错，JS 改动过 `node --check`。
