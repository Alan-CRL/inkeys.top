# UInk 规范页 en-US / zh-TW 翻译

## Goal

把 `docs/standard/` 下除概览页外的 22 个规范页翻译为 en-US 与 zh-TW，并更新已有的两份概览页译文。父任务：`12-02-uink-1-1-release-i18n`。依赖 `12-02-uink-1-1-release` 先完成（以转正式版后的简体为原文）。

## Requirements

- 新文件位于 `docs/en-us/standard/<同路径>.md` 与 `docs/zh-tw/standard/<同路径>.md`。
- 内容完整对应原文：不删减、不增补、不改写规范含义；规则编号、字段、代码、示例数据不变。
- 链接与锚点停留在同一语言；资源链接保留根路径。
- 术语遵循父任务 `research/terminology.md`；zh-TW 使用台湾用语。
- en-us 概览页去掉 “(in Chinese)” 等已过时的说明（单文件规范仍是简体，保留说明）。

## Acceptance Criteria

- [ ] 44 个新文件 + 2 个更新的概览页。
- [ ] 每个语言目录的规则编号定义集合与简体一致，无重复、无未定义引用。
- [ ] 构建后 en-us / zh-tw 规范页无镜像提示；站内链接与 `#锚点` 全部可解析。
- [ ] en-us 正文（代码以外）无汉字残留；zh-TW 无简体字残留。
