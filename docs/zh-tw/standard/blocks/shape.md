---
title: Shape 區塊
---

- Type ID：`5`
- 類型：Map

**Shape 是一個可以直接畫出來的參數化圖形**：直線、折線、矩形、正方形、橢圓、圓、多邊形。它儲存最終幾何、單色描邊與單色填滿，任何支援 Shape 的讀取器都能畫出相同的外觀。複雜圖形（箭頭、立體圖形等）由多個 Shape 部件組成，再用圖形物件層 `object` 組合成一個可編輯的整體。

::: tip 等級
- **核心級**：七種幾何（含旋轉）、描邊顏色與寬度、單色填滿；可以忽略透明度。
- **基礎級**：`opacity`、虛線、箭頭、圓角、`lineCap` / `lineJoin`。
- **標準級**：圖形物件層 `object`：多個部件作為一個物件選取、移動、刪除。
- **完整級**：物件層中的 `construction` 與註冊的預設（可跨軟體重新編輯）、私有幾何、`renderOnlyWhenLatest`。
:::

## 何時使用

- 使用者畫的直線、箭頭、矩形、圓、多邊形、立體圖形等。
- 手寫筆跡被辨識為圖形後的結果。
- 曲線（圓弧、拋物線、雙曲線、函數圖形）與不規則的自由圖形：按順序取點，寫成 Polyline 或 Polygon，見[曲線與自由圖形](#曲線與自由圖形)。UInk 1.1 不註冊曲線方程式，也不註冊貝茲曲線。

## 欄位

| 欄位 | 類型 | 要求 | 等級 | 說明 |
| --- | --- | --- | --- | --- |
| `type` | uint16 | Required | 核心 | 固定為 `5` |
| `contentId` | uint32 | Required | 核心 | 與 Ink 共用的內容序號（INK-2） |
| `undoId` | uint32 | Required | 標準 | 復原組編號（INK-3） |
| `shapeType` | int32 | Required | 核心 | 幾何類型，見下表 |
| `geometry` | Map | Required | 核心 | 由 `shapeType` 決定的幾何資料 |
| `stroke` | Map | Conditional | 核心 | 描邊；Line、Polyline 必填 |
| `fill` | Map | Conditional | 核心 | 填滿；只用於封閉圖形 |
| `object` | Map | Optional | 標準 | 圖形物件層，見[圖形物件層](#圖形物件層) |
| `renderOnlyWhenLatest` | bool | Optional | 完整 | 預設為 `false`，規則同 INK-15 |
| `extra` | Map | Optional | — | 軟體私有欄位 |

### `shapeType`

| 值 | 名稱 | 幾何 |
| --- | --- | --- |
| `0` | Line | 兩個端點 |
| `1` | Polyline | 至少兩個點的折線 |
| `2` | Rectangle | 矩形或圓角矩形，寬高可以不同 |
| `3` | Square | 正方形，編輯時保持等比 |
| `4` | Ellipse | 橢圓，寬高可以不同 |
| `5` | Circle | 圓，編輯時保持等比 |
| `6` | Polygon | 至少三個點的封閉多邊形 |
| `7`–`127` | 保留 | — |
| `128`+ | 私有 | — |

<!-- visual: shape-geometry — 七种几何并排：标出 points、centerX/centerY、width/height、size、radius、rotation 与圆角半径 -->
<UInkShapeGeometry />

## 幾何

所有座標都是 Canvas 絕對座標（不採用 Ink 的相對位移），單位為 Device 像素，必須是有限數。

### Line、Polyline、Polygon

`geometry.points` 是 `Array<Map>`，每個點為 `{ x: float32, y: float32 }`。

- **SHAPE-1** Line 恰好兩個點；Polyline 至少兩個點；Polygon 至少三個點。
- **SHAPE-2** Polygon 按順序連接各點，並自動連接最後一點與第一點；寫入器不得重複寫入首點。填滿使用非零環繞規則。三角形等基礎多邊形用 Polygon 表示。

### Rectangle 與 Ellipse

| 欄位 | 類型 | 要求 | 等級 | 說明 |
| --- | --- | --- | --- | --- |
| `centerX` | float32 | Required | 核心 | 中心 X |
| `centerY` | float32 | Required | 核心 | 中心 Y |
| `width` | float32 | Required | 核心 | 寬度，大於 `0` |
| `height` | float32 | Required | 核心 | 高度，大於 `0` |
| `rotation` | float32 | Optional | 核心 | 弧度，順時針為正，預設為 `0` |
| `cornerRadiusX` | float32 | Optional | 基礎 | 只用於 Rectangle，圓角橫向半徑，預設為 `0` |
| `cornerRadiusY` | float32 | Optional | 基礎 | 只用於 Rectangle，圓角縱向半徑，預設為 `0` |

- **SHAPE-3** 圓角的兩個欄位必須同時出現：都為 `0`（直角），或都大於 `0` 且分別不超過 `width / 2`、`height / 2`。只出現一個或取值不合規時，讀取器按直角顯示並回報警告。Ellipse 上出現圓角欄位時忽略。

### Square

| 欄位 | 類型 | 要求 | 說明 |
| --- | --- | --- | --- |
| `centerX` | float32 | Required | 中心 X |
| `centerY` | float32 | Required | 中心 Y |
| `size` | float32 | Required | 邊長，大於 `0` |
| `rotation` | float32 | Optional | 弧度，預設為 `0` |

### Circle

| 欄位 | 類型 | 要求 | 說明 |
| --- | --- | --- | --- |
| `centerX` | float32 | Required | 圓心 X |
| `centerY` | float32 | Required | 圓心 Y |
| `radius` | float32 | Required | 半徑，大於 `0` |

## 曲線與自由圖形

UInk 只有七種幾何，沒有「曲線」類型。**任何曲線或不規則圖形，都在曲線上按順序取足夠密的點，用直線段依次連起來**：不封閉的寫成 Polyline，封閉的寫成 Polygon。讀取器只要按順序連線就能畫出來，不需要知道它原來是什麼曲線，所以核心級讀取器也能正確顯示。

以雙曲線 x² / a² − y² / b² = 1 為例：

1. **取點**：用參數式 x = a·cosh t、y = b·sinh t，讓 t 由小到大，依次算出曲線上的點，再加上中心座標。
2. **取多密**：點要密到折線與真實曲線的距離不超過 0.25 個單位（SHAPE-24），肉眼看不出稜角。彎得厲害的地方（頂點附近）多取點，平直的地方少取點；`a = 120`、`b = 90`、`t ∈ [−1.9, 1.9]` 時，每支約 30 個點。
3. **斷開的分別寫**：雙曲線有左右兩支，互不相連，各寫成一個 Polyline（SHAPE-25）。不要把兩支連成一條折線，否則中間會多出一條線。
4. **輔助線**：漸近線是兩條普通的 Line，可以加虛線。
5. **組合成一個物件**（選用，標準級）：用圖形物件層把兩支與兩條漸近線組成一個物件，編輯時一起選取、移動；沒有對應的預設，所以不寫 `preset`。

封閉的自由圖形（心形、手繪輪廓、函數圍成的區域）同理：沿邊界取點，寫成 Polygon，首點不重複寫入（SHAPE-2），可以填滿。

<!-- visual: shape-curves（交互）— 双曲线写成两条 Polyline：滑块改变每支的采样点数，折线逐渐贴近真实曲线；渐近线是两条虚线 Line，四个部件组成一个对象 -->
<UInkShapeCurves />

- **SHAPE-24** 七種幾何以外的曲線與不規則圖形必須寫成按順序取樣的點：不封閉的寫成 Polyline，封閉的寫成 Polygon。寫入器應讓折線與原曲線的最大距離不超過 0.25 個單位（與 PRESET-6 相同）；讀取器按普通 Polyline、Polygon 繪製，不得猜測或平滑成其他曲線。
- **SHAPE-25** 一條曲線由幾段互不相連的部分組成時（例如雙曲線的兩支），每段寫成一個 Shape，不得用多出來的線段把它們連起來。需要整體編輯時，用圖形物件層組合（SHAPE-11），沒有註冊的預設時不寫 `preset`。

## 描邊與填滿

### Stroke Map

| 欄位 | 類型 | 要求 | 等級 | 說明 |
| --- | --- | --- | --- | --- |
| `color` | Color Map | Required | 核心 | 描邊顏色 |
| `opacity` | float32 | Required | 基礎 | 描邊透明度，`0`–`1` |
| `width` | float32 | Required | 核心 | 描邊寬度，大於 `0` |
| `dashArray` | `Array<float32>` | Optional | 基礎 | 虛線的線段與間隔長度，缺失或為空時是實線 |
| `dashOffset` | float32 | Optional | 基礎 | 虛線圖樣的起始偏移，預設為 `0`；正值讓圖樣朝起點方向移動（SHAPE-26） |
| `lineCap` | int32 | Optional | 基礎 | 端帽，預設為 Round，見[筆尖與端帽](../common/nib) |
| `lineJoin` | int32 | Optional | 基礎 | 轉角，預設為 Round |
| `startMarker` | int32 | Optional | 基礎 | 起點端頭，預設為 `0` |
| `endMarker` | int32 | Optional | 基礎 | 終點端頭，預設為 `0` |

### Fill Map

| 欄位 | 類型 | 要求 | 等級 | 說明 |
| --- | --- | --- | --- | --- |
| `fillType` | int32 | Required | 核心 | `0` Solid；`1`–`127` 保留，`128`+ 私有 |
| `color` | Color Map | Required | 核心 | 填滿顏色 |
| `opacity` | float32 | Required | 基礎 | 填滿透明度，`0`–`1` |

### Marker

| 值 | 名稱 | 含義 |
| --- | --- | --- |
| `0` | None | 無端頭 |
| `1` | OpenArrow | 開放式箭頭，具體外形由軟體決定 |
| `2`–`127` | 保留 | — |
| `128`+ | 私有 | — |

<!-- visual: shape-stroke — 实线、虚线 {16, 8}、dashOffset 偏移、点线 {0, 3w}（圆头）、点划线，以及 OpenArrow 端头 -->
<UInkShapeStroke />

### 規則

- **SHAPE-4** 每個 Shape 至少有 `stroke` 或 `fill` 之一。Line、Polyline 必須有 `stroke`，不得有 `fill`。封閉圖形可以只有描邊、只有填滿，或兩者都有。
- **SHAPE-5** 描邊在一個 Shape 內使用同一種顏色、透明度與固定寬度。
- **SHAPE-6** `width`、`dashArray`、`dashOffset` 的單位與座標相同（Device 像素），是儲存時最終可見的長度。軟體縮放圖形後要儲存換算後的結果；讀取器不得再額外縮放這些值。
- **SHAPE-7** 非空 `dashArray` 必須包含偶數個非負有限值，且總和大於 `0`。長度為 `0` 的線段在 Round 端帽下畫成圓點（NIB-5）；寫入器表達點線時必須使用 Round 或 Square 端帽。`dashArray` 或 `dashOffset` 無效時按實線顯示。
- **SHAPE-26** `dashOffset` 是虛線圖樣的起始相位：路徑上距起點 `s` 處，對應 `dashArray` 圖樣中的位置 `(s + dashOffset) mod 圖樣總長`。因此正值讓虛線圖樣朝起點方向移動，負值朝終點方向移動。這與 SVG 的 `stroke-dashoffset`、Canvas 2D 的 `lineDashOffset` 相同；Direct2D 的 `dashOffset` 與 `dashes` 以描邊寬度為單位，換算時除以 `width`。
- **SHAPE-8** 線型（實線、虛線、點線）只由 `dashArray` 表達，不得把一條虛線的每一小段拆成單獨的 Shape。唯一的例外：為了讓封閉圖形的虛線在轉角處對稱，寫入器可以把封閉描邊拆成若干條 Polyline 部件（各自帶 `dashOffset`），並用圖形物件層組合（SHAPE-11）。
- **SHAPE-9** Marker 只用於 Line、Polyline；封閉圖形上出現時忽略並回報警告。箭頭寫成一個帶 Marker 的 Line 或 Polyline，不額外產生 Shape。需要精確控制箭頭外形時，可以改用圖形物件層，把桿和頭寫成兩個部件。
- **SHAPE-10** UInk 不註冊 `miterLimit` 欄位。Miter 轉角應按限值 4 繪製：尖角長度（外側尖端到內側轉折點的距離）超過描邊寬度的 4 倍時（約小於 29° 的尖角），該轉角按 Bevel 繪製，與 SVG 的預設值相同。軟體採用其他限值不算錯誤；反鋸齒由軟體決定。

## 圖形物件層

複雜圖形由多個 Shape 部件組成。例如一個立方體是 12 條邊（被遮擋的邊是虛線），一個圓柱是兩個橢圓的可見弧與不可見弧加兩條側邊。圖形物件層把這些部件標記為同一個物件，讓編輯器可以整體選取、移動、刪除；完整級編輯器還可以從 `construction` 重新產生它們，繼續編輯參數。

<!-- visual: shape-object（交互）— 一个立方体拆成 12 个部件：悬停任一部件高亮整个对象；第一个部件带完整的 object，其余部件只带 ref 与 partIndex -->
<UInkShapeObject />

### 首個部件的 `object`

| 欄位 | 類型 | 要求 | 等級 | 說明 |
| --- | --- | --- | --- | --- |
| `id` | string(36) | Required | 標準 | 物件的 UUID，在檔案內唯一，不得全為 0 |
| `revision` | uint64 | Required | 標準 | 修訂號，至少為 `1`；物件內容每次變化都使用新的值 |
| `preset` | string | Optional | 標準 | 預設名稱，例如 `cuboid`、`arrow`，見[圖形預設登錄表](../appendix/shape-presets)；缺失表示沒有預設的普通物件組 |
| `partCount` | uint32 | Required | 標準 | 部件總數（含輔助部件），至少為 `1` |
| `transform` | `Array<float32>(6)` | Optional | 標準 | 物件的仿射矩陣，排列方式與 Media 相同（MEDIA-2），預設為單位矩陣 |
| `construction` | Map | Optional | 完整 | 重建物件所需的參數，只在有 `preset` 時使用，由預設定義 |
| `style` | Map | Optional | 完整 | 編輯用的樣式，見[附錄](../appendix/shape-presets#style) |
| `aux` | uint32 | Optional | 完整 | 輔助標記位元遮罩，見[附錄](../appendix/shape-presets#aux) |

### 後續部件的 `object`

| 欄位 | 類型 | 要求 | 說明 |
| --- | --- | --- | --- |
| `ref` | string(36) | Required | 首個部件的 `id` |
| `partIndex` | uint32 | Required | 部件序號，從 `1` 到 `partCount − 1` |

### 規則

- **SHAPE-11** 一個物件的全部部件必須在同一個 Canvas 中按 `partIndex` 順序連續出現，首個部件（`partIndex` 為 `0`）帶完整的 `object`，並共用同一個 `undoId`。
- **SHAPE-12** 每個部件本身都是完整、可直接繪製的 Shape，幾何已經是最終結果。讀取器不得再把 `transform` 套用到部件上；`transform` 只用於編輯器從 `construction` 重新產生部件。
- **SHAPE-13** 標準級讀取器把一個物件的全部部件當作一個整體選取、移動、刪除。編輯後，寫入器更新全部部件的幾何、使用新的 `revision`，並保持部件連續。沒有 `preset` 或 `construction` 的物件，以部件本身為準。
- **SHAPE-14** 部件缺失、數量與 `partCount` 不符、順序不連續、`ref` 找不到首個部件，或 `id` 重複時，讀取器把相關部件當作獨立的 Shape 顯示，回報警告；不得拒絕整頁。
- **SHAPE-15** 完整級讀取器認識 `preset` 且 `construction` 有效時，可以據此重建物件供編輯；重建結果與檔案中的部件不一致時，以檔案中的部件為準顯示。不認識的預設退回物件層（SHAPE-13）。

## 復原、追加與擦除

- **SHAPE-16** Shape 與 Ink、Media、Clear 共用 `contentId`，按物件串流順序處理（FILE-14）。
- **SHAPE-17** 完整的 Shape 可以追加到最後一個 Canvas；修改、移動或刪除既有 Shape 時，整頁追加新版本或完整儲存（SAVE-18）。
- **SHAPE-18** Inkeys 附加級的 Erase Ink 作用於在它之前的 Shape（INK-11）。

## 容錯

- **SHAPE-19** 缺少 `type`、`contentId`、`undoId`、`shapeType`、`geometry` 或必要樣式的 Shape，略過並回報警告。
- **SHAPE-20** 不認識的 `shapeType`：略過整個 Shape，不得猜測成其他幾何。
- **SHAPE-21** 不認識的 Marker 按 None 顯示，保留線條本身；不認識的 `fillType` 按 Solid 顯示。
- **SHAPE-22** 欄位無效且沒有對應回退規則時，該幾何或樣式無效；最終沒有有效幾何、Line / Polyline 沒有有效描邊、或封閉圖形的描邊與填滿都無效時，略過整個 Shape。
- **SHAPE-23** 有限但越界的 `opacity` 鉗制到 `0`–`1`。

## 範例

::: tabs

@tab 虛線雙向箭頭（基礎級）

```jsonc
{
  "type": 5,
  "contentId": 2,
  "undoId": 1,
  "shapeType": 0,
  "geometry": { "points": [ { "x": 120.0, "y": 240.0 }, { "x": 420.0, "y": 240.0 } ] },
  "stroke": {
    "color": { "fallback": 255 },
    "opacity": 1.0,
    "width": 4.0,
    "dashArray": [16.0, 8.0],
    "lineCap": 0,
    "startMarker": 1,
    "endMarker": 1
  }
}
```

@tab 圓角矩形（基礎級）

```jsonc
{
  "type": 5,
  "contentId": 3,
  "undoId": 2,
  "shapeType": 2,
  "geometry": {
    "centerX": 360.0, "centerY": 240.0, "width": 240.0, "height": 120.0,
    "cornerRadiusX": 24.0, "cornerRadiusY": 16.0
  },
  "stroke": { "color": { "fallback": 255 }, "opacity": 1.0, "width": 4.0 },
  "fill": { "fillType": 0, "color": { "fallback": 16777215 }, "opacity": 1.0 }
}
```

@tab 物件的首個與第二個部件（標準級）

```jsonc
{
  "type": 5, "contentId": 4, "undoId": 3, "shapeType": 0,
  "geometry": { "points": [ { "x": 100.0, "y": 300.0 }, { "x": 260.0, "y": 300.0 } ] },
  "stroke": { "color": { "fallback": 0 }, "opacity": 1.0, "width": 3.0 },
  "object": {
    "id": "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee",
    "revision": 2,
    "preset": "cuboid",
    "partCount": 12,
    "transform": [1.0, 0.0, 0.0, 1.0, 0.0, 0.0]
  }
}
{
  "type": 5, "contentId": 5, "undoId": 3, "shapeType": 0,
  "geometry": { "points": [ { "x": 260.0, "y": 300.0 }, { "x": 260.0, "y": 180.0 } ] },
  "stroke": { "color": { "fallback": 0 }, "opacity": 1.0, "width": 3.0, "dashArray": [12.0, 18.0] },
  "object": { "ref": "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee", "partIndex": 1 }
}
// ……其餘 10 個部件
```

@tab 雙曲線（核心級；組合為標準級）

```jsonc
// 左支：Polyline，頂點 (640, 540)，座標已經加上中心 (760, 540)
{
  "type": 5, "contentId": 0, "undoId": 0, "shapeType": 1,
  "geometry": { "points": [
    { "x": 349.87, "y": 834.13 },  // t = −1.9
    // ……按 t 由小到大依次取點，頂點附近更密
    { "x": 640.0, "y": 540.0 },    // t = 0，頂點
    // ……
    { "x": 349.87, "y": 245.87 }   // t = 1.9
  ] },
  "stroke": { "color": { "fallback": 0 }, "opacity": 1.0, "width": 4.0 },
  "object": {
    "id": "eeeeeeee-0016-4000-8000-000000000001",
    "revision": 1,
    "partCount": 4                 // 左支、右支、兩條漸近線；沒有 preset
  }
}
// 右支：另一個 Polyline，partIndex 1
// 兩條漸近線：Line，dashArray [12, 8]，partIndex 2、3
```

完整資料見公開範例 `core-shape-curves.uink`。

:::

## 回退

| 讀取器缺少的能力 | 顯示方式 |
| --- | --- |
| `opacity`（核心級） | 按不透明繪製 |
| 虛線、Marker、圓角（核心級） | 實線、無端頭、直角 |
| `lineCap`、`lineJoin`（核心級） | 圓頭、圓角 |
| 圖形物件層（核心級、基礎級） | 每個部件當作獨立 Shape，外觀不變 |
| `construction`（完整級以下） | 按物件層整體編輯，不能修改參數 |
| `renderOnlyWhenLatest`（完整級以下） | 忽略標記，全部顯示 |

## 相關

- [筆尖與端帽](../common/nib)
- [圖形預設登錄表](../appendix/shape-presets)
- [Color Map](../common/color)
- [Ink 區塊](ink)
