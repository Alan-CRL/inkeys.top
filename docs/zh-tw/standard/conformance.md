---
title: 實作一致性與範例
---

本頁說明規範用語的含義、如何自行驗證達到某個等級，並列出用於驗證的公開範例。

## 規範用語

| 用語 | 含義 |
| --- | --- |
| **必須** | 不滿足就不符合該規則所屬的等級 |
| **不得** | 禁止的行為，約束力與「必須」相同 |
| **應** | 建議做法；不照做時，要保證不會造成內容錯位、未經提示的內容遺失或安全風險 |
| **可以** | 選用，不影響互通 |

欄位表中的「要求」欄：

| 值 | 含義 |
| --- | --- |
| **Required** | 必須寫入，並通過欄位檢查 |
| **Optional** | 可以省略；寫入時仍要通過欄位檢查 |
| **Conditional** | 是否必填由該欄位的說明決定 |

欄位表中的「等級」欄表示**讀取器**從哪一級開始必須理解該欄位。Required 欄位無論寫入器宣告哪個等級，都必須寫入。

## 規則編號

每條規範性規則都有穩定編號，例如 `INK-11`。編號前綴對應頁面：

| 前綴 | 頁面 | 前綴 | 頁面 |
| --- | --- | --- | --- |
| VER | [版本與變更](version) | CANVAS | [Canvas 區塊](blocks/canvas) |
| TYPE | [區塊類型與編碼](type) | INK | [Ink 區塊](blocks/ink) |
| COMPAT | [相容與回退](compatibility) | SHAPE | [Shape 區塊](blocks/shape) |
| FILE | [墨跡主檔案](file/main) | MEDIA | [Media 區塊](blocks/media) |
| SAVE | [儲存、追加與復原](incremental) | CLEAR | [Clear 區塊](blocks/clear) |
| EXTRA | [資源包](file/extra) | COLOR | [Color Map](common/color) |
| HDR | [Header 區塊](blocks/header) | NIB | [筆尖與端帽](common/nib) |
| HEXT | [Header Extension 區塊](blocks/headerextension) | PRESET | [圖形預設登錄表](appendix/shape-presets) |
| DEV | [Device 結構](blocks/device) | | |

編號發布後不再改變含義，也不會被重複使用；刪除的規則記錄在[版本與變更](version)中。

## 自行驗證等級

UInk 不設認證機構，也不提供自動化測試工具。軟體按以下步驟自行驗證，然後宣告等級：

1. 選擇目標等級，分別確定讀取等級與寫入等級。
2. 逐項核對[分級與認證](levels#檢查清單)中該等級及以下各級的檢查清單。
3. 用下方的公開範例驗證：讀取器開啟每個範例，對照 `fixtures.json` 中該等級的預期結果；寫入器產生的檔案，用另一個已知正確的讀取器開啟核對。
4. 在軟體說明中宣告，例如：`UInk 1.1 讀取：標準級 + Inkeys 附加級；寫入：基礎級`。

## 讀取流程

1. 驗證首個區塊 Header（VER-3、HDR-2）；不符合時拒絕解析。
2. 讀取選用的 Header Extension，為缺失的登錄表建立隱式單例（HEXT-3）。
3. 依次解碼其餘物件：遇到 Canvas 開始新的作用域；內容區塊歸屬前一個 Canvas（FILE-3）；同一 Canvas 唯一鍵以最後一次為準（FILE-8）；不認識的 Type ID 略過（TYPE-9）。
4. 結尾不完整時捨棄最後一個物件；中間損毀時停止讀取，不重新同步（FILE-16、FILE-17）。
5. 用實際讀到的物件重新計算頁數等狀態，不依賴 Header 中的統計（HDR-5）。
6. 按自身等級顯示，自身等級以外的內容按[相容與回退](compatibility)處理。

## 公開範例

1.1 範例由儲存庫中的產生指令碼產生，全部發布在 [`/dist-standard/uink-v11/`](/dist-standard/uink-v11/fixtures.json)。[`fixtures.json`](/dist-standard/uink-v11/fixtures.json) 記錄每個範例的用途、涵蓋的規則編號、可讀的物件內容，以及在各等級下的預期結果；[`SHA256SUMS.txt`](/dist-standard/uink-v11/SHA256SUMS.txt) 用於下載後驗證。

::: tip
發現範例的預期結果與規範正文不一致時，以規範正文為準，並請回報這項差異。
:::

| 範例 | 主要等級 | 驗證內容 |
| --- | --- | --- |
| `core-pages.uink` | 核心 | 多頁、Pen 寬度變化、七種基礎 Shape、隱式單例 |
| `core-page-append.uink` | 核心 | 同一頁追加新版本，以最後出現的為準；`pageIndex` 暫時重複 |
| `basic-appearance.uink` | 基礎 | 透明度、螢光筆矩形筆尖、端帽、虛線、箭頭、圓角、點陣背景 |
| `standard-ppt.uink` | 標準 | PPT Workspace、`slideId` 綁定、頁碼綁定、保留頁、結束頁 |
| `standard-media.uink` + `.extra` | 標準 | 圖片的 `fit` 與 `crop`、Media 依 `viewport` 進行座標轉換 |
| `standard-shape-object.uink` | 標準 | 圖形物件層：首個部件與後續部件、共用 `undoId` |
| `full-layers-devices.uink` | 完整 | 多圖層、多 Device、巢狀 Workspace |
| `full-hdr-advanced.uink` | 完整 | HDR 顏色、Advanced Highlighter、`renderOnlyWhenLatest` |
| `full-shape-preset.uink` | 完整 | 已登錄預設的 `construction`；不認識的預設退回物件層 |
| `inkeys-erase-clear.uink` | Inkeys | Erase Ink、橡皮擦筆尖、Clear 區間 |
| `compat-v10.uink` | 核心 | 1.1 讀取器盡力讀取 version 10 檔案 |
| `fallback-unknown.uink` | 核心 | 不認識的區塊、鍵與列舉值的回退 |
| `truncated-tail.uink` | 核心 | 最後一個物件不完整時的復原 |
| `corrupt-middle.uink` | 核心 | 中間物件損毀時保留之前的內容並停止讀取 |
| `future-minor.uink` | 核心 | `version = 12` 的檔案：略過不認識的區塊與鍵，盡力讀取 |
| `core-shape-curves.uink` | 核心 | 曲線與自由圖形：雙曲線的兩支寫成兩個 Polyline 並組合成物件，心形寫成 Polygon |

1.0 的範例保留在 [`/dist-standard/uink-v10/`](/dist-standard/uink-v10/fixtures.json)，不再更新。
