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
- 字体：`Sora`（Google Fonts，用于拉丁字母与数字）+ 本地字体 Noto Sans SC（简）/ Noto Sans HK（繁）/ Raleway（英），随 `html[data-lang]` 切换。声明在 `fonts.css`，网页平时只下载 `font/site/` 里的小文件（约 0.6 MB），完整字体只在遇到生僻字时才用到。改了较多文案后运行 `python font/site/build.py` 重新生成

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
| `sub.css` | 所有子页面的共用基础：版心、标题、按钮、设备外框、页尾 |
| `fonts.css` `font/site/` | 字体声明、小字体文件和生成脚本 |
| `act-core.js` `acts.css` | 滚动场景：`createAct()` 把滚动位置换成 0–1 的进度，首页和子页面共用 |
| `p-*.css` `p-*.js` | 每个子页面自己的版式和交互，一页一套，互不复用（对应关系见「页面类型」） |
| `clip.js` `assets/clips/` | 透明角色视频的播放器与素材。`hero-*` 是首屏说话的角色，`real-*` 是客户端录屏，`map-*`、`nav-*` 是真实导航的大屏地图和手机页面。带台词的片段按语言分文件，规则见「多语言」 |
| `real.js` | 播放录屏：`reel()` 切换多段录屏，`film()` 播放单段；`PAGES` 按语言记录每段录屏里页面的位置和出现时间 |
| `assets/con/` | 后台真实界面的截图（三语各一份），数据是演示数据 |
| `assets/set/` `assets/walk/` | 三维渲染的场景图，以及首页「走近终端」的镜头推进序列 |
| `assets/crowd.webp` `people.webp` `world.webp` | 关于页的角色队列、案例页的访客剪影、世界陆地轮廓（来自公有领域的 Natural Earth） |
| `device3d.js` `stage3d.js` `stage3d.css` | Pro、Nano、Robo 的三维模型、渲染、拖动和标注 |
| `contact.js` | 联系表单的校验、整理内容、复制和邮件发送；`?topic=` 可预选意向 |

### 多语言

三语：简体 `zh-CN`（默认）/ 繁体 `zh-HK` / 英文 `en`。机制在 `site.js` 的 `initI18n()`：

1. 用 TreeWalker 扫描 `document.body` 里**含中日韩字符的文本节点**，快照原文；
2. **以简体原文本身作为词典 key**，去 `i18n.js` 查对应语言的译文并替换。`i18n.js` 每行一条，三列依次是简体、繁体、英文，按页面分组。

因此有两条硬性约定：

- **页面里新增任何中文文案，都要往 `i18n.js` 加一行**，否则切换语言时会残留简体。删掉文案时也把那一行删掉。
- 不含中文的节点（纯数字、英文、邮箱、`WhatsApp` 等）不会被扫描，无需翻译。

首次访问会用 `ipapi.co` 猜测地区，之后记在 `localStorage` 的 `site-lang`。

### 大屏缩放

`html { font-size: clamp(100%, min(0.93vw, 1.72vh), 162.5%) }`：宽度 1720 px 以内是 16 px，再宽就整体放大，2560 宽的屏幕上约 23 px。所以：

- CSS 里的尺寸一律写 `rem`，不写 `px`（1–3 px 的细线除外）；
- 脚本里要用像素时，先读根字号再换算，或者直接量元素尺寸。

### 换行

**带台词的视频也跟着语言换。** 普通话文件用原名，粤语加 `-hk`，英语加 `-en`，例如 `kiko-route.mp4`、`kiko-route-hk.mp4`、`kiko-route-en.mp4`。页面代码只写原名，`clip.js`（清单 `SPOKEN`）和 `real.js`（清单 `PAGES`）会自动取对应文件，切换语言时当场换掉。截图用 `<img data-lang-src>`，样式里的图用 `site.css` 的 `--standby`、`--console`。

**只在部分语言出现的内容**写 `data-only="zh"` 或 `data-only="hk en"`。例如首页八个真机问题里，只有三个录了粤语和英语，其余五个只在简体页显示。

**网站不放声音**（用户 2026-12-30 要求）。`assets/clips/` 里的视频都没有音轨，页面上也没有声音按钮。新增视频先去掉音轨：`ffmpeg -i 原片.mp4 -c copy -an 新片.mp4`。

`site.js` 的 `typeset()` 会在文字里插入看不见的连接符，保证词语不拆开、标点不单独成行、数字和单位不分家；标题里能放进一行的分句不会被拆开。脚本自己写进页面的文字，写完后调用 `window.__typeset(元素)`。用 `textContent` 取回文字时要去掉 `\u2060`。

### 录屏为什么画在 canvas 上

页面里同时有两个以上 `<video>` 时，Chrome 会把整页降到 30 帧。所以录屏的 `<video>` 不放进页面，由 `real.js` 逐帧画到 canvas。新增录屏也走这个文件。

问答录屏剪过：从提问前约 1 秒开始，去掉白屏和转圈的等待，结尾 0.5 秒淡回开头，可以无缝循环。换录屏时要重新量页面展开和收起的秒数，写进 `PAGES`。

