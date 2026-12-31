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
7. **少 JS**：交互尽量用 CSS 实现（Popover API、checkbox 等）；业务脚本仅剩 medium-zoom 一段（路由过渡由 Astro `ClientRouter` 提供）。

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

| Token                   | 亮色用途                           | 暗色用途                       |
| ----------------------- | ---------------------------------- | ------------------------------ |
| `neutral-100`           | 页面背景、代码块背景、悬停背景     | —                              |
| `neutral-200`           | 悬停背景、图片占位、页脚背景（sm） | —                              |
| `neutral-300`           | 未激活导航、引用边框               | —                              |
| `neutral-500`           | 次要文字（元信息）                 | 未激活导航                     |
| `neutral-850`（自定义） | —                                  | 卡片背景                       |
| `neutral-900`           | —                                  | 页面背景、代码块背景、图片占位 |
| `neutral-950`           | 正文                               | —                              |

正文色 `neutral-950` / `neutral-100`；次要信息一律 `neutral-500` / `neutral-400`。

### 功能色

| 角色         | 亮色                            | 暗色           |
| ------------ | ------------------------------- | -------------- |
| 焦点环       | `yellow-500`                    | `yellow-400`   |
| 正文链接     | `indigo-500`                    | `indigo-400`   |
| 提示横幅背景 | `yellow-300`                    | `yellow-400`   |
| 施工条       | 黑色与默认黄 `#F8D800` 斜纹相间 | 同亮色         |
| 代码高亮     | GitHub Light 系（`reset.css`）  | GitHub Dark 系 |
| 图片放大背景 | `rgba(0, 0, 0, 0.5)`            | 同             |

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

统一 `outline-4` `outline-offset-1`，颜色 `yellow-500` / 暗色 `yellow-400`。

---

## 六、Markdown 排版

正文排版统一由 `src/libs/markdown.css` 承担：`[data-markdown] :where(...)` + `@apply`，落在 `components` 层；需要排版的页面用 `import '@libs/markdown.css'`（文章 / 存档 / 专题详情页与时刻详情页），正文容器加 `data-markdown`。容器加 `data-align="center"` 可让其中的 `p / h2 / h3` 居中（用于时刻翻面正文）。容器内第一个非 `template` 子元素的 `margin-top` 归零（`[data-markdown] > :nth-child(1 of :not(template))`），避免隐藏的 `h1` 模板导致首块间距过大。

MDX 组件映射只保留特例（`markdownReset`），其中 `h1` 直接映射为 `'template'` 隐藏（标题由文章头部渲染）：

| 组件    | 职责                                                                                                                         |
| ------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `Link`  | 链接（variant `blue` / `neutral`），外链走 `linkProps`，`focus-ring`                                                         |
| `Image` | 正文图片默认 `variant="content"`（medium-zoom）；卡片封面传 `variant="cover"`（渐显、`object-cover`）；懒加载 + `full-width` |
| `Table` | 外层 wrapper：`role="region"` + `tabindex="0"` + `focus-ring`，负责横向滚动与键盘聚焦，无圆角；内部 `table` 保留表格语义     |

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
│   │   ├── Spacer
│   │   └── WeChatQRCode
│   └── 页面导航（aria-current 标记激活态）
├── main #main（tabindex="-1"）
└── Footer（`layout/Footer.astro`）：备案 / CDN 链接，胶囊 hover
```

- 桌面断点 `sm:` 起为三列 Grid：左侧 `4.5rem` 导航栏 + 中间内容 + 右侧 `4.5rem` 等宽留白，保持内容居中。
- 主区域至少一屏高，footer 紧随其后（位于首屏下方，滚动可见）。
- 列表页节奏：卡片 `gap-4`；时刻列表移动端两列瀑布流、`lg:` 三列、`xl:` 四列；专题列表移动端与桌面均为两列 Grid；首页文章与存档按年列表单列。

### 共性组件规格

| 组件                 | 规格                                                                                                                            |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `Card`               | 白 / `neutral-850`，`rounded-2xl`，可点击时 hover `shadow-2xl/10`，`focus-ring`，可传 `label` 作为 `aria-label`                 |
| `Image`              | 懒加载 + `full-width`；默认 `variant="content"`（medium-zoom），卡片封面传 `variant="cover"`（渐显、`object-cover`）            |
| `Link`               | 胶囊 / 链接基础件；外链走 `linkProps`，`focus-ring`                                                                             |
| `NavBar`             | 导航栏 + 导航项 + 抽屉触发按钮；图标 + `sr-only` 文字，`aria-current` 标记激活态，`focus-ring`                                  |
| `NavDrawer`          | 原生 Popover 抽屉，`id` 为面板锚点，零 JS                                                                                       |
| `Footer`             | 备案 / CDN 链接，胶囊 hover                                                                                                     |
| `NoticePage`         | 整页 Root 包装；居中 mono 大字 + 标题，可选 `warning` 渲染底部黑与默认黄 `#F8D800` 斜纹施工条（子站入口页使用，404 / 500 不传） |
| `Divider` / `Spacer` | 横竖分隔 / 弹性撑开                                                                                                             |

