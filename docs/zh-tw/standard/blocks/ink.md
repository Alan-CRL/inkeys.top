---
title: Ink 區塊
---

- Type ID：`3`
- 類型：Map

**Ink 表示一條完整的筆跡**：從落筆到提筆的一串點，每個點帶一個寬度。一般筆、螢光筆和橡皮擦都用 Ink 表示，用 `inkType` 區分。

::: tip 等級
- **核心級**：Pen 的點座標、每點寬度、`fallback` 顏色；可以忽略透明度，端頭一律畫成圓頭。
- **基礎級**：區塊級 `opacity`、Highlighter、筆尖描述 `nib`、端帽 `cap`。
- **完整級**：Advanced Highlighter 的點級樣式、`texture`、`renderOnlyWhenLatest`。
- **Inkeys 附加級**：Erase Ink 與橡皮擦筆尖形狀。
:::

## 何時使用

- 使用者用筆、螢光筆寫下的每一筆。
- Inkeys 附加級中使用橡皮擦時的移動軌跡（Erase Ink）。
- 直線、矩形等可編輯圖形用 [Shape](shape)，不用 Ink。

## 欄位

「等級」欄表示讀取器從哪一級開始必須理解該欄位。標為 Required 的欄位，無論寫入器宣告哪個等級都必須寫入。

