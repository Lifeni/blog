# DESIGN.md — 设计语言与视觉规范

> 本文档描述「记录干杯」及其子站的现行设计语言。
> 色彩以各站 favicon 渐变为唯一来源；站点元数据（`name` / `description` / `color` / `favicon`）统一在 `src/libs/configs.ts` 的 `sites` 中定义。

---

## 一、设计原则

1. **卡片优先**：内容装进白色（暗色为深灰）圆角卡片，无描边。
2. **圆形语言**：站点图标一律圆形；图标按钮与导航项一律 `rounded-full` 胶囊。
3. **克制的彩色**：页面主体是中性灰阶，彩色只出现在链接（靛蓝）、警示（黑黄）、代码高亮与站点主题信息等少量位置。
4. **中文排版优先**：正文两端对齐、行高宽松、日期 `YYYY 年 MM 月 DD 日`、数字 `tabular-nums`。
5. **动效轻微**：淡入、悬浮阴影与抽屉滑入，不做弹跳。
6. **系统深色**：暗色模式跟随 `prefers-color-scheme`，不提供手动切换。
7. **少 JS**：交互尽量用 CSS 实现（Popover API、checkbox 等）；脚本仅保留图片加载状态切换、图片放大、访问统计（Vercel Analytics / Speed Insights）与 Astro `ClientRouter`（路由过渡）。

---

## 二、站点与主题色

四个站点在同一仓库内共存，共享布局、组件与中性色板，仅强调色与 favicon 按站点切换。强调色统一取 favicon 渐变的**深色端**：

| 站点     | 路径      | favicon               | 强调色（浅 → 深）     |
| -------- | --------- | --------------------- | --------------------- |
| 记录干杯 | `/`       | `/favicon.svg`        | `#FDEB71` → `#F8D800` |
| 代码可行 | `/dev`    | `/dev/favicon.svg`    | `#80D7FF` → `#03A9F4` |
| 时间之外 | `/lab`    | `/lab/favicon.svg`    | `#FF8282` → `#F44336` |
| 越过长城 | `/server` | `/server/favicon.svg` | `#81FBB8` → `#28C76F` |

规则：

1. 每个子站页面从 `configs.ts` 的 `sites` 取本站 `name` / `description` / `color` / `favicon` 传入 `Root.astro`（主站由 `notebook/Layout.astro` 统一传入）；`color` 用于站点 `theme-color` 等主题信息。
2. 强调色以本站 `color` 为准，不混用主站黄；施工条例外，统一使用默认黄 `#F8D800`。
3. 中性色、字体、圆角、间距、动效全站一致，子站不另设一套。
4. 焦点环全站统一黄色，不按站换色（见五）。

---

## 三、色彩系统

### 中性色

| Token                   | 亮色用途                                                                                          | 暗色用途                       |
| ----------------------- | ------------------------------------------------------------------------------------------------- | ------------------------------ |
| `neutral-100`           | 页面背景、代码块背景、悬停背景                                                                    | —                              |
| `neutral-200`           | 悬停背景、图片占位、页脚背景（sm）                                                                | —                              |
| `neutral-300`           | 未激活导航图标、归档状态图标、引用边框、页脚悬停背景                                              | —                              |
| `neutral-400`           | —                                                                                                 | 次要文字、代码注释             |
| `neutral-500`           | 次要文字（副标题、日期等）、页脚链接、提示文字、搜索占位、NoticePage 标题、抽屉数量标签、代码注释 | 未激活导航图标、归档状态图标   |
| `neutral-600`           | neutral Link hover（页脚 / 抽屉）                                                                 | —                              |
| `neutral-850`（自定义） | —                                                                                                 | 卡片背景                       |
| `neutral-900`           | —                                                                                                 | 页面背景、代码块背景、图片占位 |
| `neutral-950`           | 正文                                                                                              | —                              |

正文色 `neutral-950` / `neutral-100`；次要信息原则上使用 `neutral-500` / 暗色 `neutral-400`，未激活导航与归档状态图标保持 `neutral-300` / 暗色 `neutral-500` 的轻量视觉。行内代码默认固定 `neutral-950` / `neutral-100`，不继承引用颜色；位于正文链接内时继承链接颜色（含悬停），与链接下划线保持一致。

### 功能色

