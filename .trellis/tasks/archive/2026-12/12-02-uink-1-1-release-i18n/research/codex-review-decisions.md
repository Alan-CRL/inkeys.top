# 复审处理决定（主 Agent 已逐条对照原文核实）

来源：`codex-review.en-US.md`、`codex-review.zh-TW.md`（gpt-6.2-sol，high，只读）。

## en-US：接受（按报告建议或下列说明修改）

- A1 ink.md:11 圆头不是可选：`may ignore opacity; all ends are drawn as round caps.`
- A2 type.md:31 `numeric values accepted tolerantly during reading`
- A3 incremental.md:30 按报告建议改写（不能这样追加，只能整页追加或完整保存）
- A4 incremental.md:43 按报告建议（ties 按每页最后出现的位置）
- A5 file/extra.md:56 `…but do not use it to replace the existing main file yet.`
- A6 headerextension.md:57 为每个缺失或为空的注册表建一个单例；整个 Header Extension 缺失时两个注册表各一个
- A7 shape.md:160 `writers must not split a dashed line into separate Shapes, one per dash.`
- A8 shape.md:195 `If an object has no `preset` or no `construction`, its parts are authoritative.`
- A9 clear.md:51 去掉 consecutive：`Writers should avoid writing Clears that have no effect (…)`
- A10 version.md:22、color.md:24 写明含端点（inclusive）
- A11 canvas.md:136 示例注释改为白色背景、点阵
- B2 page number binding → `pageIndex` binding（levels.md:94、headerextension.md:64、conformance.md:75、version.md:62）；`binding = 1` 即 PageIndex
- B3 free shapes → free-form shapes（levels.md:66、version.md:48、conformance.md:87）
- B4 ink.md 中 point-level → per-point（与 compatibility / levels 一致）
- B5 canvas.md:110 按报告建议
- B6 nib.md:80 表头 Pen → Tool
- B7 conformance.md:70 Main level → Primary level
- B8 四处 do not → must not（file/main.md:85、incremental.md:81、file/extra.md:37、39）
- B9 canvas.md:58 `2` Grid (square grid)；`1` Dots 同理可保持
- C2 UInkDeviceTree 第二台在右侧
- C4 UInkRegistryTrees 说明文字 scenes → scenarios，PPT → PowerPoint（只改 desc / 图例 / aria，不改框内短标签）
- C5 UInkPresetSolids `oblique (cabinet) projection`（与 shape-presets.md 一致）
- C7 UInkShapeCurves `can use fewer points`
- C8 UInkHighlighterComposite 按报告建议
- C9 UInkPageAppend tight → compact form
- C10 UInkViewportMapping faces → maps to
- D1–D9 全部按报告建议

## en-US：不改

- B1 PPT → PowerPoint 统一（原文就写 PPT，读者熟悉；改标题会牵动锚点）
- C1、C3、C6、C11：译文忠实于简体原文，问题出在原文本身（见“原文问题”）
- C12 InkPoints 表头：窄屏列宽有限，保持 Absolute

## zh-TW：接受

- A1 ink.md:72 `一次復原會將同組內容一併撤銷。`
- A2 clear.md:39 `在目前區間的內容已全數撤銷時`
- B1 viewport「對應」→「座標轉換」四处（canvas.md:110、media.md:88、levels.md:95、conformance.md:76），UInkViewportMapping 同步
- B2 color.md:24 傳遞函數
- B3 device.md:18 實體尺寸
- B4 levels.md:113、conformance.md:80 `已登錄預設的 `construction``
- B5 ink.md:123 類 JSON 写法（整个 zh-tw/standard 中同一说法统一）
- B6 media.md:112 `顯示含頁碼的預留區塊`
- B7 conformance.md:13 `未經提示的內容遺失`
- C：UInkPresetSolids 改回「斜二測投影」；UInkSaveModes「每次抬筆」；UInkCapsJoins「斜切角」→「斜角」（与 nib.md:62 一致）；UInkColorFallback / UInkLevelsStack「HDR 顏色」「HDR 高亮」「擴充顏色無效」；UInkFileStream「身分與版本」；UInkShapeStroke「圖樣」；UInkMediaFit「裁剪」；UInkExtraCommit「引用」→「參照」
- D：全部 7 项按报告建议（levels.md:5 改为「需要實作哪些功能」）

## zh-TW：不改

- C 中 Miter 限值的建议性质、FileStream「或檔案結尾」：简体原文同样如此，属原文问题

## 原文问题（三语都存在，需用户决定）

1. UInkHeaderBytes：说明写“数值按固定宽度写出”，但 `guid` 是 str8（另有长度字节）。
2. UInkCapsJoins：“Miter 超过 4 倍时退回斜切”没体现 SHAPE-10 中限值 4 只是建议。
3. UInkFileStream：“到下一个 Canvas 为止”漏了“或文件结尾”（FILE-3）。
