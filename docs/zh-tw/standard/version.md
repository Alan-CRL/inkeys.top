---
title: 版本與變更
---

`Header.version` 告訴讀取器檔案遵循哪一版規範。本頁說明版本號怎麼讀、讀取器遇到不同版本時怎麼做，並列出 1.0 到 1.1 的全部變化。

::: tip 目前版本
UInk 1.1，`Header.version = 11`。
:::

## 版本號

| `version` | 名稱 | 狀態 |
| --- | --- | --- |
| `10` | UInk 1.0 Beta | 已被 1.1 取代，提供[單檔案封存（簡體中文）](/dist-standard/uink-v10/spec.md) |
| `11` | UInk 1.1 | 目前版本 |

## 規則

- **VER-1** 版本號 = 主版本 × 10 + 次版本。`10` 是 1.0，`11` 是 1.1，`20` 將是 2.0。
- **VER-2** 1.1 寫入器必須寫入 `version = 11`，即使檔案只用到了 1.0 已有的能力。
- **VER-3** 讀取器先驗證首個區塊：必須是 `array(7)` 的 Header，`type = 0`，`version` 在 `10`–`19` 之間。任一條件不滿足時，讀取器必須拒絕按 UInk 1.x 解析該檔案。
- **VER-4** 讀取器遇到同一主版本、但次版本更高的檔案時，必須盡力讀取：略過不認識的區塊與鍵，按已知規則顯示其餘內容，並可以提示使用者「檔案來自較新的版本，部分內容可能無法顯示」。
- **VER-5** 1.1 讀取器不保證完全相容 `version = 10` 的檔案，遇到時應盡力讀取：按 1.1 的規則解析，略過不認識或不符合 1.1 的內容，顯示其餘內容，並可以提示使用者「檔案來自 UInk 1.0，部分內容可能無法正確顯示」。1.0 檔案中的座標同樣按 Device 像素理解，不做換算。
- **VER-6** UInk 不註冊 magic 標識。`.uink` 副檔名只用於識別檔案，不代替 VER-3 的檢查。
- **VER-7** 完整儲存同一個邏輯檔案時，不得改變 `Header.guid`、已有 Workspace / Device 的 GUID 與已有頁面的 `pageGuid`；「另存新檔」為新的邏輯檔案時必須產生新的 `Header.guid`。
- **VER-8** UInk 1.1 已凍結為正式版。此後任何不相容的修改都必須使用新的 `version`。

## 1.0 勘誤

1.0 Beta 原文要求「`version` 必須等於 `10`，否則拒絕讀取」。現改為 VER-3 與 VER-4：1.0 讀取器遇到 `version = 11` 時應盡力讀取。

按勘誤更新後，1.0 讀取器開啟 1.1 檔案時會忽略新增的欄位，按 1.0 規則顯示其餘內容。未整理的按頁追加檔案（同一頁出現多次）在 1.0 讀取器中可能顯示不正確；把檔案[整理](glossary#儲存)為緊湊檔案後即可正常顯示。

## 1.0 → 1.1 變化

### 新增

| 內容 | 頁面 |
| --- | --- |
| 功能分級：核心級、基礎級、標準級、完整級與 Inkeys 附加級 | [分級與認證](levels) |
| 讀取回退與相容匯出 | [相容與回退](compatibility) |
| 按頁追加：同一頁的新版本追加到檔案結尾，以最後出現的為準 | [儲存、追加與復原](incremental) |
| 頁面中繼資料：`background`、`pageState`、`pageKind`、`binding` | [Canvas 區塊](blocks/canvas) |
| 筆尖描述 `nib` 與端帽 `cap`；Shape 描邊的 `lineCap` / `lineJoin` | [筆尖與端帽](common/nib) |
| 圖形物件層 `object`，以及完整級的圖形預設登錄表 | [Shape 區塊](blocks/shape)、[圖形預設登錄表](appendix/shape-presets) |
| Media 的 `fit` 與 `crop` | [Media 區塊](blocks/media) |
| 曲線與自由圖形的寫法：按順序取樣成 Polyline / Polygon，斷開的部分分別寫（SHAPE-24、SHAPE-25） | [Shape 區塊](blocks/shape#曲線與自由圖形) |
| 規則編號、術語表、單檔案規範與 `llms.txt` | [術語表](glossary) |

### 修改

| 內容 | 1.0 | 1.1 |
| --- | --- | --- |
| 版本檢查 | 只接受 `10` | 接受 `10`–`19`，見 VER-3、VER-4 |
| 座標單位 | 與平台無關的邏輯像素 | Device 像素，不記錄 DPI，縮放由 `viewport.scale` 表達 |
| 同一 Canvas 唯一鍵 | 檔案內不得重複 | 可以重複，後出現的整體取代先前的 |
| 增量寫入目標 | 只能追加到最後一個 Canvas | 也可以追加任意頁面的完整新版本 |
| Clear | 所有讀取器必須支援 | 屬於 Inkeys 附加級；其他讀取器按回退規則處理 |
| Erase Ink | 標準能力 | 屬於 Inkeys 附加級；未實作該級的讀取器必須略過 |
| `renderOnlyWhenLatest` | 標準能力 | 屬於完整級；低等級讀取器忽略 |
| PPT 頁碼綁定 | 無官方欄位 | Canvas `binding = 1`，`slideId` 選用 |

### 未變

Header 配置、Type ID、MessagePack 編碼規則、復原模型（`undoId` 分組，不儲存取消復原）、資源包格式與安全規則、完整儲存的提交順序。

## 封存

- [UInk 1.0 Beta 單檔案封存（簡體中文）](/dist-standard/uink-v10/spec.md)
- [UInk 1.0 公開範例](/dist-standard/uink-v10/fixtures.json)
