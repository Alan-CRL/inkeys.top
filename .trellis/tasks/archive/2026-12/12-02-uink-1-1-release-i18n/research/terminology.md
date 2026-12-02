# UInk 规范三语术语表

所有译者（Agent）共用。已有译文（`docs/en-us/standard/README.md`、`docs/zh-tw/standard/README.md`、`UInkTierDemo.vue`、`UInkHero.vue`、`UInkStructure.vue`、`docs/.vuepress/sidebar.ts`）中的用法优先；本表与它们冲突时以它们为准并在报告中说明。

## 不翻译

- 规则编号（`INK-11`、`SHAPE-11–SHAPE-14`）、块与结构名（Header、Header Extension、Canvas、Ink、Shape、Media、Clear、Device、Workspace、Color Map）、字段名与取值（`pageGuid`、`fallback`、Round、Butt…）、Type ID、代码、MessagePack 类型、样例文件名、`fixtures.json`、`llms.txt`。
- `<!-- visual: … -->` 注释原样保留。
- 组件标签 `<UInkXxx />` 原样保留。

## 规范性用词（conformance.md 定义）

| zh-CN | zh-TW | en-US |
| --- | --- | --- |
| 必须 | 必須 | must |
| 不得 | 不得 | must not |
| 应 | 應 | should |
| 可以 | 可以 | may |

## 等级

| zh-CN | zh-TW | en-US |
| --- | --- | --- |
| 核心级（核心） | 核心級（核心） | Core |
| 基础级（基础） | 基礎級（基礎） | Basic |
| 标准级（标准） | 標準級（標準） | Standard |
| 完整级（完整） | 完整級（完整） | Full |
| Inkeys 附加级 | Inkeys 附加級 | Inkeys extension |
| 主等级 | 主等級 | main level |
| 分级与认证 | 分級與認證 | Levels and Certification |

## 常用术语

| zh-CN | zh-TW | en-US |
| --- | --- | --- |
| 规范 | 規範 | specification / spec |
| 读取器 / 写入器 | 讀取器 / 寫入器 | reader / writer |
| 墨迹主文件 | 墨跡主檔案 | main ink file |
| 资源包 | 資源包 | resource package |
| 块 | 區塊 | block |
| 内容块 | 內容區塊 | content block |
| 对象流 | 物件串流 | object stream |
| 页面 / 页 | 頁面 / 頁 | page |
| 按页追加 | 按頁追加 | page append |
| 增量写入 | 增量寫入 | incremental write |
| 完整保存 | 完整儲存 | full save |
| 整理（为紧凑文件） | 整理（為緊湊檔案） | compact |
| 回退 | 回退 | fallback |
| 兼容导出 | 相容匯出 | compatible export |
| 笔迹 | 筆跡 | stroke / ink |
| 墨迹 | 墨跡 | ink |
| 图形 | 圖形 | shape |
| 图形对象层 | 圖形物件層 | shape object layer |
| 图形预设注册表 | 圖形預設登錄表 | Shape Preset Registry |
| 笔尖 / 端帽 | 筆尖 / 端帽 | nib / cap |
| 荧光笔 | 螢光筆 | highlighter |
| 橡皮 | 橡皮擦 | eraser |
| 白板 | 白板 | whiteboard |
| 批注 | 批註 | annotation |
| 幻灯片 | 投影片 | slide |
| 撤回 / 重做 | 復原 / 取消復原 | undo / redo |
| 图层 | 圖層 | layer |
| 屏幕 | 螢幕 | screen |
| 软件 | 軟體 | app |
| 实现 | 實作 | implementation |
| 样例 | 範例 | sample |
| 公开样例 | 公開範例 | public samples |
| 期望结果 | 預期結果 | expected result |
| 术语表 | 術語表 | Glossary |
| 示例 | 範例 | Example |
| 字段 | 欄位 | field |
| 规则 | 規則 | rule |
| 相关 | 相關 | Related |
| 什么时候用 | 何時使用 | When to use |

## 品牌

- zh-CN 写“智绘教Inkeys”；zh-TW 与 en-US 写 “Inkeys”。
- ICC-CE、InkCanvasForPDF、SCHOOL_TOOLS_PDF 原样。

## zh-TW 用语

台湾用语：檔案、資料、程式、軟體、實作、預設、支援、相容、顯示、物件、介面、螢幕、列印、儲存。不要逐字简繁转换（如“文件”→“檔案”，“默认”→“預設”，“支持”→“支援”，“兼容”→“相容”，“信息”→“資訊”，“视频”→“影片”，“音频”→“音訊”，“图片”→“圖片”）。