### 圆角 / 阴影

圆角按「组件层级 × 断点」取值：

| Token          | 用途                                                                                                               |
| -------------- | ------------------------------------------------------------------------------------------------------------------ |
| `rounded-full` | 胶囊按钮、导航图标按钮、头像、图标标签                                                                             |
| `rounded-4xl`  | 手机端全幅卡片（`ArticleContent`、`MomentPhoto`），`sm:` 起 `rounded-2xl`                                          |
| `rounded-2xl`  | 常规卡片（`Card`、`ArticleCard`、`StoryCard`、`MomentCard`、`ArchiveYearCard`）、抽屉右侧、手机端正文图片与 iframe |
| `rounded-xl`   | `sm:` 及以上正文图片与 iframe（`markdown.css`）                                                                    |
| `rounded-lg`   | 代码块、视频                                                                                                       |
| `rounded-md`   | 行内代码、搜索框、提示条、卡片封面图、抽屉宫格悬停底、tooltip、跳转链                                              |

- 卡片封面统一由 `ui/Image.astro` 的 `variant="cover"` 渲染（懒加载、`full-width`、渐显），尺寸与圆角由调用方传入。
- 卡片内封面图（`ArticleCard` / `StoryCard`）统一 `rounded-md`。
- 时刻详情照片及翻面遮罩：手机端 `rounded-2xl`，`sm:` 起 `rounded-md`。
- 阴影集中在悬浮卡片、抽屉与浮层，透明度压低。

---

## 八、图标与品牌

1. **favicon 构造**：1024×1024 圆形，135° 渐变（浅 → 深），无描边。
2. **UI 图标**：`astro-icon` + Remix Icon（`ri:` 前缀），导航图标使用闭合 / 打开双态 fill 图标（如 `ri:book-fill` / `ri:book-open-fill`）。

---

## 九、可访问性

- 焦点环全站统一 utility（见五）。
- 跳转链「跳到正文」指向 `#main`。
- 图标按钮使用 `sr-only` 文本或 `aria-label` / `title` 提供可访问名称；纯装饰图标 `aria-hidden="true"`；列表页补 `sr-only` 的 `<h1>`。
- 交互状态：列表页用 `aria-current="page"`、详情页所属分区用 `aria-current="true"`；抽屉触发器 `popovertarget` + `aria-controls`；照片翻转用 `<label for>` + `sr-only` checkbox（纯 CSS）。
- 日期一律 `<time datetime="YYYY-MM-DD">`。
- 横向滚动区可键盘聚焦（`tabindex="0"` + `focus-ring`）。
- 外链统一 `target="_blank" rel="nofollow noopener noreferrer"`（`linkProps`）。
- 主要触控目标（导航项、翻转按钮等）≥ 40px；`reset.css` 全局 `prefers-reduced-motion` 兜底。