| 角色         | 亮色                            | 暗色                  |
| ------------ | ------------------------------- | --------------------- |
| 焦点环       | `yellow-500`                    | `yellow-400`          |
| 正文链接     | `indigo-500` + 下划线           | `indigo-400` + 下划线 |
| 提示横幅背景 | `yellow-300`                    | `yellow-400`          |
| 悬浮提示底色 | 黑色半透明 `bg-black/85` + 白字 | 同亮色                |
| 施工条       | 黑色与默认黄 `#F8D800` 斜纹相间 | 同亮色                |
| 代码高亮     | GitHub Light 系（`reset.css`）  | GitHub Dark 系        |
| 图片放大背景 | `rgba(0, 0, 0, 0.5)`            | 同                    |

---

## 四、字体

| 族           | 栈                                                                                                                              |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------- |
| `font-sans`  | Inter Variable / Inter → -apple-system / HarmonyOS Sans SC / MiSans / 思源黑体 / Noto Sans SC → system-ui / Roboto → sans-serif |
| `font-serif` | 思源宋体 / Noto Serif SC → Times / Times New Roman / Georgia → serif                                                            |
| `font-mono`  | Fira Code Variable → Cascadia Mono / JetBrains Mono / Consolas / Roboto Mono / Fira Mono / Courier New → 中文与系统回退         |
| `font-emoji` | Apple Color Emoji / Segoe UI Emoji / Segoe UI Symbol / Noto Color Emoji                                                         |

- 中文正文用 sans；代码、计数、警示条用 mono。
- 全站 `tabular-nums`；标题 `text-pretty`，正文 `text-justify`。

### 日期显示

| 场景                                    | 格式                                 |
| --------------------------------------- | ------------------------------------ |
| 常规展示（文章列表 / 详情、时刻列表等） | `YYYY 年 MM 月 DD 日`                |
| 存档页年份列表行                        | `MM/DD`（年份由分组标题承担）        |
| 时刻详情页标题（`Layout` `name`）       | `YYYY-MM-DD`（`<title>` 后接站点名） |
| 文章更新于                              | `dayjs(date).fromNow()`              |

所有 `<time>` 的 `datetime` 一律为 `YYYY-MM-DD`。

---

## 五、焦点环

全站唯一焦点样式来源：`Root.astro` 定义的 utility，禁止在组件里手写 outline 颜色。

| Utility             | 触发                                |
| ------------------- | ----------------------------------- |
| `focus-ring`        | `:focus-visible`                    |
| `focus-within-ring` | `:focus-within`                     |
| `peer-focus-ring`   | `.peer:focus-visible ~`（兄弟元素） |

统一 `outline-4` `outline-offset-1`，颜色 `yellow-500` / 暗色 `yellow-400`；同时在 outline 与元素之间加 1px `neutral-950` 内衬（`box-shadow` 首层，保留元素原有 shadow），保证亮色黄色焦点环在浅背景上也有足够边界对比。

`markdown.css` 是独立的 Tailwind 根，无法 `@apply` 上述自定义 utility；正文内由浏览器或 Astro 生成的 `.astro-code`、`summary`（`:focus-visible`）与 `iframe`（`:focus-within`）在 `markdown.css` 中以相同的 `outline` + 内衬规则补齐焦点环。

---

## 六、Markdown 排版

正文排版统一由 `src/libs/markdown.css` 承担：`[data-markdown] :where(...)` + `@apply`，落在 `components` 层；需要排版的页面用 `import '@libs/markdown.css'`（文章 / 存档 / 专题详情页与时刻详情页），正文容器加 `data-markdown`。容器加 `data-align="center"` 可让其中的 `p / h2 / h3` 居中（用于时刻翻面正文）。容器内第一个非 `template` 子元素的 `margin-top` 归零（`[data-markdown] > :nth-child(1 of :not(template))`），避免隐藏的 `h1` 模板导致首块间距过大。

MDX 组件映射只保留特例（`markdownReset`），其中 `h1` 直接映射为 `'template'` 隐藏（标题由文章头部渲染）：

| 组件    | 职责                                                                                                                                          |
| ------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `Link`  | 链接（variant `blue` / `neutral` / `inherit`），外链走 `linkProps`，`focus-ring`                                                              |
| `Image` | 正文图片默认 `variant="content"`（点击放大）；卡片封面传 `variant="cover"`（渐显、`object-cover`）；懒加载 + `full-width`                     |
| `Table` | 外层 wrapper：`role="group"` + `aria-label="表格"` + `tabindex="0"` + `focus-ring`，负责横向滚动与键盘聚焦，无圆角；内部 `table` 保留表格语义 |

---

## 七、布局骨架（`notebook/Layout.astro`）

