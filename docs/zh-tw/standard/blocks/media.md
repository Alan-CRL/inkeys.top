---
title: Media 區塊
---

- Type ID：`4`
- 類型：Map

**Media 把一個外部資源放到頁面上**：圖片、SVG、PDF 的某一頁、音訊或影片。主檔案只儲存資源的路徑、位置、大小與播放參數，資源本身放在[資源包](../file/extra) `filename.uink.extra` 中。

::: tip 等級
- **標準級**：圖片（PNG、JPEG、SVG）及其 `width`、`height`、`transform`、`opacity`、`fit`、`crop`。
- **完整級**：PDF 頁、音訊、影片及播放參數。
- 核心級與基礎級讀取器略過 Media。
:::

## 欄位

### 公用欄位

| 欄位 | 類型 | 要求 | 等級 | 說明 |
| --- | --- | --- | --- | --- |
| `type` | uint16 | Required | 標準 | 固定為 `4` |
| `contentId` | uint32 | Required | 標準 | 與 Ink、Shape、Clear 共用的內容序號（INK-2） |
| `undoId` | uint32 | Required | 標準 | 復原組編號（INK-3） |
| `path` | string | Required | 標準 | 資源在資源包中的路徑（EXTRA-3、EXTRA-4） |
| `mimeType` | string | Required | 標準 | 資源的 MIME 類型，例如 `image/png` |
| `extra` | Map | Optional | — | 軟體私有欄位 |

### 視覺媒體

圖片、SVG、PDF 頁、影片另外增加：

| 欄位 | 類型 | 要求 | 等級 | 說明 |
| --- | --- | --- | --- | --- |
| `width` | float32 | Required | 標準 | 變換前的框寬度，大於 `0` |
| `height` | float32 | Required | 標準 | 變換前的框高度，大於 `0` |
| `transform` | `Array<float32>(6)` | Optional | 標準 | 仿射矩陣，預設為單位矩陣 |
| `opacity` | float32 | Optional | 標準 | `0`–`1`，預設為 `1` |
| `fit` | int32 | Optional | 標準 | 資源如何放進框裡，預設為 `0` Fill |
| `crop` | Map | Optional | 標準 | 只顯示資源的一部分，見下文 |

### `fit`

| 值 | 名稱 | 效果 |
| --- | --- | --- |
| `0` | Fill | 拉伸鋪滿框，不保持比例 |
| `1` | Contain | 保持比例完整放進框內，置中，空白處透明 |
| `2` | Cover | 保持比例鋪滿框，置中，超出部分裁掉 |
| `3` | None | 按資源原始像素大小（1 資源像素 = 1 Canvas 單位）放在框的左上角，超出部分裁掉 |
| `4`–`127` | 保留 | — |
| `128`+ | 私有 | — |

<!-- visual: media-fit（交互）— 同一张横图放进竖框，切换 Fill / Contain / Cover / None，并叠加 crop 矩形 -->
<UInkMediaFit />

### `crop`

| 欄位 | 類型 | 要求 | 說明 |
| --- | --- | --- | --- |
| `x` | float32 | Required | 裁剪區域左上角 X |
| `y` | float32 | Required | 裁剪區域左上角 Y |
| `width` | float32 | Required | 裁剪區域寬度，大於 `0` |
| `height` | float32 | Required | 裁剪區域高度，大於 `0` |

單位是資源自身的座標：點陣圖為像素，SVG 為 `viewBox` 單位，PDF 頁為點（1/72 英吋）。

### PDF 頁（完整級）

| 欄位 | 類型 | 要求 | 說明 |
| --- | --- | --- | --- |
| `pageCount` | uint32 | Optional | 文件總頁數，大於 `0` |
| `pageIndex` | uint32 | Optional | 目前顯示的頁，從 `0` 開始，預設為 `0` |

### 音訊與影片（完整級）

| 欄位 | 類型 | 預設 | 說明 |
| --- | --- | --- | --- |
| `autoplay` | bool | `false` | 開啟頁面時自動播放 |
| `loop` | bool | `false` | 循環播放 |
| `volume` | float32 | `1` | 音量，`0`–`1` |
| `startTime` | float64 | `0` | 起始播放位置，單位為秒 |
| `playbackRate` | float32 | `1` | 播放速度，有限正數 |

## 規則

### 幾何

