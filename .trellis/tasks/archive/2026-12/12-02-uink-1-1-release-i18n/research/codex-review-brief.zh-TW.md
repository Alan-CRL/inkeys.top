# Codex review brief: UInk spec translation — zh-TW

You are reviewing a finished translation. **Read-only.** Do not modify any file. Report findings only.

## Context

Repository: D:\Project\Inkeys\website (VuePress site). `docs/standard/**` is the **source** UInk 1.1 file-format specification in Simplified Chinese (zh-CN). It was just translated into Traditional Chinese for Taiwan (zh-TW) at `docs/zh-tw/standard/**` (same relative paths, 23 pages). The 28 diagram components `docs/.vuepress/theme/components/UInk/diagrams/*.vue` hold their text in a `COPY: Record<Locale, …>` dictionary; review their `'zh-TW'` branch against the `'zh-CN'` branch too.

File pairs (source → translation), all 23:
README, intro, quick-start, levels, compatibility, file/main, incremental, file/extra, blocks/header, blocks/headerextension, blocks/device, blocks/canvas, blocks/ink, blocks/shape, blocks/media, blocks/clear, common/color, common/nib, type, appendix/shape-presets, conformance, version, glossary
(`docs/standard/<p>.md` → `docs/zh-tw/standard/<p>.md`).

Terminology table the translators followed: `.trellis/tasks/12-02-uink-1-1-release-i18n/research/terminology.md`. Translation rules: `.trellis/tasks/12-02-uink-spec-translate/design.md`.

## Settled decisions — do NOT re-litigate

- Rule IDs (`INK-11` …), block/field names, code, values, sample file names, `<!-- visual: … -->` comments stay untranslated. Mechanical checks already passed: rule-ID sets identical across locales, every in-site link and `#anchor` resolves (checked on the built site), table row counts match.
- Brand "Inkeys" (not 智绘教Inkeys). Links stay in the same locale; asset links (`/dist-standard/**`, `/standard/llms.txt`) keep root paths; links to the single-file spec carry "（簡體中文）".
- Descriptive strings inside example code blocks were translated on purpose (keys and numbers unchanged).
- Taiwan usage, not character conversion (檔案, 軟體, 實作, 預設, 支援, 相容, 物件, 螢幕, 儲存, 欄位, 範例, 橡皮擦, 投影片, 批註). Levels: 核心級 / 基礎級 / 標準級 / 完整級 / Inkeys 附加級. 撤回/重做 → 復原 / 取消復原; 崩溃恢复 → 當機復原; 注册表 → 登錄表; quotes use 「」.

## What to check (priority order)

A. **Meaning errors (must fix)**: any place where the translation changes normative meaning — wrong normative strength (必须/不得/应/可以 → 必須 / 不得 / 應 / 可以), negation flipped, conditions/scope changed, numbers/units/ranges altered, a sentence or list item or table cell omitted or added, wrong level name, wrong referent.
B. **Technical terminology (should fix)**: inconsistent or wrong terms across pages (the same zh-CN term rendered differently without reason), deviations from the terminology table, terms that would mislead an implementer.
C. **Diagram dictionaries (should fix)**: in each diagram's `'zh-TW'` branch, mistranslations or inconsistencies with the page text it illustrates.
D. **Fluency (optional)**: wording that is clearly unnatural for Traditional Chinese for Taiwan (zh-TW) technical readers (Mainland wording that slipped through, e.g. 文件 meaning file, 默认, 支持, 兼容, 信息, 视频, 屏幕; any Simplified characters). Only list clear cases; don't rewrite style wholesale.

## Output

Write the report in Simplified Chinese (quote source and translation snippets verbatim). Group by A/B/C/D. For each item: file path + line number, the source snippet, the current translation, the problem, and a concrete replacement. If a section has no findings, say "无". End with a short overall assessment and a count per section. Only report what you verified by reading both texts; no guesses.
