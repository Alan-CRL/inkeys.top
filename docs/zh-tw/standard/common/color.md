---
title: Color Map
---

**Color Map 是 UInk 統一的顏色結構**：一個必填的 sRGB 顏色 `fallback`，加上選用的 HDR 顏色。Ink 的顏色、Shape 的描邊與填滿、頁面背景都使用它。

::: tip 等級
- **核心級**：`fallback`。
- **完整級**：`space` + `components`（HDR 與精確色彩）。
:::

## 欄位

| 欄位 | 類型 | 要求 | 等級 | 說明 |
| --- | --- | --- | --- | --- |
| `fallback` | uint32 | Required | 核心 | `0xRRGGBB` 格式的 sRGB 顏色 |
| `space` | string | Conditional | 完整 | 色彩空間，與 `components` 成對出現 |
| `components` | `Array<float32>(3)` | Conditional | 完整 | 該色彩空間中的三個分量 |

已註冊的 `space`：

| 值 | 分量 |
| --- | --- |
| `srgb` | 使用 sRGB 傳遞函數，三個分量都在 `0`–`1` 之間 |
| `scrgb` | 線性分量，可以大於 `1` 表示 HDR 高亮，必須是有限數 |

<!-- visual: color-fallback — 同一个 HDR 黄色在 HDR 屏幕上的显示与 SDR 回退色并排 -->
<UInkColorFallback />

## 規則

- **COLOR-1** 寫入器必須保證 `fallback` 不超過 `0xFFFFFF`，並讓它代表擴充顏色在 SDR 螢幕上應有的樣子。
- **COLOR-2** 讀取器按以下順序選擇顏色：
  1. `space` 與 `components` 都缺失：使用 `fallback`。
  2. 只出現其中一個：擴充顏色無效，使用 `fallback`。
  3. `space` 不認識、`components` 長度不是 3、任一分量不是有限數、或 `srgb` 分量超出 `0`–`1`：使用 `fallback`。
  4. 否則使用擴充顏色。
- **COLOR-3** 容錯讀到超過 `0xFFFFFF` 的 `fallback` 時，可以只取低 24 位元。`fallback` 缺失或類型錯誤時，所在的顏色或樣式無效，按所屬區塊的容錯規則處理。
- **COLOR-4** 色域對應與 HDR / SDR 色調對應由軟體決定；UInk 不保證不同螢幕上的顏色逐像素一致。

## 範例

```jsonc
{
  "fallback": 16763904,                // 0xFFCC00
  "space": "scrgb",
  "components": [1.8, 0.65, 0.1]
}
```

## 回退

| 讀取器缺少的能力 | 顯示方式 |
| --- | --- |
| HDR（完整級以下） | 使用 `fallback` |

## 相關

- [Ink 區塊](../blocks/ink)
- [Shape 區塊](../blocks/shape)
- [Canvas 區塊](../blocks/canvas)