```
Root（html 元信息）
├── 跳到正文（sr-only，focus 显现，指向 #main）
├── NavBar：桌面左侧 sticky 竖栏，移动端顶部横栏（含抽屉触发按钮、导航项与页面链接）
│   ├── NavDrawer 抽屉（原生 Popover API，`popovertarget` 触发，
│   │   Esc / 点击遮罩自动关闭，零 JS）
│   │   ├── SearchBar
│   │   ├── NavLinkGroup × 3
│   │   └── WeChatQRCode
│   └── 页面导航（aria-current 标记激活态）
├── NavBar（position="right"）：桌面右侧 sticky 竖栏，底部「回到顶部」锚点链接（`#up`）
├── main #main（tabindex="-1"）
└── Footer（`layout/Footer.astro`）：备案 / CDN 链接，胶囊 hover
```

- 桌面断点 `sm:` 起为三列 Grid：左侧 `4.5rem` 导航栏 + 中间内容 + 右侧 `4.5rem` 工具栏，保持内容居中。
- 桌面端右侧竖栏底部提供「回到顶部」按钮，使用原生锚点 `#up` 配合 `scroll-smooth`，不依赖 JS。
- 主区域至少一屏高，footer 紧随其后（位于首屏下方，滚动可见）。
- 移动端主导航上下留白为 `12px`，`main` 顶部不额外加间距，使导航与首张卡片间距同为 `12px`。
- 列表页节奏：卡片间距移动端 `12px`（`gap-3`）、`sm:` 起 `16px`（`gap-4`）；时刻列表移动端两列瀑布流、`lg:` 三列、`xl:` 四列；时刻详情页「同年时刻」按列表容器宽度做单一断点：容器宽度足以让两张最宽的固定高度缩略图并排（两图宽度加 Gap）时为横向流式缩略图，不足时切换为两列瀑布流（`sm:` 起限制列表最大宽度与顶部整个卡片宽度一致，即照片加左右卡片内边距，两列图片加 Gap 等于卡片宽度），保证桌面端不出现单列；专题列表移动端与桌面均为两列 Grid；首页文章与存档按年列表单列。
- 卡片内边距：文章 / 专题卡片移动端 `p-3`、`sm:` 起 `p-4`；时刻详情卡片 `px-4 pt-4 pb-3`。
- 代码可行（`/dev`）：独立 `Root` 页面（传 `locked` 锁定 `h-dvh` 整屏、无滚动条），三列骨架与主站一致；`NavBar` 仅保留「导航」抽屉按钮与抽屉（`links={false}`）。
- 热力图：`ContributionGraph` 作为绝对定位背景（`aria-hidden`、`pointer-events-none`、无脚本），桌面 `43 × 17`、移动端 `15 × 21`，宽度取 `max(100vw, 168.63dvh)` / `max(100vw, 47.619dvh)` 保持比例、不拉伸，容器贴底占 `h-66/100`（`sm:h-6/10`），顶对齐文字区下沿（移动端 `34dvh` / 桌面 `40dvh`），多余部分向屏幕下方溢出裁切；半圆形径向渐变羽化遮罩（移动端为顶部半圆、下方直边向下的羽化遮罩）；色块按同心环由内向外对应由新到旧日期；间距与圆角用 `cqw` 随板宽缩放；0 次 `neutral-300/30` / `dark:neutral-700/15`，1–4 次 `sky-400/60` 至 `sky-800/90`（暗色反向）；数据取公开贡献页的最近一年与两个前一自然年。
- 文字区：`main` 顶部 `max-w-2xl`，`header` 移动端 `min-h-[calc(34dvh-4rem)]`、桌面 `sm:min-h-[calc(40dvh-2rem)]`；第一行「过去一年，在 [GitHub] 上有 `{total}` 次提交」（`text-lg sm:text-2xl font-bold`），第二行浅色 `text-base` 显示最新提交（`最近一次提交是 {fromNow} [仓库] 仓库中的 [提交标题]`，标题 `max-w-56` 截断，优先通过 GitHub GraphQL 查询公开仓库最新提交（`GITHUB_TOKEN`），失败或未配置时回退公开 Atom 动态流）；三处链接均为无边框同色 `rounded-full` 胶囊按钮，带 Remix 图标与 hover 底色；热力图与文字使用 `animate-fade-in` 渐显（文字延迟 `120ms`，`motion-reduce` 关闭）。
- `/dev` 按需渲染并启用 Vercel ISR（10 分钟缓存），其余页面静态生成。
- `Root` 的 `head` 仅放 `meta` / `link` / `script` 等合法元素；`Analytics` 与 `SpeedInsights` 渲染自定义元素，放在 `body` 末尾。自定义元素出现在 `head` 中会让浏览器提前闭合 `head`，把后续样式表解析进 `body`，导致 `ClientRouter` 切换页面时无法预加载样式、闪出无样式内容。

