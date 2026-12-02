# UInk 1.1 正式版与规范三语翻译

## Goal

UInk 1.1 去掉 Beta 转为正式版；「使用 UInk 的软件」新增 InkCanvasForPDF 与 SCHOOL_TOOLS_PDF，四款软件都标注支持 UInk 1.1；`docs/standard/` 下全部页面及其图示组件完成 en-US 与 zh-TW 翻译，英文 / 繁中访客不再看到“暂未翻译”镜像页。

## Requirements

- R1（子任务 `12-02-uink-1-1-release`）：站内与发布物中 “UInk 1.1 Beta” 改为 “UInk 1.1”，删除“完成适配后冻结为正式版”等 Beta 期说明；UInk 1.0 Beta 作为历史名称保留。
- R2（同上）：概览页三语卡片新增两款软件，四张卡片都显示 `UInk 1.1` 徽章（只标版本，不标实现等级）。
- R3（子任务 `12-02-uink-spec-translate`）：22 个规范页翻译为 `docs/en-us/standard/**` 与 `docs/zh-tw/standard/**`，概览页译文同步更新。翻译以 R1 完成后的简体为原文。
- R4（子任务 `12-02-uink-diagrams-i18n`）：28 个图示组件的可见文字与无障碍文字按路由语言显示三语。
- 约束：最小改动；简体页面除 R1、R2 外视觉与内容不变；不提交，等用户确认。

## Acceptance Criteria

- [ ] 站点源码与生成物中不再出现 “UInk 1.1 Beta”（`media/` 下已发布的文章除外）。
- [ ] 三语概览页各有四张软件卡片，每张带 `UInk 1.1` 徽章，链接正确。
- [ ] `pnpm docs:build` 通过，无 `uink-spec-bundle` 警告；`dist/en-us/standard/**`、`dist/zh-tw/standard/**` 无镜像提示，canonical 指向自身。
- [ ] 三语规则编号集合一致；en-us / zh-tw 规范页站内链接与锚点全部可解析且停留在同一语言。
- [ ] 英文 / 繁中页面中的图示显示对应语言，桌面 1440 与移动 390 无溢出截断；简体图示无变化。
- [ ] 样例重新生成后 `.uink` 字节不变，`sha256sum -c` 全部通过。
