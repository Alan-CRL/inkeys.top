---
title: 圖形預設登錄表
---

**本附錄登錄 UInk 1.1 的圖形預設**：每個預設的名稱、`construction` 參數，以及如何從參數產生部件。完整級編輯器據此重建圖形，讓使用者在另一款軟體裡繼續拖曳頂點、修改邊數或高度。

::: tip 等級
完整級。低等級讀取器直接顯示檔案中的部件，不需要閱讀本附錄（SHAPE-12、SHAPE-15）。
:::

## 通用約定

- **PRESET-1** 顯示永遠以檔案中的部件為準。編輯器從 `construction` 重建的部件可以與檔案中的部件有細微差異（浮點誤差、取樣點數），這不是錯誤；使用者編輯後，以重建結果取代全部部件。
- **PRESET-2** `construction` 中的座標都是物件的**局部座標**（`transform` 之前），y 軸向下，單位與 Canvas 相同。最終部件 = 局部幾何經物件 `transform` 變換後的結果。
- **PRESET-3** 點寫成 `{ x: float32, y: float32 }`，與 Shape 幾何一致。
- **PRESET-4** `construction` 只寫對該預設有意義的鍵；讀取器忽略不認識的鍵，缺少的鍵使用本頁的預設值。缺少必需的鍵或取值無效時，物件退回物件層（SHAPE-15），不拒絕整頁。
- **PRESET-5** 不認識的 `preset` 名稱：退回物件層。私有預設使用 `x-廠商-名稱` 形式，例如 `x-inkeys-protractor`。
- **PRESET-6** 曲線按 **0.25 個 Canvas 單位**的最大誤差取樣成折線：半徑為 `R` 的圓弧，每段角度 `step = 2 × acos(1 − tol / R)`，其中 `tol = 0.25 / max(1, M)`，`M` 為物件 `transform` 線性部分的最大奇異值；`R ≤ tol` 時 `step = π / 2`。

### `construction` 欄位

| 欄位 | 類型 | 預設 | 說明 |
| --- | --- | --- | --- |
| `start` | Point | — | 起點；含義隨預設變化 |
| `end` | Point | — | 終點；含義隨預設變化 |
| `vertices` | `Array<Point>` | — | 頂點表；編輯後的三角形、四邊形，或折線、多邊形 |
| `mode` | int32 | 見各預設 | 建立方式：`0` Drag（拖出外框）、`1` Center（圓心 + 半徑） |
| `constraint` | int32 | `0` | `0` Free、`1` Isosceles 等腰、`2` Equilateral 等邊 |
| `constraintVertex` | uint32 | `0` | 三角形的約束頂點索引 `a`（`0`–`2`）；底邊為頂點 `(a+2)%3 → (a+1)%3` |
| `cornerRadius` | float32 | `0` | 矩形圓角半徑 |
| `sides` | uint32 | `3` | 邊數 |
| `sweep` | float32 | — | 圓弧掃角，弧度；正值為順時針（y 軸向下） |
| `height` | float32 | — | 立體的高，沿螢幕垂直方向；負值向上，不得為 `0` |
| `baseSize` | Point | — | 長方體底面的長（`x`）與寬（`y`） |
| `radius` | float32 | — | 圓柱、圓錐、角柱、角錐底面外接圓半徑 |
| `baseRotation` | float32 | `0` | 底面繞垂直軸旋轉的角度，弧度；投影方向不變 |
| `mirrored` | bool | `false` | 斜軸方向：`false` 向右上 45°，`true` 向左上 135° |
| `offset` | Point | `{0, 0}` | 頂面或錐頂相對底面中心的偏移（模型座標，隨 `baseRotation` 旋轉） |
| `right` | bool | `false` | 直角柱、直角錐：為 `true` 時 `offset` 必須為 `{0, 0}` |

### style

`object.style` 儲存編輯用的樣式。部件上的 `stroke` / `fill` 是它的計算結果。

| 欄位 | 類型 | 預設 | 說明 |
| --- | --- | --- | --- |
| `stroke` | bool | `true` | 是否描邊；`stroke` 與 `fill` 至少一個為 `true` |
| `fill` | bool | `false` | 是否填滿；只用於可填滿的預設 |
| `strokeColor` | Color Map | 黑色 | 描邊顏色 |
| `fillColor` | Color Map | 黑色 | 填滿顏色 |
| `strokeOpacity` | float32 | `1` | 描邊透明度 |
| `fillOpacity` | float32 | `1` | 填滿透明度 |
| `width` | float32 | `2` | 線寬，**局部單位**；部件的描邊寬度 = `width × √\|det T\|` |
| `linePattern` | int32 | `0` | `0` Solid、`1` Dashed、`2` Dotted、`3` DashDot |
| `dashOffset` | float32 | `0` | 虛線偏移，Canvas 單位，不隨 `transform` 縮放 |