### 动态背景

给 section 加 `class="has-grainient"`，内部放 `<div class="grainient-bg" data-grainient="dark|light"></div>`。导航栏会自动检测身下是深色还是浅色区域，切换文字与 Logo 的明暗版本。

## 页面类型

1. **首页** —— `index.html`（长单页，见下方分段表）。
2. **子页面（22 个）** —— 正文直接写在各自的 HTML 里，改文案就改 HTML，再同步 `i18n.js`。每页一种讲法，**不要让两个页面共用同一套结构**：

   | 页面 | 讲法 | 专属文件 |
   | --- | --- | --- |
   | `products.html` | 先选地方，再给建议 | `p-products` |
   | `product-huanzhen.html` | 把一次回答拆成七条轨道 | `p-huanzhen` |
   | `product-cms.html` | 翻看六个真实后台页面，换装前后对照录屏 | `p-cms` |
   | `product-pro.html` | 三个问题，看屏幕怎么回答 | `p-pro` |
   | `product-nano.html` | 拖动数量，从一台放到一整栋 | `p-nano` |
   | `product-robo.html` | 在真实激光地图上走一次讲解：建图、避让、回充 | `p-robo` |
   | `product-omni.html` | 一部手机从早到晚 | `p-omni` |
   | `solutions.html` | 六个现场横向展开 | `p-solutions` |
   | `solution-mall.html` | 坐电梯，一层一个问题 | `p-mall` |
   | `solution-gov.html` | 问一句，打印一张材料清单 | `p-gov` |
   | `solution-tourism.html` | 镜头跟着游客走完一天 | `p-tour` |
   | `solution-exhibit.html` | 同一件展品，三种讲法 | `p-exhibit` |
   | `solution-hotel.html` | 拖动 24 小时 | `p-hotel` |
   | `solution-finance.html` | 问题分流：她答、系统、交给人 | `p-finance` |
   | `cases.html` | 实拍照片墙，可筛选 | `p-cases` |
   | `case-sino.html` | 一座商场变成四座，加一周数据 | `p-sino` |
   | `case-fire-education.html` | 自己按出心肺复苏的节奏 | `p-fire` |
   | `case-museum-exhibit.html` | 三个场馆的屏幕，按真人比例变大 | `p-museum` |
   | `case-scenic-center.html` | 230 位游客，点开听问题 | `p-scenic` |
   | `about-background.html` | 同一个问题，从搜索网页变成手机聊天，再变成大屏上的她；最后从一位员工拉远成世界地图 | `p-about` |
   | `news.html` | 报纸式排版 | `p-news` |
   | `contact.html` | 填空句，她边看边回应 | `p-contact` `contact.js` |

3. **跳转页** —— `about.html`、`about-mission.html` 跳到 `about-background.html`；`about-agent.html`、`about-avatar.html` 跳到 `product-huanzhen.html`；`about-cms.html` 跳到 `product-cms.html`；`about-hardware.html` 跳到 `products.html`。

### 内容依据

- 信和已上线地点：中港城、奥海城、朗壹中心、帝国中心（用户确认）。运营数据来自一座商场一周的报告：561 个问题，16 点最多，84 个；报告里被打码的第一名不能写上页面，所以标题写「常问什么」，不写「问得最多」。
- `assets/cases/` 是现场实拍，路人的脸已打码，可公开。
- 公共服务和景区的时间、费用、满意度数字来自公司介绍。
- 后台截图来自真实系统，里面的看板、日志、站点和设备数据是演示数据，页面上已注明「内容为演示数据」。
- 导航演示用的是奥海城二期的真实路线：G 层到 UG 层优衣库，108 米，步行 1 分钟。地图画面要保留 Mapxus 和 OpenStreetMap 的署名。
- 以下是生成的占位图，不能当成现场照片：`scene-scenic.webp`、`piece-*.webp`、`space-*.webp`。

## 首页分段（index.html）

按滚动顺序：

| Section | 内容 | 专属文件 |
| --- | --- | --- |
| `#hero` | 首屏：左侧标题，右侧三位角色轮流说话，每位 8 秒 | `hero.js` `hero.css` |
| `#pain` | 走近终端 | `act-arrive.js` |
| `#actListen` | 听懂你 | `act-listen.js` |
| `#actHuman` | 像真人 | `act-human.js` |
| `#actServe` | 办成事：八个真机问题、真实地图、手机导航、现场系统 | `act-serve.js` `real.js` |
| `#capabilities` | 一套系统 | `act-flow.js` |
| `#insight` | 越用越懂：一周 561 个问题 | `act-insight.js` |
| `#backend` | 真实后台截图，点按钮看终端录屏怎么变 | `backend.js` |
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
- **验收标准是浏览器实测**，不是「看起来没问题」：至少跑 2560 / 1440 / 820 / 390 四档确认无横向溢出、三语切换后英文下无残留中文、无 console 报错，JS 改动过 `node --check`。