### 共性组件规格

| 组件                 | 规格                                                                                                                                                                              |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Card`               | 白 / `neutral-850`，`rounded-2xl`，可点击时 hover `shadow-2xl/10`，`focus-ring`，可传 `label` 作为 `aria-label`                                                                   |
| `Image`              | 懒加载 + `full-width`；默认 `variant="content"`（点击放大），卡片封面传 `variant="cover"`（渐显、`object-cover`）                                                                 |
| `Link`               | 胶囊 / 链接基础件；外链走 `linkProps`，`focus-ring`                                                                                                                               |
| `NavBar`             | 左主导航（传入抽屉 slot 时渲染抽屉触发按钮；`links={false}` 时仅保留该按钮，否则附加导航项与 `aria-current` 激活态）与右回到顶部工具栏；图标 + `sr-only` 文字，`focus-ring`       |
| `NavDrawer`          | 原生 Popover 抽屉，`id` 为面板锚点，零 JS                                                                                                                                         |
| `Footer`             | 备案 / CDN 链接，胶囊 hover                                                                                                                                                       |
| `NoticePage`         | 整页 `Root`（`body` 为 `min-h-dvh`，移动端无多余滚动条）；居中 mono 大字 + 标题，可选 `warning` 渲染底部黑与默认黄 `#F8D800` 斜纹施工条（`/lab`、`/server` 使用，404 / 500 不传） |
| `Tooltip`            | 黑色半透明胶囊提示（`bg-black/85` + 白字 + `shadow-lg`）；`show` 控制触发方式（`hover` / `focus`），`place` 控制位置（`top` / `bottom` / `overlay`）                              |
| `Divider` / `Spacer` | 横竖分隔 / 弹性撑开                                                                                                                                                               |

### 圆角 / 阴影

圆角按「组件层级 × 断点」取值：

| Token          | 用途                                                                                                               |
| -------------- | ------------------------------------------------------------------------------------------------------------------ |
| `rounded-full` | 胶囊按钮、导航图标按钮、头像、图标标签、tooltip                                                                    |
| `rounded-4xl`  | 手机端全幅卡片（`ArticleContent`、`MomentPhoto`），`sm:` 起 `rounded-2xl`                                          |
| `rounded-2xl`  | 常规卡片（`Card`、`ArticleCard`、`StoryCard`、`MomentCard`、`ArchiveYearCard`）、抽屉右侧、手机端正文图片与 iframe |
| `rounded-xl`   | `sm:` 及以上正文图片与 iframe（`markdown.css`）                                                                    |
| `rounded-lg`   | 代码块、视频、搜索框、二维码                                                                                       |
| `rounded-md`   | 行内代码、提示条、卡片封面图、抽屉宫格悬停底、跳转链                                                               |

- 卡片封面统一由 `ui/Image.astro` 的 `variant="cover"` 渲染（懒加载、`full-width`、渐显），尺寸与圆角由调用方传入。`ArticleCard` / `StoryCard` / `MomentCard` 传入 `cardWidths`（`320 / 400 / 512 / 640 / 750 / 828 / 1080 / 1280 / 1668 / 2048`），让窄卡片也能命中 `320w–512w` 小图，避免一律下载 `640w` 起的大图；`Image` 的 `widths` 会自动过滤超过原图宽度的档位。
- `StoryCard` 封面为 `aspect-square` + `object-cover`，横向原图需要按 `max(1, 原图宽 / 原图高)` 放大 `sizes` 中的宽度，确保裁切后仍选中足够分辨率的档位，避免桌面端发虚。
- 桌面端 `ArticleCard` / `StoryCard` 的 `sizes` 额外乘以 `coverScale = 1.17` 的采样余量（仅桌面断点分支，移动端保持实际尺寸），避免在 1.25x / 1.5x 缩放下刚好命中 1:1 低码率档位而发虚。
- 卡片内封面图（`ArticleCard` / `StoryCard`）统一 `rounded-md`。
- 时刻详情照片及翻面遮罩：手机端 `rounded-2xl`，`sm:` 起 `rounded-md`。
- 时刻详情照片右下角翻转按钮为 `bg-black/85` 圆形图标，悬停时展开为带文字的胶囊；移动端拍摄设备与 AI 说明合并为单个按钮，图标按是否 AI 优化在 `camera-fill` / `camera-ai-fill` 间切换，沿用初始透明按钮样式（`neutral-500` / `neutral-400`，hover 底色 `neutral-200` / `neutral-800`，40px 触控区、图标 18px），点击以纯 CSS tooltip 显示说明。
- 阴影集中在悬浮卡片、抽屉与浮层，透明度压低。