- **PRESET-7** `linePattern` 按下表換算成部件的 `dashArray`（`w` 為部件的描邊寬度），並使用 Round 端帽：

  | `linePattern` | `dashArray` |
  | --- | --- |
  | Solid | 空 |
  | Dashed | `[4w, 6w]` |
  | Dotted | `[0, 3w]` |
  | DashDot | `[4w, 5w, 0, 5w]` |

### aux

`object.aux` 是輔助標記的位元遮罩：

| 位元 | 名稱 | 適用預設 | 產生的輔助部件 |
| --- | --- | --- | --- |
| `1` | Center | `circle`、`regular-polygon`、`arc`、`sector` | 圓心處一個實心 Circle |
| `2` | Foci | `ellipse` | 兩個焦點處各一個實心 Circle |
| `4` | Diagonals | `rectangle`、`rounded-rectangle`、`parallelogram`、`rhombus`、`trapezoid` | 兩條對角線（頂點 0→2、1→3），Dashed |

- **PRESET-8** 輔助部件排在本體部件之後，計入 `partCount`。點是只有填滿、沒有描邊的 Circle：半徑為 `max(部件描邊寬度, 2)`，顏色取描邊顏色、透明度取 `strokeOpacity`（沒有描邊時取填滿顏色與 `fillOpacity`）；只有填滿、沒有描邊的物件不產生輔助部件。不適用的位元忽略。

## 平面預設

記 `s = start`、`e = end`，`l = min(s.x, e.x)`、`r = max(s.x, e.x)`、`t = min(s.y, e.y)`、`b = max(s.y, e.y)`、`w = r − l`、`h = b − t`、`cx = l + w/2`、`cy = t + h/2`。

<!-- visual: preset-planar — 平面预设一览：每个图形上标出 start、end 与派生出的顶点 -->
<UInkPresetPlanar />

| `preset` | 必需參數 | 局部幾何 | 部件 |
| --- | --- | --- | --- |
| `line` | `start`、`end` | 線段 `s → e` | Line ×1 |
| `arrow` | `start`、`end` | 桿 `s → e`；箭頭見 PRESET-9 | Line + Polyline |
| `rectangle` | `start`、`end` | 外框 `(l, t)`–`(r, b)`；圓角 `min(cornerRadius, min(w, h) / 2)` | Rectangle ×1 |
| `rounded-rectangle` | `start`、`end` | 同上，圓角固定為 `min(w, h) × 0.2` | Rectangle ×1 |
| `circle` | `start`、`end`、`mode` | 見 PRESET-10 | Circle ×1 |
| `ellipse` | `start`、`end` | 外框內切橢圓，中心 `(cx, cy)`，半軸 `w/2`、`h/2` | Ellipse ×1 |
| `triangle` | `start`、`end` | 見 PRESET-11 | Polygon ×1 |
| `parallelogram` | `start`、`end` | `k = (e.x − s.x) / 4`；頂點 `s`、`(e.x − k, s.y)`、`e`、`(s.x + k, e.y)` | Polygon ×1 |
| `rhombus` | `start`、`end` | 外框四邊中點：`(cx, t)`、`(r, cy)`、`(cx, b)`、`(l, cy)` | Polygon ×1 |
| `trapezoid` | `start`、`end` | `(l + w/4, t)`、`(r − w/4, t)`、`(r, b)`、`(l, b)` | Polygon ×1 |
| `regular-polygon` | `start`（中心）、`end`（第一個頂點）、`sides`（3–14） | 第 `i` 個頂點 = 把 `e − s` 繞 `s` 旋轉 `2πi / sides`（順時針） | Polygon ×1 |
| `polyline` | `vertices`（≥ 2） | 依次連接 | Polyline ×1 |
| `polygon` | `vertices`（≥ 3） | 簡單多邊形：不自交、面積不為 0 | Polygon ×1 |
| `arc` | `start`（圓心）、`end`（起點）、`sweep` | 見 PRESET-12 | Polyline ×1 |
| `sector` | 同 `arc` | 見 PRESET-12 | Polygon ×1 |

