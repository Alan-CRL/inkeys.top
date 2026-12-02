---
title: 分級與認證
---

UInk 的功能分成四個主等級和一個附加等級。等級告訴實作者「需要實作哪些功能」：只做核心級，就能和其他 UInk 軟體正確互通；做到更高等級，能保留的內容就更多。

::: tip 等級不寫進檔案
檔案裡沒有「等級」欄位，可以自由組合任何功能。等級是**實作**的一致性等級：讀取器和寫入器分別對照本頁的檢查清單驗證，然後宣告自己達到的等級。
:::

## 五個等級

<!-- visual: levels-stack — 四个主等级逐级包含，Inkeys 附加级像一块插件叠在任一级旁边 -->
<UInkLevelsStack />

| 等級 | 一句話 | 典型實作 |
| --- | --- | --- |
| **核心級** Core | 多頁的筆跡和基礎圖形都畫在原處 | 任何支援多頁與向量的繪圖軟體、檔案預覽程式 |
| **基礎級** Basic | 筆跡和圖形的外觀正確 | 筆記、白板類軟體 |
| **標準級** Standard | 課堂批註軟體的日常情境 | ICC-CE、Inkeys |
| **完整級** Full | 全部能力 | 規範參考實作 |
| **Inkeys 附加級** | Inkeys 特有的橡皮擦與 Clear | Inkeys |

- 高等級包含低等級的全部要求：標準級讀取器必須同時滿足核心級和基礎級。
- Inkeys 附加級可以疊加在任一主等級上，例如「標準級 + Inkeys 附加級」。
- 讀取器遇到自己等級之外的內容時，按[相容與回退](compatibility)處理：核心內容必須正常顯示，不得因此拒絕整個檔案。

## 分級矩陣

每格列出該等級**新增**的要求。

| 板塊 | 核心級 | 基礎級 | 標準級 | 完整級 | Inkeys 附加級 |
| --- | --- | --- | --- | --- | --- |
| **檔案與編碼** | Header、物件串流、略過未知區塊與鍵、截斷尾區塊復原、讀取 version 10 / 11 | — | 增量寫入 | — | — |
| **頁面** | 多頁（`pageGuid` / `pageIndex`）、隱式單例、按頁追加的讀取規則 | 頁面背景、顯示頁碼 | Workspace 類型、PPT 綁定（`slideId`、綁定方式、保留頁、結束頁）、目前頁、`viewport` | 多圖層、多 Device、巢狀 Workspace | — |
| **[Ink](blocks/ink)** | Pen：點座標、每點寬度、`fallback` 顏色；圓頭；可以忽略透明度 | `opacity`、Highlighter、`nib`、`cap` | — | Advanced Highlighter、`texture`、`renderOnlyWhenLatest` | Erase Ink 與橡皮擦筆尖 |
| **[Shape](blocks/shape)** | 七種基礎幾何（含旋轉）、描邊顏色與寬度、單色填滿；可以忽略透明度 | `opacity`、虛線、箭頭、圓角、`lineCap` / `lineJoin` | 圖形物件層 `object` | 圖形預設與 `construction`、`renderOnlyWhenLatest` | — |
| **[Media](blocks/media)** | — | — | 圖片（PNG / JPEG / SVG）、`transform`、`opacity`、`fit`、`crop` | PDF、音訊、影片 | — |
| **[Clear](blocks/clear)** | — | — | — | — | Clear 與跨 Clear 復原 |
| **[顏色](common/color)** | `fallback`（sRGB） | — | — | HDR（`space` + `components`） | — |
| **復原** | 不要求 | — | `undoId` 分組復原 | — | — |

## 宣告等級

讀取與寫入分別宣告，格式為：

```text
UInk 1.1 讀取：標準級 + Inkeys 附加級；寫入：基礎級
```

- 讀取等級：軟體能正確顯示到哪一級的內容。
- 寫入等級：軟體寫出的檔案最多用到哪一級的能力。寫入器永遠可以只使用更低等級的能力。

## 檢查清單

