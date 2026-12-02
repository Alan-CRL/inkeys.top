# UInk 1.1 转正式版与支持软件卡片

## Goal

去掉 UInk 1.1 的 Beta 状态，概览页新增两款支持软件，四款都标注 UInk 1.1。父任务：`12-02-uink-1-1-release-i18n`。

## Requirements

- `docs/standard/intro.md`：tip 标题 `UInk 1.1 Beta` → `UInk 1.1`。
- `docs/standard/version.md`：当前版本 tip 只写 “UInk 1.1，`Header.version = 11`。”；版本表 `11` 行为 `UInk 1.1`；**VER-8** 编号保留，改为“UInk 1.1 已冻结为正式版。此后任何不兼容修改都必须使用新的 `version`。”；`1.0 Beta` 是历史名，保留。
- `docs/standard/conformance.md`：`::: warning Beta` 段改为中性 `::: tip`，只保留“期望结果与规范正文不一致时以规范正文为准，并请反馈”。
- `docs/.vuepress/plugins/uinkSpecBundle.ts`：单文件规范与 llms.txt 中的 `UInk 1.1 Beta` → `UInk 1.1`；1.0 Beta 存档字样保留。
- `scripts/uink-fixtures/build.mjs`：manifest `format` → `UInk 1.1 conformance fixtures`，重新生成样例。
- 三语 `standard/README.md`：新增 InkCanvasForPDF（https://github.com/Eason-2012/InkCanvasForPDF）、SCHOOL_TOOLS_PDF（https://github.com/me13354091017/SCHOOL_TOOLS_PDF）卡片；四张卡片标题旁显示主题内置 `<Badge text="UInk 1.1" />`（`LinkCard` 的 title 为 v-html，徽章经 `#title` 插槽放入）。
- 不改 `levels.md` 的「典型实现」列，不改 `media/` 下已发布文章。

## Acceptance Criteria

- [ ] `grep -rn "1.1 Beta"` 在 `docs/`（不含 dist / .temp / .cache）与 `scripts/` 下无结果。
- [ ] 样例重新生成后 `git diff` 只有 `fixtures.json` 的 `format` 行；`sha256sum -c SHA256SUMS.txt` 全部 OK。
- [ ] 三语概览页四张卡片带徽章、链接正确、描述准确。