- **MEDIA-1** 視覺媒體的框是左上角 `(0, 0)`、右下角 `(width, height)` 的矩形，單位為 Canvas 單位；先按 `crop` 取出資源的一部分，再按 `fit` 放進框裡，最後套用 `transform`，並依頁面的 `viewport` 進行座標轉換（CANVAS-17）。
- **MEDIA-2** `transform` 按 `[a, b, c, d, e, f]` 儲存：

  ```text
  x' = a × x + c × y + e
  y' = b × x + d × y + f
  ```

  矩陣負責縮放、旋轉、錯切與平移。缺失、長度不是 6 或含有非有限數時，使用單位矩陣並回報警告。
- **MEDIA-3** `crop` 超出資源範圍時，取與資源範圍的交集；交集為空或欄位無效時忽略 `crop`。不認識的 `fit` 按 Fill 處理。

### 內容順序

- **MEDIA-4** Media 與 Ink、Shape、Clear 共用 `contentId` 與 `undoId`，按物件串流順序繪製（FILE-14）。
- **MEDIA-5** Erase Ink 不作用於 Media（INK-11）；Clear 會清掉之前的 Media。

### 資源

- **MEDIA-6** 資源包、項目或資源無法使用時，保留 Media 的位置與順序，提示資源缺失；不得影響筆跡、圖形與其他 Media（EXTRA-11）。
- **MEDIA-7** SVG 按靜態影像處理（EXTRA-9）。
- **MEDIA-8** UInk 註冊 `application/pdf` 為標準文件類型。Word、PowerPoint 等其他文件可以作為私有類型使用，不保證跨軟體互通。

### PDF 與播放

- **MEDIA-9** 能解析 PDF 時以實際頁數為準；與 `pageCount` 不符時採用實際頁數並回報警告。越界的 `pageIndex` 鉗制到有效範圍。資源缺失時，可以用 `pageCount` 與 `pageIndex` 顯示含頁碼的預留區塊。
- **MEDIA-10** `startTime` 小於 `0` 時取 `0`，超過時長時取末尾；無效的 `playbackRate` 取 `1`。
- **MEDIA-11** 自動播放可能受平台權限、靜音政策或使用者設定限制；無法自動播放不是錯誤。

### 容錯

- **MEDIA-12** 有限但越界的 `opacity`、`volume` 鉗制到 `0`–`1`。
- **MEDIA-13** 缺少 `path`、`mimeType`，或視覺媒體缺少 `width` / `height` 的 Media，略過並回報警告，不影響後續內容。

### 儲存

- **MEDIA-14** 存在 Media 時，完整儲存按[資源包的提交順序](../file/extra#提交順序)進行。

## 範例

::: tabs

@tab 圖片（標準級）

```jsonc
{
  "type": 4,
  "contentId": 2,
  "undoId": 1,
  "path": "images/diagram.png",
  "mimeType": "image/png",
  "width": 800.0,
  "height": 450.0,
  "transform": [1.0, 0.0, 0.0, 1.0, 120.0, 80.0],
  "opacity": 0.9,
  "fit": 1,                                         // Contain
  "crop": { "x": 0.0, "y": 40.0, "width": 1600.0, "height": 900.0 }
}
```

@tab PDF 頁（完整級）

```jsonc
{
  "type": 4,
  "contentId": 3,
  "undoId": 2,
  "path": "documents/lesson.pdf",
  "mimeType": "application/pdf",
  "width": 1280.0,
  "height": 720.0,
  "transform": [1.0, 0.0, 0.0, 1.0, 80.0, 60.0],
  "pageCount": 24,
  "pageIndex": 5
}
```

@tab 音訊（完整級）

```jsonc
{
  "type": 4,
  "contentId": 4,
  "undoId": 3,
  "path": "audio/explanation.mp3",
  "mimeType": "audio/mpeg",
  "volume": 0.8,
  "startTime": 2.5
}
```

:::

## 回退

| 讀取器缺少的能力 | 顯示方式 |
| --- | --- |
| Media（核心級、基礎級） | 略過 |
| PDF、音訊、影片（標準級） | 在版面上保留該媒體的位置，並提示不支援 |

匯出到核心級、基礎級時可以刪除 Media；PDF 可以把目前頁面點陣化為 PNG，見[相容匯出](../compatibility#相容匯出)。

## 相關

- [資源包](../file/extra)
- [Canvas 區塊](canvas)
- [相容與回退](../compatibility)
