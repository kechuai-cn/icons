# Kechuai Icons

AI / LLM 品牌图标集合。仓库以 pnpm monorepo 组织：`packages/core/src/svg/` 是唯一的图标源文件目录（core 包），生成器将其输出为 TS 源码（Astro 包为 `.astro` 组件），再由 `tsc` 构建成可被原生 JS、React、Vue、Astro 按需导入的产物，并附带一个 Astro 静态文档站。

- 图标数量：1001 个 SVG，覆盖 360 个品牌
- 变体：基础（单色 `currentColor`）、`-color`、`-text`、`-text-cn`、`-brand`、`-brand-color`
- 四个框架包均为 ESM、`sideEffects: false`，按文件名子路径导入即可实现按需加载

## 目录结构

```
.
├── packages/
│   ├── core/                  # @kechuai/icons-core     源 SVG（1001 个，唯一真源）
│   ├── vanilla/               # @kechuai/icons-vanilla  原生 JS / SVG 字符串 + 元数据
│   ├── react/                 # @kechuai/icons-react    React 组件
│   ├── vue/                   # @kechuai/icons-vue      Vue 3 组件
│   └── astro/                 # @kechuai/icons-astro    Astro 组件
├── tools/generate/            # 内部生成器：core 的 SVG → 各包 TS / Astro 源码
└── apps/docs/                 # @kechuai/icons-docs     Astro 静态文档站
```

各包的 `src/icons/` 是生成器输出的 TS（或 `.astro`）源码，由 `pnpm generate` 整体重建，请不要手动编辑；手写运行时代码位于各包 `src/runtime.ts`。vanilla、react、vue 三个包通过 `tsc` 编译到各自的 `dist/`（JS + d.ts + sourcemap，已加入 `.gitignore`），`exports` 指向 `dist/`，发布时 `prepack` 会自动构建。

## 快速开始

需要 Node.js ≥ 20 与 pnpm 12。

```bash
pnpm install         # 安装工作区依赖
pnpm generate        # 从 packages/core/src/svg 重新生成各包源码
pnpm build:packages  # 用 tsc 将 vanilla / react / vue 编译到各自的 dist/
pnpm dev             # 生成 + 构建包 + 启动文档站开发服务器
pnpm build           # 生成 + 构建包 + 构建静态文档站
pnpm preview         # 本地预览构建产物
pnpm typecheck       # 类型检查
```

## 按需导入

导入路径即 SVG 文件名（去掉 `.svg`），例如 `openai`、`claude-color`、`alibaba-text-cn`。

```js
// 原生 JS / 任意框架
import openai from '@kechuai/icons-vanilla/openai';
document.body.insertAdjacentHTML('beforeend', openai);
```

```tsx
// React
import OpenAI from '@kechuai/icons-react/openai';
<OpenAI size={24} color="currentColor" />;
```

```vue
<!-- Vue 3 -->
<script setup>
import OpenAI from '@kechuai/icons-vue/openai';
</script>
<template>
  <OpenAI :size="24" />
</template>
```

```astro
---
// Astro
import OpenAI from '@kechuai/icons-astro/openai';
---
<OpenAI size={24} />
```

三个组件包都接受 `size`（设置 `font-size`，图标按 em 缩放）、`color`（覆盖 `currentColor`）与任意 SVG 属性，其余属性透传到根 `<svg>`。

原始 SVG 文件也可从 core 包按 `@kechuai/icons-core/svg/openai.svg` 直接引用；需要枚举全部图标时可用 vanilla 包的辅助 API（会引入全部图标，不适合按需场景）：

```js
import { icons } from '@kechuai/icons-vanilla/metadata';
import { getIcon, hasIcon } from '@kechuai/icons-vanilla';

getIcon('openai'); // SVG 字符串，不存在时返回 null
```

## 文件命名

文件名即图标 id（小写 kebab-case），后缀表示变体：

| 后缀 | 含义 |
| --- | --- |
| 无 | 基础 logo（单色 `currentColor`） |
| `-color` | 品牌彩色版 |
| `-text` | 品牌文字 logo |
| `-text-cn` | 中文文字 logo |
| `-brand` / `-brand-color` | 品牌专用变体 |

SVG 规格：基础图标 `viewBox="0 0 24 24"`、`1em` 尺寸；文字图标保留自身宽高比。组件名由 id 转成 PascalCase，例如 `alibaba-text-cn` → `AlibabaTextCn`。

## 添加或更新图标

1. 将 SVG 放入 `packages/core/src/svg/<id>.svg`，命名遵循上表。
2. 运行 `pnpm generate`，生成器会把四个包的源码整体重建为 TS / Astro。
3. 运行 `pnpm build`（构建各包 `dist/` 并生成文档站），确认无误后提交源文件即可。

## 部署文档站

文档站是纯静态 Astro 项目，产物在 `apps/docs/dist/`，可直接托管到 Cloudflare Pages、GitHub Pages 或任意静态服务器。构建命令 `pnpm build`，输出目录 `apps/docs/dist`。本地可用 `pnpm preview` 检查产物。

## 来源与许可

部分原始文件来自 [LobeHub Icons](https://icons.lobehub.com)（来源包 `@lobehub/icons-static-svg` v1.107.0，仓库 https://github.com/lobehub/lobe-icons，MIT，Copyright © 2023 LobeHub）；其余图标可能来自其他图标库、公开来源或由本项目自行绘制，来源在各自文件处另行标注。

本项目代码与整理成果采用 [MIT License](./LICENSE)，Copyright © 2026 kechuai.cn。
