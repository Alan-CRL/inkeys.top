# 实施计划

## 步骤

1. 补 `docs/.vuepress/theme/components/Community/copy.ts` 的 zh-TW、en-US 字典（R4）。
2. 翻译 `link.md`、`community.md`（含 `<SponsorPanel>` 插槽中的段落）→ `docs/zh-tw/`、`docs/en-us/`。
3. 翻译知识库 5 页 → `docs/zh-tw/tutorial/`、`docs/en-us/tutorial/`（R3、R6）。
4. 翻译 `version/introduction/pptcom3.md` → 两种语言，手记部分写摘要并链接简体原文（R2）。
5. 自查术语与品牌（R5）：在译文中搜索“智绘教”“联动助手”，以及常见简体字残留。
6. 文件编码 UTF-8、换行与仓库现有文件一致（工作区 CRLF，仓库 LF）。

## 验证

- 隔离构建：`NODE_ENV=production npx vuepress build docs --dest node_modules/.i18n-build/dist --temp … --cache …`（不加 clean 参数，`pnpm start` 正在运行）；检查日志中 mirror pages 计数为 zh-TW 16、en-US 16。
- 无头 Edge（Playwright）检查 16 个页面：无“尚未翻译”提示、链接保持语言前缀、无 pageerror；抽查 1440 / 390 截图。
- 完成后重启终端标签 c1 的 `pnpm start`，让开发服务器识别新译文。

## 完成前

- 如有新经验，更新 `.trellis/spec/frontend/i18n-guidelines.md`。
- 未经用户授权不提交。