- **PRESET-9** 箭頭：`d = (e − s) / |e − s|`，箭頭長 `L = 3 × style.width`，`base = e − d × L`，`n = (−d.y, d.x)`。箭頭部件是三點 Polyline `[base + n × 1.5 × style.width, e, base − n × 1.5 × style.width]`，**始終為實線**，即使桿是虛線。箭頭不使用 Marker（SHAPE-9）。
- **PRESET-10** 圓：`mode = 1`（Center）時圓心 `s`、半徑 `|e − s|`；`mode = 0`（Drag）時邊長 `side = max(w, h)`，半徑 `side / 2`，圓心 `s + (sx, sy) × side / 2`，其中 `sx`、`sy` 為 `e − s` 對應分量的正負號（為 `0` 時取 `+1`）。`circle` 的 `mode` 預設為 `1`。
- **PRESET-11** 三角形：有 `vertices`（3 點）時直接使用。否則：`constraint = 2`（等邊）時以 `s` 為中心、`e` 為第一個頂點作正三角形（同 `regular-polygon`）；其餘情況頂點為 `(cx, t)`、`(r, b)`、`(l, b)`。`constraint = 1`（等腰）的 `vertices` 必須滿足約束頂點在底邊的中垂線上。
- **PRESET-12** 圓弧：圓心 `s`，半徑 `R = |e − s|`，起始角 `atan2(e.y − s.y, e.x − s.x)`，掃角 `sweep`，`0 < |sweep| ≤ 2π`。按 PRESET-6 計算段數 `max(2, ceil(|sweep| / step))`，等角取樣（含兩端）。扇形在弧點之後加上圓心封閉；`|sweep| = 2π` 時不加圓心，並去掉與首點重合的末點。
- **PRESET-13** `parallelogram`、`rhombus`、`trapezoid` 被編輯後寫入 `vertices`（4 點）：平行四邊形滿足 `v0 + v2 = v1 + v3`；菱形還要求四邊等長；梯形 `constraint = 0` 時上下底保持水平（`v0.y = v1.y`、`v2.y = v3.y`），傾斜放進 `transform`。

## 立體預設

立體用斜二測投影畫在平面上：底面在「模型平面」裡，透過投影變成平行四邊形或橢圓，再沿螢幕垂直方向拉出高度。

<!-- visual: preset-solids（交互）— 长方体、圆柱、圆锥、棱柱、棱锥；拖动 baseRotation 与 mirrored，隐藏边实时变成虚线 -->
<UInkPresetSolids />

| `preset` | 必需參數 | 底面 | 部件 |
| --- | --- | --- | --- |
| `cuboid` | `start`（底面中心）、`height`、`baseSize` | 矩形 `(±baseSize.x/2, ±baseSize.y/2)` | Line ×12 |
| `cube` | 同上，`baseSize.x = baseSize.y = \|height\|` | 正方形 | Line ×12 |
| `cylinder` | `start`、`height`、`radius` | 圓 | Line + Polyline，數量隨可見性變化 |
| `cone` | `start`、`height`、`radius` | 圓，頂面收成錐頂 | Line + Polyline |
| `prism` | `start`、`height`、`radius`、`sides`（3–8） | 正 `sides` 邊形 | Line ×3n |
| `pyramid` | `start`、`height`、`radius`、`sides`（3–8） | 正 `sides` 邊形，頂面收成錐頂 | Line ×2n |

`end` 不參與立體的幾何。

### 投影

- **PRESET-14** 投影係數 `(kx, ky)`：`cuboid`、`cube`、`prism`、`pyramid` 為 `(k, −k)`，其中 `k = 1 / (2√2) ≈ 0.3535533906`；`mirrored = true` 時 `kx` 取負。`cylinder`、`cone` 為 `(0, −1/3)`，不受 `mirrored` 影響。
- **PRESET-15** 模型點 `(x, y, z)` 先繞垂直軸旋轉 `θ = baseRotation`：`x' = cosθ·x − sinθ·y`，`y' = sinθ·x + cosθ·y`；再投影為局部點 `start + (x' + kx·y', ky·y' + z)`。底面 `z = 0`，頂面 `z = height`；頂面與錐頂的模型座標再加上 `offset`。
- **PRESET-16** 圓柱、圓錐的底面圓周按 PRESET-6 取樣，`R` 取 `radius × M'`（`M'` 為矩陣 `[[1, 0], [kx, ky]]` 的最大奇異值），段數至少 32 且無條件進位為 4 的倍數；第一個取樣點為模型點 `(radius·cosθ, −radius·sinθ)`，使四個軸端點落在投影橢圓的極值上。另外在兩條輪廓母線的切點處插入取樣點：令視線 `V` 見 PRESET-17，`a = V.x − V.z·offset.x / height`，`b = V.y − V.z·offset.y / height`，`c = cone ? −V.z·radius / height : 0`；`|c| < hypot(a, b)` 時，在角度 `atan2(b, a) ± acos(c / hypot(a, b))` 處插入半徑為 `radius` 的點，然後按角度重新排序。

