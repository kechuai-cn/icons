# Icons

图标项目，收录 AI / LLM 模型与产品的品牌 logo，供后续项目使用。

## 来源说明

本项目的**部分原始文件**来自 [LobeHub Icons](https://icons.lobehub.com)：

- 来源包：`@lobehub/icons-static-svg` v1.107.0
- 仓库：https://github.com/lobehub/lobe-icons
- 许可：MIT，Copyright © 2023 LobeHub

其余图标可能来自其他图标库、公开来源，或由本项目自行绘制；其来源在各自文件处另行标注。

## 文件命名

文件名即品牌名（小写 kebab-case），按后缀区分变体，无后缀的是基础 logo（单色 `currentColor`）：

| 后缀 | 含义 |
| --- | --- |
| 无 | 基础 logo（单色） |
| `-color` | 品牌彩色版 |
| `-text` | 品牌文字 logo |
| `-brand` / `-brand-color` | 品牌专用变体 |

例：`openai.svg`、`claude.svg`、`claude-color.svg`、`claude-text.svg`、`deepseek.svg`、`qwen.svg`、`gemini.svg`。

SVG 规格：`viewBox="0 0 24 24"`，尺寸 `1em`，单色版用 `currentColor`，可直接用 CSS 控制大小与颜色；彩色版自带品牌色。
