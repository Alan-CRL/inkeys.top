---
title: Device 結構
---

- 類型：Map
- 位置：Header Extension 的 `devices` 登錄表

**Device 描述一塊顯示區域在哪裡、有多大**：可以是一台顯示器（Display），也可以是顯示器裡的一個視窗或「板中板」（Window）。Device 不是頂層區塊，只出現在登錄表裡。

::: tip 等級
- **核心級**：只需要知道有哪些 Device，按 FILE-9 取第一個 Device 的 Canvas 顯示。
- **完整級**：多 Device 的位置、Window 巢狀與 `zIndex` 合成。
:::

## 單位

- **DEV-1** Device 的位置與尺寸使用像素：Display 使用系統虛擬桌面的像素座標，Window 使用父 Device 的像素座標。Canvas 的座標與筆跡寬度使用所屬 Device 的像素（INK-6）。
- **DEV-2** 檔案不記錄 DPI 縮放。同一個檔案在 DPI 不同的螢幕上開啟時，筆跡相對螢幕的實際大小可能不同；需要保持視覺大小的軟體可以調整 Canvas 的 `viewport.scale`。
- **DEV-3** Device 只描述顯示區域本身，不描述它正在看 Canvas 的哪一部分；那是 Canvas `viewport` 的職責。Device 的 `x` / `y` 不得當作 `viewport` 使用。

## 公用欄位

| 欄位 | 類型 | 要求 | 說明 |
| --- | --- | --- | --- |
| `guid` | string(36) | Required | Device 的永久 UUID |
| `deviceType` | int32 | Required | `0` Display、`1` Window；`2`–`127` 保留，`128`+ 私有 |
| `name` | string | Optional | 顯示名稱 |
| `hardware` | Map | Optional | 實體顯示器的比對資訊，只用於 Display |
| `extra` | Map | Optional | 軟體私有欄位 |

## Display

| 欄位 | 類型 | 要求 | 說明 |
| --- | --- | --- | --- |
| `x` | int32 | Required | 在系統虛擬桌面中的 X 原點，可以為負 |
| `y` | int32 | Required | 在系統虛擬桌面中的 Y 原點，可以為負 |
| `width` | uint32 | Required | 寬度，大於 `0` |
| `height` | uint32 | Required | 高度，大於 `0` |

### Hardware Map

全部欄位皆為選用，只用於把 Device 比對到實際的顯示器：

| 欄位 | 類型 | 說明 |
| --- | --- | --- |
| `name` | string | 硬體回報的名稱 |
| `id` | string | 平台提供的硬體識別碼 |
| `identifiers` | `Map<string, string>` | 其他識別碼，鍵和值都是 string |
| `physicalWidth` | uint32 | 原生解析度寬度，大於 `0` |
| `physicalHeight` | uint32 | 原生解析度高度，大於 `0` |
| `scaleFactor` | float32 | 儲存時系統的顯示縮放比例，僅供參考，有限正數 |

- **DEV-4** `hardware` 中的資訊不參與座標計算。硬體無法比對時，讀取器仍使用儲存的幾何或目前顯示區域繼續載入。

## Window

| 欄位 | 類型 | 要求 | 說明 |
| --- | --- | --- | --- |
| `parentDeviceGuid` | string(36) | Required | 父 Display 或 Window |
| `x` | float32 | Required | 相對父 Device 的 X |
| `y` | float32 | Required | 相對父 Device 的 Y |
| `width` | float32 | Required | 寬度，大於 `0` |
| `height` | float32 | Required | 高度，大於 `0` |
| `zIndex` | uint32 | Required | 同一父 Device 下的堆疊順序，越大越靠前 |

<!-- visual: device-tree — 两台显示器并排（第二台原点 x=3840），第一台上有一个板中板 Window，标出各自的 x/y/width/height -->
<UInkDeviceTree />

- **DEV-5** Window 可以巢狀包含 Window，可以部分超出父區域，超出部分由宿主裁剪。
- **DEV-6** `zIndex` 相同時，後註冊的 Window 在上（FILE-13）。
- **DEV-7** Device 樹不得有循環。`parentDeviceGuid` 找不到或形成循環時，讀取器斷開該參照，把這個 Window 當作暫時的根顯示區域，並回報警告（FILE-22）。
- **DEV-8** 不認識的 `deviceType`：當作本次載入暫時使用的根顯示區域（FILE-21）。

## 範例

```jsonc
[
  {
    "guid": "11111111-1111-4111-8111-111111111111",
    "deviceType": 0,
    "name": "主顯示器",
    "x": 0, "y": 0, "width": 3840, "height": 2160,
    "hardware": { "id": "DISPLAY\\ACR1234", "scaleFactor": 1.5 }
  },
  {
    "guid": "22222222-2222-4222-8222-222222222222",
    "deviceType": 1,
    "name": "板中板",
    "parentDeviceGuid": "11111111-1111-4111-8111-111111111111",
    "x": 120.0, "y": 80.0, "width": 1280.0, "height": 720.0,
    "zIndex": 10
  }
]
```

## 回退

| 讀取器缺少的能力 | 顯示方式 |
| --- | --- |
| 多 Device（完整級以下） | 只顯示第一個註冊 Device 的 Canvas，或由軟體讓使用者選擇 |
| Window 合成（完整級以下） | Window 上的 Canvas 當作獨立頁面顯示，不疊加到父 Device 上 |

## 相關

- [Header Extension 區塊](headerextension)
- [Canvas 區塊](canvas)