宣告某一等級前，逐項確認該等級及以下各級的清單，並用[公開範例](conformance#公開範例)驗證。

### 核心級

讀取：

- [ ] 驗證 Header，接受 version `10`–`19`；同主版本更高次版本與 version 10 都盡力讀取。（VER-3、VER-4、VER-5、HDR-2）
- [ ] 略過不認識的區塊與鍵；結尾不完整時只捨棄最後一個物件；中間損毀時停止讀取。（TYPE-8、TYPE-9、FILE-16、FILE-17）
- [ ] 按 `pageIndex` 列出全部頁面，包括空白頁；同一個 Canvas 唯一鍵出現多次時以最後一次為準。（FILE-7、FILE-8、FILE-9、SAVE-14）
- [ ] 按點座標與每點寬度畫出 Pen 筆跡，顏色使用 `fallback`；不認識的 `inkType` 按 Pen 畫。（INK-4、INK-5、INK-7、INK-13、NIB-1、COLOR-2）
- [ ] 畫出七種基礎 Shape（含旋轉）的描邊與單色填滿；曲線與自由圖形按取樣點連線，不做平滑。（SHAPE-1–SHAPE-4、SHAPE-19–SHAPE-22、SHAPE-24）
- [ ] 略過 Erase Ink；遇到 Clear 時按回退規則處理。（INK-11、CLEAR-7）
- [ ] 回退結果不寫回來源檔案；含不支援內容的檔案預設另存新檔。（COMPAT-1–COMPAT-3、TYPE-12）

寫入：

- [ ] 使用精確的 MessagePack 型別與位元寬度，寫入 `version = 11`。（TYPE-1、VER-2、HDR-1）
- [ ] 每個 Canvas 的 `contentId` 從 0 開始連續編號，`undoId` 只增不減。（INK-2、INK-3）
- [ ] 私有欄位只寫在 `extra` 中。（TYPE-4）
- [ ] 完整儲存先寫暫存檔再替換，不改變檔案與頁面的 GUID。（SAVE-1、SAVE-2、VER-7）

### 基礎級

讀取：

- [ ] 按區塊層級 `opacity` 繪製；螢光筆整條覆蓋後合成一次。（INK-9、INK-10）
- [ ] 按 `nib` 與 `cap` 繪製筆尖形狀與端帽。（NIB-1–NIB-8）
- [ ] 繪製虛線、箭頭、圓角、`lineCap` / `lineJoin`。（SHAPE-3、SHAPE-7、SHAPE-9、SHAPE-10、SHAPE-26、NIB-4、NIB-5）
- [ ] 繪製頁面背景顏色與圖案。（CANVAS-8–CANVAS-10）

寫入：

- [ ] 點線使用 Round 或 Square 端帽。（NIB-5、SHAPE-7）

### 標準級

讀取：

- [ ] 識別 Workspace 類型；PPT 頁面按 `slideId` 或頁碼綁定，綁定失敗時保留為未綁定頁；保留頁不放進正常頁序。（HEXT-7、HEXT-10、HEXT-14、CANVAS-11–CANVAS-15）
- [ ] 套用 `viewport`；筆跡、圖形、Media 都依同一個 `viewport` 進行座標轉換。（CANVAS-16–CANVAS-22）
- [ ] 顯示圖片 Media，支援 `transform`、`opacity`、`fit`、`crop`；安全讀取資源包；資源缺失時保留版面。（MEDIA-1–MEDIA-7、MEDIA-12、MEDIA-13、EXTRA-1–EXTRA-11）
- [ ] 把圖形物件層的多個部件當作一個物件；物件層不完整時退回獨立 Shape。（SHAPE-11–SHAPE-14）
- [ ] 按 `undoId` 分組復原。（INK-3）

寫入：

- [ ] 增量寫入只追加完整的區塊；當機復原後先截斷再追加。（SAVE-6–SAVE-9、SAVE-20、SAVE-22–SAVE-24）
- [ ] 按頁追加與整理（如果使用）。（SAVE-10–SAVE-19）
- [ ] 存在資源時按順序提交資源包與主檔案。（SAVE-5、EXTRA-12–EXTRA-17、MEDIA-14）

### 完整級

讀取：

- [ ] 按 `layerIndex` 合成多圖層；支援多 Device、Window 與巢狀 Workspace。（FILE-11–FILE-13、DEV-5–DEV-7、HEXT-11、HEXT-12）
- [ ] 使用 HDR 顏色；繪製 Advanced Highlighter 的點層級樣式錨點。（COLOR-2、INK-12）
- [ ] 顯示 PDF 頁、播放音訊與影片。（MEDIA-8–MEDIA-11）
- [ ] 按已登錄預設的 `construction` 重建可編輯圖形。（SHAPE-15、PRESET-1–PRESET-23）
- [ ] 執行 `renderOnlyWhenLatest` 規則。（INK-15）

寫入：

- [ ] 寫入 HDR 顏色時，同時寫出代表 SDR 外觀的 `fallback`。（COLOR-1）
- [ ] Advanced Highlighter 的點層級 `color` 與 `opacity` 成對寫出。（INK-12）
- [ ] 形狀修正時，先寫標記 `renderOnlyWhenLatest` 的原稿，再寫未標記的修正結果。（INK-15）
- [ ] 預設物件的部件寫成 `construction` 經 `transform` 變換後的最終幾何；編輯後用重建結果替換全部部件並使用新的 `revision`；封閉虛線按 PRESET-23 拆段。（SHAPE-12、SHAPE-13、PRESET-1、PRESET-2、PRESET-23）
- [ ] 多 Device 與 Window 組成的 Device 樹不得有循環。（DEV-7）

### Inkeys 附加級

讀取：

- [ ] Erase Ink 按物件串流順序作用於之前的 Ink 與 Shape，不作用於 Media；支援橡皮擦筆尖形狀。（INK-11、NIB-2）
- [ ] Clear 把此前的可見結果清除，並保留舊區間供復原。（CLEAR-1–CLEAR-6）

寫入：

- [ ] 匯出給低等級軟體時，烘焙橡皮擦、刪除 Clear 之前的內容，產生新的緊湊檔案。（COMPAT-5、COMPAT-6、[相容匯出](compatibility#相容匯出)）
