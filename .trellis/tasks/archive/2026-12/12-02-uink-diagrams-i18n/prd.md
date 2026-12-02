# UInk 图示组件三语化

## Goal

`docs/.vuepress/theme/components/UInk/diagrams/*.vue` 的 28 个图示（以及 `UInkFigure.vue` 若有可见文字）按路由语言显示 zh-CN / zh-TW / en-US。父任务：`12-02-uink-1-1-release-i18n`。可与 `12-02-uink-1-1-release` 并行。

## Requirements

- 所有可见文字、SVG `<text>`、`aria-label`、`title`、读数区文字进入组件内的 `COPY: Record<Locale, …>` 字典，通过 `useLocale()` 选择（SSR 与客户端一致）。
- 逻辑判断不依赖显示文字（中文字符串作为状态值的地方改为稳定的英文 key）。
- 简体文案逐字不变，简体图示视觉零变化。
- 术语遵循父任务 `research/terminology.md`，与规范页译文一致。
- 英文较长时只在该组件内调整换行 / 字号 / 布局，且只影响需要的语言或对简体无可见影响。

## Acceptance Criteria

- [ ] 28 个组件都使用 `useLocale()`；`grep` 中文只出现在 `COPY['zh-CN']` / `COPY['zh-TW']` 与注释中。
- [ ] `pnpm docs:build` 通过。
- [ ] 英文 / 繁中页面截图（1440、390）无溢出、截断、重叠；简体截图与改动前一致。
