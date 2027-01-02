# AGENTS.md — 项目代码风格指南

> 本文件供 AI 编码助手（Claude Code、Cursor、Codex 等）和人类开发者阅读。
> 在本项目中进行代码编写、修改、重构时，**必须**遵循以下规则。

---

## 项目概览

- **类型**：Astro 7 个人博客网站
- **语言**：TypeScript（strict 模式）
- **包管理器**：bun
- **CSS**：Tailwind CSS v4（utility-first，无手写 CSS 类）
- **内容**：MDX（Astro Content Collections）
- **部署**：Vercel

## 技术栈约定

- 使用 Astro 组件（`.astro`），不引入 React（`.tsx`）
- 使用 `dayjs` 处理所有日期，统一从 `@libs/dayjs` 导入（已配置中文 locale 与 relativeTime 插件），格式化为中文 `YYYY 年 MM 月 DD 日`
- 图标统一使用 `astro-icon` + Remix Icon（`ri:` 前缀）
- 图片使用 `astro:assets`：正文与卡片经 `ui/Image.astro` 封装，时刻详情与二维码直接用 `astro:assets` 的 `Image`
- 样式覆盖使用 Tailwind v4 的 `@reference "tailwindcss"` + `@apply`

---

## 一、基础格式

| 规则 | 约定 |
|---|---|
| 缩进 | 2 个空格，禁止 Tab |
| 分号 | **一律不使用分号** |
| 引号 | 统一单引号 `'...'` |
| 尾随逗号 | 多行对象 / 数组使用尾随逗号 |
| 花括号 | 函数 `{` 不换行（K&R 风格） |
| 空行 | 函数之间空一行；import 块与代码之间空一行 |
| 行宽 | 优先保持行宽 ≤ 80 字符，必要时换行 |

### 示例

```ts
export const groupArticlesByYear = (
  articles: Article[],
): {
  year: number
  articles: Article[]
}[] => {
  const groups: Record<number, Article[]> = {}

  articles.forEach(article => {
    const year = article.date.created.getFullYear()
    if (!groups[year]) {
      groups[year] = []
    }
    groups[year].push(article)
  })

  return Object.entries(groups)
    .map(([year, articles]) => ({
      year: parseInt(year),
      articles: articles.sort(
        (a, b) => dayjs(b.date.created).unix() - dayjs(a.date.created).unix(),
      ),
    }))
    .sort((a, b) => b.year - a.year)
}
```

---

## 二、命名规则

| 场景 | 规则 | 示例 |
|---|---|---|
| 变量 / 函数 | camelCase | `groupArticlesByYear` |
| 类型 / 接口 | PascalCase | `Article`, `Props` |
| 常量 | camelCase（禁止全大写） | `pages`, `redirects` |
| 组件文件 | PascalCase | `ArticleCard.astro` |
| 工具 / 数据文件 | camelCase | `utils.ts`, `configs.ts` |
| 目录 | 全小写 | `src/components/layout/nav/` |
| Content Collection key | 中文名称 | `文章`, `专题`, `时刻` |
| 路径别名 | `@` + 目录名 | `@components/*`, `@libs/*` |

### 路径别名（tsconfig.json 已配置）

```
@assets/*      → ./src/assets/*
@components/*  → ./src/components/*
@content/*     → ./src/content/*
@libs/*        → ./src/libs/*
@pages/*       → ./src/pages/*
@src/*         → ./src/*
```

---

## 三、Import 顺序

按以下优先级分组，每组之间空一行：

```
1. 本地模块（@components / @libs 别名）— 按字母顺序
2. Astro 内建模块（astro:content / astro:assets / astro:transitions）
3. 第三方库（如 `astro-icon`）
4. 类型导入（用 import type 标注）
5. 副作用导入（如 CSS）
```

### 示例

```ts
import Divider from '@components/ui/Divider.astro'
import Spacer from '@components/ui/Spacer.astro'
import dayjs from '@libs/dayjs'
import { getCollection, render } from 'astro:content'
import { Icon } from 'astro-icon/components'
import type { MarkdownHeading } from 'astro'
import type { Article } from '@src/content'
```

---

## 四、Astro 组件模式

### 1. 组件骨架

每个 `.astro` 组件的 frontmatter 按以下顺序组织：

```astro
---
// 1. 导入（按第三节顺序）
// 2. 定义 interface Props
interface Props {
  // ...
}

// 3. 解构 Astro.props（class 属性重命名为 className）
const { name, class: className } = Astro.props

// 4. 前置逻辑（默认值、计算、条件判断）
---

<!-- 模板 -->
```

### 2. Props 定义