### 隱藏邊

- **PRESET-17** 視線向量 `V = (kx·cosθ − sinθ, −kx·sinθ − cosθ, ky)`。取立體內部點 `I = (offset.x / 2, offset.y / 2, height / 2)`，每個面的法線 `n` 取朝外方向（與「面上一點 − I」的內積為正）。`dot(n, V) < −10⁻⁶ × |n|` 的面是**背面**。
- **PRESET-18** 一條邊**隱藏**，若且唯若與它相鄰的兩個面都是背面。隱藏邊寫成虛線（`linePattern = Dashed`），可見邊沿用物件樣式。

### 部件順序

- **PRESET-19** 底面頂點按以下順序編號：長方體、正方體為 `v0 = (−bx/2, −by/2)`、`v1 = (bx/2, −by/2)`、`v2 = (bx/2, by/2)`、`v3 = (−bx/2, by/2)`（`bx`、`by` 為 `baseSize.x`、`baseSize.y`）；角柱、角錐為 PRESET-15 旋轉前的正多邊形頂點，`v0 = (radius, 0)`，依次按 `2π / sides` 順時針旋轉。底邊 `i` 為 `vi → v(i+1)`，側面 `i` 由底邊 `i` 與對應的頂邊或錐頂構成，側稜 `i` 從 `vi` 出發。對每個 `i = 0 … n−1` 依次輸出：底邊 `i`、頂邊 `i`（錐體沒有）、側稜 `i`。圓柱、圓錐沒有直的底邊與頂邊，側稜只在輪廓母線處輸出；底面（與圓柱頂面）的圓周按可見性切段，從可見性變化處開始，同一可見性的連續弧合併成一個 Polyline。
- **PRESET-20** 立體只描邊，不填滿；物件 `transform` 只能是等比縮放、翻轉與平移（不能旋轉），朝向由 `baseRotation` 表達。

## 封閉虛線

- **PRESET-21** 封閉圖形（矩形、圓、多邊形等）的虛線以四個錨點固定相位：設輪廓周長為 `P`，從輪廓起點量起的距離為 `d`，則 `quarter = P / 4`，`centered = d − quarter × floor(d / quarter + 0.5)`，相位座標為 `|centered| + (Dotted ? 0 : 2w)`。錨點處總是一段實線的中點（點線時為一個點），圖樣向兩側對稱展開。相位座標與 `dashOffset` 的方向一致（SHAPE-26）。
- **PRESET-22** 輪廓起點：多邊形為第一個頂點；直角矩形為左上角；圓角矩形為右上角圓弧的起點，順時針；圓與橢圓為局部角度 `0` 處 `(cx + rx, cy)`。
- **PRESET-23** 寫入部件時，有填滿則先寫一個只有填滿的部件；再把描邊按 `[kP/8, (k+1)P/8]` 拆成 8 條 Polyline，奇數段反向，每段 `dashOffset = style.dashOffset + (Dotted ? 0 : 2w)`（SHAPE-8）。讀取器按普通虛線規則繪製這 8 段即可得到對稱的外觀。

## 舊版圖形

以下預設沒有 `construction`，以部件本身為準（SHAPE-13）：

| `preset` | 部件 |
| --- | --- |
| `legacy-solid-line` | Line，實線 |
| `legacy-dashed-line` | Line，`dashArray = [4w, 6w]` |
| `legacy-outline-rectangle` | Rectangle，只描邊，帶小圓角 |
| `legacy-filled-rectangle` | Rectangle，只填滿 |

## 相關

- [Shape 區塊](../blocks/shape)
- [筆尖與端帽](../common/nib)
