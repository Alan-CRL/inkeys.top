# Implement：规范页翻译

1. 确认 `12-02-uink-1-1-release` 已完成（`docs/standard/` 中无 `1.1 Beta`）。
2. 并行派出 4 个 `trellis-implement` Agent（en-A、en-B、zh-TW-A、zh-TW-B），每个只写自己分组的文件。
3. 每个 Agent 自检：
   - 规则编号：`grep -ohE "\*\*[A-Z]+-[0-9]+\*\*"` 在原文与译文的结果逐文件一致。
   - 行数结构大致对应（表格行数、规则行数一致）。
   - en：代码块 / 行内代码以外无汉字。
4. 整合（主 Agent）：
   - `pnpm docs:build`（先确认没有 `pnpm start` 在运行）。
   - 运行链接 / 锚点检查脚本（`check-links.mjs`，放在本任务目录），对 `dist/en-us/standard/**`、`dist/zh-tw/standard/**` 的站内 `href` 校验页面与 id；修补失败项。
   - 三语规则编号集合 diff。
5. 回滚点：新文件全部在 `docs/en-us/standard/`、`docs/zh-tw/standard/`，删除即可恢复镜像。
