# Icons

图标项目。当前内容：从 [LobeHub Icons](https://icons.lobehub.com) 导入的全部静态 SVG 图标，主打 AI / LLM 模型与产品的品牌 logo。

## 来源

- 包：`@lobehub/icons-static-svg` v1.107.0（MIT 许可，许可证见 `LICENSE`）
- 图标文件：`icons/*.svg`，共 1001 个，覆盖 372 个品牌
- 仓库：https://github.com/lobehub/lobe-icons

## 文件命名

每个品牌按后缀区分变体，无后缀的是基础 logo（单色 `currentColor`）：

| 后缀 | 含义 | 数量 |
| --- | --- | --- |
| 无 | 基础 logo（单色） | 370 |
| `-color` | 品牌彩色版 | 256 |
| `-text` | 品牌文字 logo | 357 |
| `-brand` / `-brand-color` | 品牌专用变体 | 18 |

例：`openai.svg`、`openai-color.svg`（如有）、`claude.svg`、`claude-color.svg`、`claude-text.svg`、`deepseek.svg`、`qwen.svg`、`gemini.svg`。

SVG 规格：`viewBox="0 0 24 24"`，尺寸 `1em`，单色版用 `currentColor`，可直接用 CSS 控制大小与颜色；彩色版自带品牌色。

## 更新图标

重新拉取最新版静态包并覆盖：

```bash
cd /tmp && rm -rf lobe-update && mkdir lobe-update && cd lobe-update
npm pack @lobehub/icons-static-svg --silent
tar -xzf lobehub-icons-static-svg-*.tgz --strip-components=1 \
  -C <项目根目录> package/icons
```