- 使用 `interface Props`（禁止 `type Props`）
- `class` 作为可选样式穿透属性，解构时**必须**重命名为 `className`
- 可选属性用 `?` 标记，并设置默认值
- 组件 Props 尽量使用**单个单词**（如 `active`、`current`、`popover`、`variant`），避免 `isXxx`、`xxxId` 等复合命名

```astro
---
interface Props {
  orientation?: 'horizontal' | 'vertical'
  class?: string
}

const { orientation = 'horizontal', class: className } = Astro.props
---
```

### 3. class:list 合并模式

对外接受样式的组件通过 `class` 属性透传，并在 `class:list` 数组**末尾**拼接：

```astro
<element
  class:list={[
    'z-1',
    'w-full',
    // ... 其他 Tailwind 类
    className,  // ← 外部传入的类名最后拼接
  ]}
>
```

### 4. Slot 命名约定

使用**语义化 slot 名称**表达用途，默认 slot 作为内容主体：

| Slot 名称 | 含义 |
|---|---|
| `default` | 内容主体 |

示例：

```astro
<NavDrawer id="site-navigation" label="站点导航">
  <!-- 抽屉内容 -->
</NavDrawer>
```

### 5. 条件渲染

- 使用三元表达式，多条件时**第二层缩进 4 个空格**（比外层多 2 个）：

```ts
const currentList = currentPath.startsWith('/archives')
  ? '/archives'
  : currentPath.startsWith('/stories')
    ? '/stories'
    : currentPath.startsWith('/moments')
      ? '/moments'
      : '/'
```

- JSX 中使用 `&&` 进行布尔条件渲染；有 else 分支时用三元
- 外部链接统一加 `target="_blank"` + `rel="nofollow noopener noreferrer"`：

```astro
target={href.startsWith('http') ? '_blank' : '_self'}
rel={href.startsWith('http') ? 'nofollow noopener noreferrer' : ''}
```

---

## 五、TypeScript 风格

- 使用严格模式（`astro/tsconfigs/strict`）
- **必须**使用 `import type` 导入纯类型（禁止混用）
- 工具函数**必须**显式标注返回类型
- 使用联合类型（如 `'horizontal' | 'vertical'`）表达有限取值
- 使用 `as const` 冻结常量对象
- interface 属性末尾不加分号，用换行分隔

```ts
export const getReadingStats = (
  content: string,
): { wordCount: number; readingTime: number } => {
  const cleanContent = content
    .replace(/```[\s\S]*?```/g, '')
    // ...
  return { wordCount, readingTime }
}
```

---

## 六、CSS / Tailwind 风格

### 1. 样式策略

- **优先使用 Tailwind utility class**，通过 `class:list` 数组传递
- **禁止**在组件中手写普通 CSS 类（除非是 `@reference` + `@apply` 的全局覆盖，或 Tailwind 无法表达的组件内规则，如 Popover 状态、伪元素、动态渐变）
- 组件内规则放进组件 `<style>`，通过 `@reference "tailwindcss"` + `@apply` 复用 utility；需要传入 prop 时，只在单个容器上用 `style` 属性设置 CSS 自定义属性（如 `style={`--accent: ${color}`}`），禁止用 `style` 属性拼接整段样式
- 自定义设计变量在 `src/components/layout/Root.astro` 的 `@theme` 中定义
- Markdown 正文排版统一由 `src/libs/markdown.css` 承担（`[data-markdown] :where(...)` + `@apply`，落在 `components` 层），需要引入时用 `import '@libs/markdown.css'`，正文容器加 `data-markdown`；MDX 组件映射只保留特例（`h1` 换 `'template'` 隐藏、`a` 换 `Link`、`img` 换 `Image`、`table` 换 `Table`，wrapper 承担滚动与焦点）；`Image` 默认正文样式（`variant="content"`，点击放大），卡片封面传 `variant="cover"`；正文首个非 `template` 子元素的 `margin-top` 由 `markdown.css` 归零

### 2. Tailwind 类习惯

- 使用 Tailwind v4 的任意数值单位：`px-5.5`, `w-18`, `h-4.5`, `max-w-144`
- 使用任意值语法处理复杂计算：`w-[calc(100%+(--spacing(8)))]`
- 暗色模式统一使用 `dark:` 前缀
- 焦点样式统一使用 `Root.astro` 定义的 utility：`focus-ring`（:focus-visible）、`focus-within-ring`（:focus-within）、`peer-focus-ring`（`.peer:focus-visible ~` 兄弟元素），颜色固定 `yellow-500 / yellow-400`，禁止在组件里手写 outline 颜色
- 过渡动画统一：`transition-all` 或 `transition-colors` / `transition-shadow` / `transition-transform`

### 3. 常用样式模式

```astro
class:list={[
  'z-1',
  'w-full max-w-144',
  'mx-auto my-0 p-0',
  'flex flex-col gap-4 flex-1 items-center justify-center',
  'list-none',
]}
```