---

## 八、图标与品牌

1. **favicon 构造**：1024×1024 圆形，135° 渐变（浅 → 深），无描边。
2. **UI 图标**：`astro-icon` + Remix Icon（`ri:` 前缀），导航图标使用闭合 / 打开双态 fill 图标（如 `ri:book-fill` / `ri:book-open-fill`）。
3. **本地图标**：导航抽屉触发按钮与抽屉内的站点 / 应用 / 开往 SVG 图标通过 `ui/Svg.astro` 内联进 HTML，不产生额外图片请求；朋友头像预先压缩为 `126 × 126`（适配 3x 屏幕的 42px 显示），并使用固定尺寸、`loading="eager"` + `fetchpriority="low"` 提前缓存，打开抽屉时无布局跳动。朋友头像与微信二维码卡片在加载完成前显示 `neutral-100` / `neutral-900` 默认色块且不显示阴影，加载完成后图片与阴影渐显（`data-reveal` 复用全局图片 `load` 监听，不新增脚本）。
4. **OpenGraph 分享图**：默认使用 `public/og.png`（`1200 × 630`，深色 `#171717` 底，居中 `200px` logo，下方「记录干杯」）；传入 `image` 时使用自定义图。

---

## 九、可访问性

- 根元素声明 `<meta name="color-scheme" content="light dark">`，表单控件与滚动条跟随系统配色。
- 焦点环全站统一 utility（见五）；Markdown 生成的 `pre.astro-code`、`summary`、`iframe` 由 `markdown.css` 补齐同款焦点环。
- 跳转链「跳到正文」指向 `#main`，常态 `sr-only`，键盘聚焦后固定显示在左上角，使用 `neutral-950` / `neutral-100` 文字并共享 `focus-ring`。
- 图标按钮使用 `sr-only` 文本或 `aria-label` / `title` 提供可访问名称；纯装饰图标 `aria-hidden="true"`；列表页补 `sr-only` 的 `<h1>`；可折叠分组 `<summary>` 以可见名称 + `sr-only` 数量补充作为可访问名称，不使用与可见文本不一致的 `aria-label`。
- 交互状态：列表页用 `aria-current="page"`、详情页所属分区用 `aria-current="true"`；抽屉触发器 `popovertarget` + `aria-controls`；照片翻转用 `<label for>` + `sr-only` checkbox（纯 CSS）；移动端拍摄设备 / AI 说明用可聚焦按钮 + `group-focus-within` tooltip（纯 CSS，失焦自动关闭）。
- 颜色对比：正文与次要文字按第三节取值；正文链接带下划线，不只靠颜色区分；行内代码默认固定 `neutral-950` / `neutral-100`，链接内继承链接颜色。
- 日期一律 `<time datetime="YYYY-MM-DD">`。
- 横向滚动区可键盘聚焦（`tabindex="0"` + `focus-ring`）；表格 wrapper 用 `role="group"` 而非 landmark，避免同页多张表格产生重复 region 名称。
- 外链统一 `target="_blank" rel="nofollow noopener noreferrer"`（`linkProps`）。
- 主要触控目标（导航项、翻转按钮、移动端元数据图标等）≥ 40px。
- 减少动画：`reset.css` 在 `prefers-reduced-motion: reduce` 下将 `*`、伪元素、`*::details-content`、`*::backdrop` 与 `::view-transition-*` 的动画/过渡压到 `0.01ms`、延迟归零，并把 `scroll-behavior` 改回 `auto`。原生 Popover 抽屉仍可即时开合，导航分组折叠、View Transitions 与图片放大不播放过渡。
- 已知限制：原生 Popover 抽屉为非模态（不锁焦点、无抽屉内关闭按钮，依赖 Esc / 点击遮罩关闭）；图片放大为指针增强操作，键盘无法触发打开（Esc 可关闭）；未激活导航图标、归档状态图标，以及次要灰阶文字（页脚链接、副标题与日期、提示文字、搜索占位、NoticePage 标题、抽屉数量标签、代码注释）按视觉设定采用较轻灰阶，对比度低于 WCAG AA 建议值。
