# Codex review brief: UInk spec translation — en-US

You are reviewing a finished translation. **Read-only.** Do not modify any file. Report findings only.

## Context

Repository: D:\Project\Inkeys\website (VuePress site). `docs/standard/**` is the **source** UInk 1.1 file-format specification in Simplified Chinese (zh-CN). It was just translated into English (en-US) at `docs/en-us/standard/**` (same relative paths, 23 pages). The 28 diagram components `docs/.vuepress/theme/components/UInk/diagrams/*.vue` hold their text in a `COPY: Record<Locale, …>` dictionary; review their `'en-US'` branch against the `'zh-CN'` branch too.

File pairs (source → translation), all 23:
README, intro, quick-start, levels, compatibility, file/main, incremental, file/extra, blocks/header, blocks/headerextension, blocks/device, blocks/canvas, blocks/ink, blocks/shape, blocks/media, blocks/clear, common/color, common/nib, type, appendix/shape-presets, conformance, version, glossary
(`docs/standard/<p>.md` → `docs/en-us/standard/<p>.md`).

Terminology table the translators followed: `.trellis/tasks/12-02-uink-1-1-release-i18n/research/terminology.md`. Translation rules: `.trellis/tasks/12-02-uink-spec-translate/design.md`.

## Settled decisions — do NOT re-litigate

- Rule IDs (`INK-11` …), block/field names, code, values, sample file names, `<!-- visual: … -->` comments stay untranslated. Mechanical checks already passed: rule-ID sets identical across locales, every in-site link and `#anchor` resolves (checked on the built site), table row counts match.
- Brand "Inkeys" (not 智绘教Inkeys). Links stay in the same locale; asset links (`/dist-standard/**`, `/standard/llms.txt`) keep root paths; links to the single-file spec carry "(in Chinese)".
- Descriptive strings inside example code blocks were translated on purpose (keys and numbers unchanged).
- Level names: Core / Basic / Standard / Full / Inkeys extension. "PPT" is rendered as "PowerPoint" in prose.

## What to check (priority order)

A. **Meaning errors (must fix)**: any place where the translation changes normative meaning — wrong normative strength (必须/不得/应/可以 → must / must not / should / may), negation flipped, conditions/scope changed, numbers/units/ranges altered, a sentence or list item or table cell omitted or added, wrong level name, wrong referent.
B. **Technical terminology (should fix)**: inconsistent or wrong terms across pages (the same zh-CN term rendered differently without reason), deviations from the terminology table, terms that would mislead an implementer.
C. **Diagram dictionaries (should fix)**: in each diagram's `'en-US'` branch, mistranslations or inconsistencies with the page text it illustrates.
D. **Fluency (optional)**: wording that is clearly unnatural for English (en-US) technical readers (e.g. calques from Chinese, ambiguous pronouns). Only list clear cases; don't rewrite style wholesale.

## Output

Write the report in Simplified Chinese (quote source and translation snippets verbatim). Group by A/B/C/D. For each item: file path + line number, the source snippet, the current translation, the problem, and a concrete replacement. If a section has no findings, say "无". End with a short overall assessment and a count per section. Only report what you verified by reading both texts; no guesses.
