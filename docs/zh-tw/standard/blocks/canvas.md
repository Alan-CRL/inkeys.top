---
title: Canvas 區塊
---

- Type ID：`2`
- 類型：Map

**Canvas 是「某一頁在某塊螢幕上的某個圖層」**。它後面跟著的 Ink、Shape、Media、Clear 都畫在這個 Canvas 上，直到下一個 Canvas 出現。Canvas 還儲存這一頁的中繼資料：頁碼、背景、PPT 綁定，以及平移縮放狀態 `viewport`。

::: tip 等級
- **核心級**：`pageGuid`、`pageIndex`、`layerIndex`、`workspaceGuid`、`deviceGuid`；同一個唯一鍵以最後出現的為準。
- **基礎級**：`pageNumber`、`background`。
- **標準級**：`viewport`；PPT 的 `slideId`、`binding`、`pageState`、`pageKind`。
- **完整級**：多圖層（`layerIndex > 0`）合成、`layerNumber`。
:::

## 欄位

| 欄位 | 類型 | 要求 | 等級 | 說明 |
| --- | --- | --- | --- | --- |
| `type` | uint16 | Required | 核心 | 固定為 `2` |
| `workspaceGuid` | string(36) | Conditional | 核心 | 使用顯式 Workspace 登錄表時必填 |
| `deviceGuid` | string(36) | Conditional | 核心 | 使用顯式 Device 登錄表時必填 |
| `pageGuid` | string(36) | Required | 核心 | 頁面的永久 UUID |
| `pageIndex` | uint32 | Required | 核心 | 頁面在 Workspace 內的順序，從 `0` 開始 |
| `pageNumber` | uint32 | Required | 基礎 | 介面上顯示的頁碼，不參與排序 |
| `layerIndex` | uint32 | Required | 核心 | 圖層順序，從 `0` 開始 |
| `layerNumber` | uint32 | Required | 完整 | 介面上顯示的圖層號，不參與排序 |
| `viewport` | Map | Optional | 標準 | 平移與縮放，只寫在第 0 層，見 [viewport](#viewport) |
| `background` | Map | Optional | 基礎 | 頁面背景，只寫在第 0 層，見[頁面中繼資料](#頁面中繼資料) |
| `pageState` | int32 | Optional | 標準 | 頁面狀態，只寫在第 0 層 |
| `pageKind` | int32 | Optional | 標準 | 頁面類型，只寫在第 0 層 |
| `binding` | int32 | Optional | 標準 | PPT 綁定方式，只寫在第 0 層 |
| `slideId` | int32 | Conditional | 標準 | PowerPoint 的 `SlideID`，見 [PPT 綁定](#ppt-綁定) |
| `extra` | Map | Optional | — | 軟體私有欄位 |

## 頁面身分

- **CANVAS-1** `pageGuid` 在整個檔案中唯一，頁面重新排序或完整儲存後保持不變；複製出的新頁面必須產生新的 UUID。
- **CANVAS-2** 同一頁在多個 Device、多個圖層上的 Canvas 共用 `pageGuid` 與 `pageIndex`。
- **CANVAS-3** 緊湊檔案中，同一 Workspace 內 `pageGuid` 與 `pageIndex` 一一對應，`pageIndex` 從 `0` 開始連續。按頁追加時可能暫時重複或有空缺，讀取器按 SAVE-14 處理。
- **CANVAS-4** 每個 `(Workspace, Device, pageGuid)` 下，`layerIndex` 從 `0` 開始連續。不同 Device 的圖層數可以不同。
- **CANVAS-5** `(Workspace, Device, pageGuid, layerIndex)` 是 Canvas 唯一鍵。同一個鍵出現多次時，後出現的整體取代先出現的（FILE-8）。
- **CANVAS-6** `pageNumber` 與 `layerNumber` 只用於顯示，可以跳號或重複。
- **CANVAS-7** 複製頁面時，新頁面繼承原頁面的 `viewport` 與頁面中繼資料。

## 頁面中繼資料

頁面中繼資料屬於「某頁在某個 Device 上」，與 `viewport` 一樣只寫在第 0 層：

- **CANVAS-8** `viewport`、`background`、`pageState`、`pageKind`、`binding` 只能寫在 `layerIndex = 0` 的 Canvas 上，其他圖層繼承第 0 層。讀取器遇到寫在其他圖層上的這些欄位時忽略它們並回報警告。

### `background`（基礎級）

| 欄位 | 類型 | 要求 | 說明 |
| --- | --- | --- | --- |
| `color` | [Color Map](../common/color) | Required | 背景顏色 |
| `pattern` | int32 | Optional | `0` Blank（預設）、`1` Dots 點陣、`2` Grid 方格；`3`–`127` 保留，`128`+ 私有 |

<!-- visual: background-patterns — 同一页在 Blank、Dots、Grid 三种图案下的样子 -->
<UInkBackgroundPatterns />

- **CANVAS-9** 圖案的間距、線色由軟體決定。不認識的 `pattern` 按 Blank 顯示。
- **CANVAS-10** 沒有 `background` 時，背景透明（螢幕批註、PPT）或由軟體決定（白板）。

### `pageState`、`pageKind`、`binding`（標準級）

| 欄位 | 值 | 含義 |
| --- | --- | --- |
| `pageState` | `0` Active（預設） | 一般頁面 |
| | `1` Retained | 保留頁：內容仍會儲存，但不在正常頁序中顯示。例如 PPT 中對應投影片已被刪除的批註 |
| `pageKind` | `0` Normal（預設） | 一般頁面 |
| | `1` EndScreen | PPT 放映結束後顯示黑色畫面的頁面，可以沒有 `slideId` |
| `binding` | `0` SlideId（預設） | 按 `slideId` 綁定投影片 |
| | `1` PageIndex | 按順序綁定：第 `pageIndex` 頁對應第 `pageIndex + 1` 張投影片 |

- **CANVAS-11** 標準級讀取器不把保留頁放進正常頁序；可以單獨列出，供使用者檢視或重新綁定。
- **CANVAS-12** 不認識的 `pageState`、`pageKind`、`binding` 取值按預設值處理。

## PPT 綁定

- **CANVAS-13** `workspaceType = 2` 時，`binding = 0`（預設）的一般頁面必須寫 `slideId`；`binding = 1` 或 `pageKind = 1` 的頁面可以不寫。
- **CANVAS-14** 按 `slideId` 綁定時，讀取器用 `Slides.FindBySlideID` 定位投影片。找不到時，必須保留該 Canvas 並標記為未綁定，提示使用者；不得按 `pageIndex`、目前頁面或其他投影片自動重新附著。使用者透過明確的重新綁定操作選擇新投影片後，寫入器儲存新的綁定。
- **CANVAS-15** 同一張投影片在多個 Device 上顯示時，各 Canvas 共用 `pageGuid` 與 `slideId`，內容各自獨立。

## viewport

`viewport` 描述 Device 左上角對著 Canvas 的哪個位置，以及放大了多少倍。

| 欄位 | 類型 | 要求 | 說明 |
| --- | --- | --- | --- |
| `x` | float32 | Required | Device 左上角對應的 Canvas X，可以為負 |
| `y` | float32 | Required | Device 左上角對應的 Canvas Y，可以為負 |
| `scale` | float32 | Required | 縮放比例，有限正數；`1` 表示一個 Canvas 單位對應一個 Device 像素 |

<!-- visual: viewport-mapping（交互）— 拖动与缩放 Device 取景框，实时显示 x / y / scale 与公式的计算结果 -->
<UInkViewportMapping />

Canvas 座標與 Device 座標的換算：

```text
deviceX = (canvasX − viewport.x) × viewport.scale
deviceY = (canvasY − viewport.y) × viewport.scale

canvasX = deviceX / viewport.scale + viewport.x
canvasY = deviceY / viewport.scale + viewport.y
```

- **CANVAS-16** `viewport` 缺失時為 `{ x: 0, y: 0, scale: 1 }`。
- **CANVAS-17** 內容區塊（Ink、Shape、Media）都依同一個 `viewport` 進行座標轉換；筆跡寬度、描邊寬度同樣乘以 `scale`。
- **CANVAS-18** Device 目前能看到的 Canvas 範圍寬 `Device.width / scale`、高 `Device.height / scale`。Device 尺寸變化時保持左上角不變，向右下擴大或縮小可見範圍。
- **CANVAS-19** `viewport.x` / `y` 是 Canvas 座標，與 Device 自身的 `x` / `y` 沒有關係（DEV-3）。
- **CANVAS-20** UInk 不註冊檢視區旋轉、錯切或非等比縮放。
- **CANVAS-21** 所有 Workspace 類型都可以使用 `viewport`。軟體可以不允許使用者平移縮放，但遇到合法的非預設 `viewport` 時必須按本節公式顯示。
- **CANVAS-22** `viewport` 缺少欄位、`x` / `y` 不是有限數、或 `scale` 不是有限正數時，整個 `viewport` 無效，使用預設值。

## 其他規則

- **CANVAS-23** Canvas 不儲存自身的邊界；它的顯示檢視區始終鋪滿所參照的 Device（FILE-10）。
- **CANVAS-24** 使用顯式登錄表時，`workspaceGuid` 或 `deviceGuid` 缺失或找不到，讀取器建立暫時的 Workspace 或根 Device，並回報警告（FILE-23）。
- **CANVAS-25** `pageGuid`、`pageIndex` 缺失或無效時，讀取器可以按物件串流順序產生暫時頁面；`layerIndex` 缺失或無效時，在暫時頁面下按物件串流順序產生暫時圖層。暫時結果不得寫回檔案。

## 範例

```jsonc
{
  "type": 2,
  "workspaceGuid": "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
  "deviceGuid": "11111111-1111-4111-8111-111111111111",
  "pageGuid": "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
  "pageIndex": 0,
  "pageNumber": 1,
  "layerIndex": 0,
  "layerNumber": 0,
  "viewport": { "x": -320.0, "y": 180.0, "scale": 1.5 },
  "background": { "color": { "fallback": 16777215 }, "pattern": 1 }   // 白色點陣
}
```

PPT 結束頁：

```jsonc
{
  "type": 2,
  "workspaceGuid": "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
  "pageGuid": "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
  "pageIndex": 24, "pageNumber": 25, "layerIndex": 0, "layerNumber": 0,
  "pageKind": 1                                                         // 沒有 slideId
}
```

## 回退

| 讀取器缺少的能力 | 顯示方式 |
| --- | --- |
| `background`（核心級） | 透明或軟體預設背景 |
| `viewport`（核心級、基礎級） | 按 `{ x: 0, y: 0, scale: 1 }` 顯示 |
| PPT 綁定、`pageState`、`pageKind`（核心級、基礎級） | 所有頁面按 `pageIndex` 作為一般頁面顯示，保留頁也顯示 |
| 多圖層（完整級以下） | 按 `layerIndex` 由小到大疊加，當作一層顯示 |

## 相關

- [墨跡主檔案](../file/main)
- [Header Extension 區塊](headerextension)
- [Device 結構](device)
- [儲存、追加與復原](../incremental)