### 4. 组件内全局样式覆盖

```astro
<style>
  @reference "tailwindcss";

  article :global(.wrapper) {
    @apply -mx-4 my-4;
    width: calc(100% + 2rem);
  }
</style>
```

### 5. 主题色板

| 用途 | 颜色 |
|---|---|
| 主站 | `#F8D800` / `#FDEB71`（黄色，深色端 / 浅色端） |
| 代码可行（dev） | `#03A9F4` / `#80D7FF`（蓝色） |
| 时间之外（lab） | `#F44336` / `#FF8282`（红色） |
| 越过长城（server） | `#28C76F` / `#81FBB8`（绿色） |
| 背景 | `neutral-100`（亮） / `neutral-900`（暗） |
| 卡片 | `white`（亮） / `neutral-850`（暗） |

站点强调色以各站 favicon 渐变（浅 → 深）为准，页面把颜色传给
`Root` 等组件作为站点主题信息；`NoticePage` 底部施工条统一使用
默认黄 `#F8D800`，不随站点色变化；焦点环全站固定使用
`yellow-500 / yellow-400`。

---

## 七、函数与逻辑风格

- 使用 **`export const` + 箭头函数**（禁止 `function` 声明）
- 使用**链式调用**，多行时每行一个操作
- 函数名用动词短语，语义化命名，**自文档化，不写注释**
- 数据转换优先使用 `map / filter / sort / reduce`，禁止 for 循环
- 排序统一使用 `dayjs().unix()` 比较

```ts
moments
  .map(moment => moment.data)
  .sort((a, b) => dayjs(b.date).unix() - dayjs(a.date).unix())
```

---

## 八、目录结构约定

```
src/
├── assets/          # 静态资源（图片等）
├── components/
│   ├── app/         # 子站专用组件（dev / lab / server，如 dev/ContributionGraph）
│   ├── layout/      # 布局组件（Root / Footer / NoticePage）/ nav（NavBar / NavDrawer / NavLinkGroup / NavMenu）
│   ├── notebook/    # 博客业务组件（Layout / article / story / moment / widget）
│   └── ui/          # 基础 UI 组件（Card / Divider / Image / Link / Spacer / Table / Tooltip）
├── content/         # MDX 内容（按年份 / 分类组织）
├── libs/            # 工具函数与配置数据
└── pages/           # 页面路由（.astro + .ts 混合）
```

新增组件时**必须**按职责放入对应目录：

- 通用 / 无业务含义 → `ui/`
- 页面骨架 / 导航 → `layout/`（导航相关放 `layout/nav/`）
- 文章、时刻、专题相关 → `notebook/`（主布局 `notebook/Layout.astro` 保持原路径；`notebook/widget/` 放正文内嵌组件与抽屉内组件，如 `BilibiliPlayer` / `SearchBar` / `WeChatQRCode`）
- 子站专用组件（`dev` / `lab` / `server`）→ 统一放 `app/`（按子站分目录，如 `app/dev/ContributionGraph`）
- 独立站点入口页：`dev.astro` 为正式页面（`prerender = false`，由 Vercel ISR 刷新）；`/lab`、`/server` 施工中，使用 `pages/` 下的 `lab.astro` / `server.astro` + `layout/NoticePage.astro`

---

## 九、必须避免的写法

| ❌ 禁止 | ✅ 应该 |
|---|---|
| 使用分号 `;` | 不加分号 |
| 双引号 `"..."`（除非字符串内容含单引号） | 单引号 |
| 4 空格 / Tab 缩进 | 2 空格 |
| `function fn() {}` 声明 | `const fn = () => {}` |
| `type Props = ...` | `interface Props` |
| 全大写常量 `CONSTANT_NAME` | camelCase 常量 |
| 手写普通 CSS 类 | Tailwind utility class |
| `for` 循环 | `.map() / .filter() / .reduce()` |
| 非必要注释解释代码 | 语义化命名自文档化 |
| `import { type X }` 混用 | 单独 `import type` 语句 |

---

## 十、其他约定

- 日期展示用 dayjs，常规格式为 `dayjs(date).format('YYYY 年 MM 月 DD 日')`；存档列表 `MM/DD`、时刻页标题 `YYYY-MM-DD` 等例外见 `DESIGN.md`
- 相对时间用 `dayjs(date).fromNow()`（locale 与插件由 `@libs/dayjs` 统一配置）
- README 保持简洁，仅说明项目用途与协议
- 包管理脚本统一使用 `bunx --bun` 前缀
- 内容 frontmatter 字段按 `content.config.ts` 的 schema 定义，不得遗漏
- MDX 中使用 `![alt](path)` 语法，页面渲染时由自定义组件接管

---

*本指南由 AGENTS.md 定义，修改代码前请先阅读并遵循上述规则。*