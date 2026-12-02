---
title: 筆尖與端帽
---

**筆尖描述 `nib` 說明一條 Ink 用什麼形狀的筆尖寫成，端帽說明筆跡兩端的形狀。** 同一套欄位還用於 Shape 描邊的 `lineCap` 與 `lineJoin`。沒有這些欄位時，筆跡按圓形筆尖、圓頭繪製，這也是核心級讀取器的畫法。

::: tip 等級
- **基礎級**：`nib`、Ink 的 `cap`、Shape 描邊的 `lineCap` 與 `lineJoin`。
- **Inkeys 附加級**：Erase Ink 上的 `nib`（矩形、方形橡皮擦）。
- 核心級讀取器忽略這些欄位，按圓形筆尖、圓頭繪製。
:::

## Nib Map

| 欄位 | 類型 | 要求 | 說明 |
| --- | --- | --- | --- |
| `shape` | int32 | Optional | `0` Circle（預設）、`1` Rectangle；`2`–`127` 保留，`128`+ 私有 |
| `aspect` | float32 | Conditional | 矩形筆尖的寬 ÷ 高，必須大於 `0`；`shape = 1` 時必填 |
| `orientation` | int32 | Optional | `0` Fixed（預設）、`1` FollowDirection |

<!-- visual: nib-shapes — 圆形笔尖、1:8 竖直矩形（荧光笔）、2:3 矩形与 1:1 方形（橡皮）沿同一路径扫过的形状 -->
<UInkNibShapes />

### 筆尖尺寸

設某點的 `width` 為 `w`，矩形筆尖的寬為 `W`、高為 `H`，`a = aspect`。

- 圓形筆尖：直徑 = `w`。
- 矩形筆尖：`H = w`，`W = a × H`。例如 `w = 24` 時，1:8 螢光筆是 3 × 24，2:3 矩形橡皮擦是 16 × 24，1:1 方形橡皮擦是 24 × 24。

<!-- visual: nib-size — 圆形、1:8、2:3、1:1 四种笔尖在 width = 24 时的宽高标注 -->
<UInkNibSize />

### 方向

- `Fixed`：矩形與 Canvas 座標軸對齊，高沿 Canvas Y 方向，不隨書寫方向轉動。
- `FollowDirection`：矩形的寬沿該點的書寫方向，高與書寫方向垂直。每個點的書寫方向按 NIB-8 確定。

<!-- visual: nib-orientation — 同一条折线分别用 Fixed 与 FollowDirection 的 1:4 矩形笔尖书写，标出拐点处取平分方向 -->
<UInkNibOrientation />

## 端帽

`cap`（Ink）與 `lineCap`（Shape 描邊）使用同一個列舉：

| 值 | 名稱 | 筆跡兩端的形狀 |
| --- | --- | --- |
| `0` | Round | 端點處加一個直徑等於該處寬度的半圓 |
| `1` | Square | 端點沿書寫方向向外延伸半個寬度，形成方頭 |
| `2` | Butt | 在端點處截止，不延伸 |
| `3`–`127` | 保留 | — |
| `128`+ | 私有 | — |

Ink 的端帽只對圓形筆尖有效；矩形筆尖的兩端始終是筆尖矩形自身的邊（NIB-3）。

`lineJoin`（只用於 Shape 描邊）：

| 值 | 名稱 | 折線轉角 |
| --- | --- | --- |
| `0` | Round | 圓角 |
| `1` | Miter | 尖角；尖角過長時按 Bevel 繪製，見 SHAPE-10 |
| `2` | Bevel | 斜角 |

<!-- visual: caps-joins — Round / Square / Butt 端帽与 Round / Miter / Bevel 拐角并排对比；Miter 超过限值 4 时退回斜切 -->
<UInkCapsJoins />

## 規則

- **NIB-1** 沒有 `nib` 時，筆尖為圓形，`width` 是直徑。
- **NIB-2** 筆跡是筆尖沿點序列掃過的區域。點與點之間如何內插由軟體決定（INK-7），但筆尖形狀、大小與方向必須符合本頁定義。
- **NIB-3** Ink 的 `cap` 只對圓形筆尖有效，缺少時按 Round。矩形筆尖的兩端始終是筆尖矩形自身的邊，不再向外延伸：讀取器忽略矩形筆尖上的 `cap`，寫入器可以不寫。
- **NIB-4** Shape 描邊缺少 `lineCap` 時按 Round，缺少 `lineJoin` 時按 Round。
- **NIB-5** 長度為 `0` 的虛線段（`dashArray` 中的 `0`）在 Round 端帽下畫成圓點，在 Square 端帽下畫成方點，在 Butt 端帽下不可見。寫入器表達點線時必須使用 Round 或 Square 端帽。
- **NIB-6** `shape = 1` 而 `aspect` 缺失或無效（非正數、NaN、Infinity）時，讀取器按圓形筆尖繪製並回報警告。
- **NIB-7** 不認識的 `shape`、`orientation`、`cap`、`lineCap`、`lineJoin` 取值，讀取器按各自的預設值處理。
- **NIB-8** `FollowDirection` 筆尖在每個點的書寫方向：首點取第一段的方向，末點取最後一段的方向，中間的點取進入方向與離開方向（單位向量）的平分方向；兩者正好相反時取離開方向。長度為 `0` 的線段略過；只有一個點或所有點重合時，按 `Fixed` 繪製。點與點之間的方向如何過渡由軟體決定（INK-7）。

## Inkeys 的取值

| 筆 | `shape` | `aspect` | `orientation` | 端帽 |
| --- | --- | --- | --- | --- |
| 一般筆 | Circle | — | — | Round |
| 螢光筆 | Rectangle | `0.125`（1:8） | Fixed | —（筆尖的邊） |
| 圓形橡皮擦 | Circle | — | — | Round |
| 矩形橡皮擦 | Rectangle | `0.6666667`（2:3） | Fixed | —（筆尖的邊） |
| 方形橡皮擦 | Rectangle | `1` | Fixed | —（筆尖的邊） |

Inkeys 軟體內部用「與同尺寸圓形橡皮擦面積相等」的慣例決定矩形、方形橡皮擦的大小。寫入檔案時，Inkeys 把軟體內部的橡皮擦尺寸 `s` 換算成筆尖高度 `H = (s / 2) × √(π / a)`，寫進點的 `width`；檔案中只儲存直觀的寬高，讀取器不需要知道這個換算。

## 回退

| 讀取器缺少的能力 | 顯示方式 |
| --- | --- |
| `nib`（核心級） | 圓形筆尖，`width` 當作直徑 |
| `cap`、`lineCap`、`lineJoin`（核心級） | 圓頭、圓角 |

螢光筆按圓形筆尖回退時，`width` 原本表示筆尖高度，當作直徑後筆跡粗細不變，只是兩端與轉角變圓。

## 相關

- [Ink 區塊](../blocks/ink)
- [Shape 區塊](../blocks/shape)
