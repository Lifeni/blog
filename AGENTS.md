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

- 使用 Astro 组件（`.astro`）为主，React（`.tsx`）仅在必要时使用
- 使用 `dayjs` 处理所有日期，格式化为中文 `YYYY 年 MM 月 DD 日`
- 图标统一使用 `astro-icon` + Remix Icon（`ri:` 前缀）
- 图片使用 `astro:assets` 的 `Image` 组件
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
        (a, b) => b.date.created.getTime() - a.date.created.getTime(),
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
| 组件文件 | PascalCase | `ArticleLink.astro` |
| 工具 / 数据文件 | camelCase | `utils.ts`, `configs.ts` |
| 目录 | 全小写 | `src/components/ui/markdown/heading/` |
| Content Collection key | 中文名称 | `文章`, `专题`, `存档`, `时刻` |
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
3. 第三方库（dayjs, medium-zoom 等）
4. 类型导入（用 import type 标注）
5. 副作用导入（如 CSS、dayjs locale / plugin）
```

### 示例

```ts
import Divider from '@components/ui/Divider.astro'
import Spacer from '@components/ui/Spacer.astro'
import { getCollection, render } from 'astro:content'
import type { MarkdownHeading } from 'astro'
import { Icon } from 'astro-icon/components'
import dayjs from 'dayjs'
import 'dayjs/locale/zh-cn'
import relativeTime from 'dayjs/plugin/relativeTime'
import type { Article } from 'src/content'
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

所有组件接受 `class` 属性，并在 `class:list` 数组**末尾**拼接：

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

使用**符号化 slot 名称**表达位置语义（这是本项目的独特惯例）：

| Slot 名称 | 含义 |
|---|---|
| `<--` | 左侧区域 |
| `>-<` | 中间区域 |
| `-->` | 右侧区域 |
| `@` | 图标 / 标记位置 |
| `<#>` | 内容主体 |
| `[+]` | 扩展 / 附加区域 |

示例：

```astro
<NavBar position="<--" items={{ '>-<': pages.map(...) }}>
  <SideBar slot="<--">...</SideBar>
</NavBar>

<PageInfo slot="[+]" text="近期文章" code={allArticles.length} />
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
- **禁止**在组件中手写普通 CSS 类（除非是 `@reference` + `@apply` 的全局覆盖）
- 自定义设计变量在 `src/components/layout/Root.astro` 的 `@theme` 中定义

### 2. Tailwind 类习惯

- 使用 Tailwind v4 的任意数值单位：`px-5.5`, `w-18`, `h-4.5`, `max-w-144`
- 使用任意值语法处理复杂计算：`w-[calc(100%+(--spacing(8)))]`
- 暗色模式统一使用 `dark:` 前缀
- 焦点样式统一：`focus-visible:outline-yellow-500 dark:focus-visible:outline-yellow-400 focus-visible:outline-4 focus-visible:outline-offset-1`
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
| 主站 | `#feec44`（黄色） |
| 代码可行（dev） | `#f75248`（红色） |
| 时间之外（lab） | `#f75248`（红色） |
| 越过长城（server） | `#40d583`（绿色） |
| 背景 | `neutral-100`（亮） / `neutral-900`（暗） |
| 卡片 | `white`（亮） / `neutral-850`（暗） |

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
│   ├── app/         # 应用级组件（lab / dev / server）
│   ├── layout/      # 布局组件（Root / NavBar / SideBar / Footer）
│   ├── notebook/    # 业务组件（article / story / moment / widget）
│   └── ui/          # 基础 UI 组件（Card / Divider / Spacer / Placeholder）
│       └── markdown/ # MDX 渲染覆盖组件（按 HTML 元素拆分）
├── content/         # MDX 内容（按年份 / 分类组织）
├── libs/            # 工具函数与配置数据
└── pages/           # 页面路由（.astro + .ts 混合）
```

新增组件时**必须**按职责放入对应目录：

- 通用 / 无业务含义 → `ui/`
- 页面骨架 / 导航 → `layout/`
- 文章、时刻、专题相关 → `notebook/`
- 独立应用子页面 → `app/`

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

- 日期展示用 dayjs + 中文格式：`dayjs(date).format('YYYY 年 MM 月 DD 日')`
- 相对时间用 `dayjs.plugin(relativeTime)` + `locale('zh-cn')`，如 `dayjs(date).fromNow()`
- README 保持简洁，仅说明项目用途与协议
- 包管理脚本统一使用 `bunx --bun` 前缀
- 内容 frontmatter 字段按 `content.config.ts` 的 schema 定义，不得遗漏
- MDX 中使用 `![alt](path)` 语法，页面渲染时由自定义组件接管

---

*本指南由 AGENTS.md 定义，修改代码前请先阅读并遵循上述规则。*