| 欄位 | 類型 | 要求 | 等級 | 說明 |
| --- | --- | --- | --- | --- |
| `type` | uint16 | Required | 核心 | 固定為 `3` |
| `contentId` | uint32 | Required | 核心 | Canvas 內的內容序號，見 INK-2 |
| `undoId` | uint32 | Required | 標準 | 復原組編號，見 INK-3 |
| `inkType` | int32 | Required | 核心 | 筆的種類，見下表 |
| `color` | [Color Map](../common/color) | Required | 核心 | 區塊級顏色；核心級只用 `fallback` |
| `opacity` | float32 | Required | 基礎 | 區塊級透明度，`0`–`1` |
| `texture` | int32 | Required | 完整 | 紋理編號：`0` 為預設，`1`–`127` 保留，`128`+ 私有 |
| `points` | `Array<Map>` | Required | 核心 | 至少一個點，見[軌跡點](#軌跡點) |
| `nib` | Map | Optional | 基礎 | 筆尖描述，見[筆尖與端帽](../common/nib) |
| `cap` | int32 | Optional | 基礎 | 端帽，只對圓形筆尖有效，預設為 Round；矩形筆尖忽略（NIB-3），見[筆尖與端帽](../common/nib) |
| `renderOnlyWhenLatest` | bool | Optional | 完整 | 預設為 `false`，見 INK-15 |
| `extra` | Map | Optional | — | 軟體私有欄位 |

### `inkType`

| 值 | 名稱 | 等級 | 含義 |
| --- | --- | --- | --- |
| `0` | Erase | Inkeys | 擦除軌跡 |
| `1` | Pen | 核心 | 一般筆 |
| `2` | Highlighter | 基礎 | 螢光筆 |
| `3` | Advanced Highlighter | 完整 | 點上可以帶顏色與透明度錨點的螢光筆 |
| `4`–`127` | 保留 | — | 留給後續版本 |
| `128`+ | 私有 | — | 軟體自訂 |

### 軌跡點

| 欄位 | 類型 | 要求 | 等級 | 說明 |
| --- | --- | --- | --- | --- |
| `x` | float32 | Required | 核心 | 首點為絕對座標，之後為相對前一點的位移 |
| `y` | float32 | Required | 核心 | 同上 |
| `width` | float32 | Required | 核心 | 該點的筆跡寬度，必須大於 `0` |
| `color` | Color Map | Conditional | 完整 | Advanced Highlighter 的點級顏色，與 `opacity` 成對出現 |
| `opacity` | float32 | Conditional | 完整 | Advanced Highlighter 的點級透明度，與 `color` 成對出現 |

<!-- visual: ink-points — 一条笔迹的点：首点绝对坐标、后续点的相对位移箭头、每点宽度画成圆 -->
<UInkInkPoints />

## 規則

### 編號與復原

- **INK-1** Ink 的 `type` 固定為 `3`。筆的種類只由 `inkType` 決定。
- **INK-2** `contentId` 在同一個 Canvas 內由 Ink、Shape、Media、Clear 共用：按物件串流順序從 `0` 開始連續遞增。它只在目前的檔案版本內有效，完整儲存後會重新編號，不能當作穩定的物件身分。
- **INK-3** `undoId` 從 `0` 開始，只增不減。物件串流中 `undoId` 相同且連續的內容區塊是一個復原組，一次復原會將同組內容一併撤銷。

### 幾何

- **INK-4** `points` 至少有一個點。首點是 Canvas 絕對座標，之後每個點儲存相對前一點的位移。讀取器應使用 float64 累加位移，避免長筆跡累積誤差。
- **INK-5** `width` 必須大於 `0`。圓形筆尖（包括沒有 `nib`）時，`width` 是該點處筆跡的直徑；矩形筆尖時，`width` 是筆尖高度，見[筆尖尺寸](../common/nib#筆尖尺寸)。
- **INK-6** 座標與寬度的單位是 Device 像素。縮放由 Canvas 的 `viewport.scale` 表達，繪製時寬度隨之縮放。
- **INK-7** 讀取器必須保持點的順序、位置與寬度含義。點與點之間的曲線內插、輪廓產生與反鋸齒由軟體決定；單點 Ink 按同樣的筆尖畫成一個點。
- **INK-8** 讀取器必須忽略不認識的點鍵。1.1 不註冊壓感、傾斜、時間等輸入通道；筆鋒效果應直接體現在每點的 `width` 中。

### 繪製

- **INK-9** Pen 使用區塊級 `color` 與 `opacity` 繪製。核心級讀取器可以忽略 `opacity`，按不透明繪製。
- **INK-10** Highlighter 必須先產生整條筆跡的完整覆蓋區域，再把它作為一個整體以 alpha source-over 合成到畫布上；不得逐段合成，以免重疊處顏色變深。
- **INK-11** Erase 屬於 Inkeys 附加級。**未實作 Inkeys 附加級的讀取器必須略過 `inkType = 0` 的 Ink，不得把它當作一般的筆畫出來。** 實作該級的讀取器按物件串流順序，把 Erase 作用於同一 Canvas 中在它之前的 Ink 與 Shape；Erase 不作用於 Media。擦除的具體效果（裁剪、透明）由軟體決定。
- **INK-12** Advanced Highlighter 的點級 `color` 與 `opacity` 必須成對出現，構成樣式錨點。第一個錨點之前沿用第一個錨點的樣式，最後一個錨點之後沿用最後一個錨點的樣式，錨點之間平滑過渡（內插方法由軟體決定）。沒有任何錨點時使用區塊級樣式。合成方式同 INK-10。
- **INK-13** 讀取器遇到不認識或不支援的 `inkType`（`0` 除外）時，必須保留幾何，按 Pen 繪製。
- **INK-14** 讀取器遇到不認識的 `texture` 時，必須按 `0` 繪製，不得捨棄整條 Ink。

<!-- visual: ink-highlighter-composite — 荧光笔整条合成与逐段合成的对比：后者在折返处出现深色重叠 -->
<UInkHighlighterComposite />
<!-- visual: ink-erase-order — Erase 只擦掉对象流中在它之前的笔迹，之后写的笔迹不受影响 -->
<UInkEraseOrder />

### 末尾最新組（完整級）

- **INK-15** `renderOnlyWhenLatest` 用於「形狀修正」：先儲存原始筆跡並標記為 `true`，再儲存修正後的圖形；修正結果存在時原稿隱藏，復原修正結果後原稿重新顯示。完整級讀取器對每個 Canvas 執行：
  1. 從最後一個內容區塊開始向前掃描。
  2. 遇到 Media 直接跳過。
  3. 遇到 Clear 停止。
  4. 遇到標記為 `true` 的 Ink 或 Shape，把它加入末尾最新組，繼續向前。
  5. 遇到第一個未標記的 Ink 或 Shape 停止。
  6. 末尾最新組和所有未標記的內容正常顯示；其餘標記為 `true` 的內容隱藏。

  這條規則只影響顯示，不改變 `undoId`；隱藏的原稿仍是有效內容，完整儲存時必須保留。低等級讀取器忽略該欄位。

<!-- visual: ink-render-latest — 原稿（标记）+ 修正结果（未标记）的显示；撤回结果后原稿重新出现 -->
<UInkRenderLatest />

### 儲存

- **INK-16** 會切斷既有筆跡的一般板擦，必須把擦除結果寫成剩餘的完整片段，並執行完整儲存；同一次擦除產生的片段可以共用一個 `undoId`。不得透過追加讓舊筆跡和新片段同時存在。
- **INK-17** Erase Ink 是一條新的完整 Ink，可以直接追加到檔案結尾。

### 容錯

- **INK-18** 有限但越界的 `opacity` 鉗制到 `0`–`1`；NaN 與 Infinity 使該欄位無效。
- **INK-19** 沒有點、點結構損壞或缺少必填欄位的 Ink，讀取器略過它，回報警告，繼續讀取後續內容。

## 範例

以下均以便於閱讀的類 JSON 格式呈現 MessagePack Map。

::: tabs

@tab 一般筆（核心級）

```jsonc
{
  "type": 3,
  "contentId": 0,
  "undoId": 0,
  "inkType": 1,
  "color": { "fallback": 255 },        // 0x0000FF，藍色
  "opacity": 1.0,
  "texture": 0,
  "points": [
    { "x": 120.0, "y": 240.0, "width": 6.0 },  // 首點：絕對座標
    { "x": 4.5, "y": 1.0, "width": 6.2 }       // 相對前一點的位移
  ]
}
```

@tab 螢光筆（基礎級）

```jsonc
{
  "type": 3,
  "contentId": 1,
  "undoId": 1,
  "inkType": 2,
  "color": { "fallback": 16776960 },   // 0xFFFF00，黃色
  "opacity": 0.4,
  "texture": 0,
  "nib": { "shape": 1, "aspect": 0.125, "orientation": 0 },
  "points": [
    { "x": 100.0, "y": 300.0, "width": 24.0 },  // width 是筆尖高度
    { "x": 180.0, "y": 0.0, "width": 24.0 }
  ]
}
```

@tab 矩形橡皮擦（Inkeys 附加級）

```jsonc
{
  "type": 3,
  "contentId": 2,
  "undoId": 2,
  "inkType": 0,
  "color": { "fallback": 0 },
  "opacity": 1.0,
  "texture": 0,
  "nib": { "shape": 1, "aspect": 0.6666667, "orientation": 0 },
  "points": [
    { "x": 320.0, "y": 180.0, "width": 24.0 },  // width 是筆尖高度：16 × 24
    { "x": 8.0, "y": -2.0, "width": 24.0 }
  ]
}
```

:::

## 回退

| 讀取器缺少的能力 | 顯示方式 |
| --- | --- |
| 區塊級 `opacity`（核心級） | 按不透明繪製 |
| Highlighter（核心級） | 按 Pen 繪製，寬度含義不變 |
| `nib`、`cap`（核心級） | 圓形筆尖、圓頭，`width` 當作直徑 |
| Advanced Highlighter 點級樣式（基礎級、標準級） | 按 Highlighter 繪製，使用區塊級樣式 |
| `texture`（完整級以下） | 按預設紋理繪製 |
| `renderOnlyWhenLatest`（完整級以下） | 忽略標記，全部顯示 |
| Erase Ink（未實作 Inkeys 附加級） | 略過，不顯示（INK-11） |

匯出到低等級時如何處理 Erase Ink 與 `renderOnlyWhenLatest`，見[相容匯出](../compatibility#相容匯出)。

## 相關

- [筆尖與端帽](../common/nib)
- [Color Map](../common/color)
- [Shape 區塊](shape)
- [Clear 區塊](clear)
- [Canvas 區塊](canvas)
- [儲存、追加與復原](../incremental)
