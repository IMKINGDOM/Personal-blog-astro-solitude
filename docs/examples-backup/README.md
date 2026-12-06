# 示例内容备份

删除前的原始示例内容，供日后学习参考。**本目录不被 Astro 处理，不会出现在博客前台。**

## 目录内容

| 路径 | 内容 |
|---|---|
| `posts/` | 15 篇主题示例文章 + `_template.md`（写作模板）+ `draft.md`（草稿演示），共 17 个文件，原样保留 |
| `data/brevity.json` | 删除前的完整微言琐记数据（8 条，含 4 条示例动态） |
| `img/demo/` | 示例配图 31 张（Gallery 图库、示例文章封面） |

## 如何查看

- 文章：直接用 Markdown 编辑器打开 `posts/` 下的文件。
- 动态：用文本编辑器打开 `data/brevity.json`。
- 配图：直接浏览 `img/demo/`。

## 如何恢复

1. 恢复单篇示例文章：
   ```bash
   git checkout before-remove-demos -- src/content/posts/<文件名>
   ```
2. 恢复全部示例：
   ```bash
   git checkout before-remove-demos -- src/content/posts/ src/data/brevity.json
   ```
3. 也可直接从本目录复制回 `src/content/posts/`（需保留原 frontmatter）。

## 备注

- 备份时点：2026-12-06。
- Git tag：`before-remove-demos`。
- 桌面兜底文件：`博客整站状态备份_2026-12-06.html`（含首页截图与完整清单）。
