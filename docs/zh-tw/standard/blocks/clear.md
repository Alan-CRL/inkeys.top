---
title: Clear 區塊
---

- Type ID：`6`
- 類型：Map

**Clear 表示一次可以復原的「清空畫布」**。它讓同一個 Canvas 在它之前畫出的內容全部消失，之後的內容從空白開始畫；但之前的內容仍保留在檔案裡，復原 Clear 時可以還原。

::: tip 等級
Inkeys 附加級。未實作該級的讀取器按 [CLEAR-7](#回退) 處理；寫入器匯出給其他軟體時，刪除 Clear 及其之前的內容（見[相容匯出](../compatibility#相容匯出)）。
:::

## 欄位

| 欄位 | 類型 | 要求 | 說明 |
| --- | --- | --- | --- |
| `type` | uint16 | Required | 固定為 `6` |
| `contentId` | uint32 | Required | 與 Ink、Shape、Media 共用的內容序號（INK-2） |
| `undoId` | uint32 | Required | 復原組編號，Clear 獨占一組 |
| `extra` | Map | Optional | 軟體私有欄位 |

Clear 沒有範圍、幾何或類型篩選：它總是清空整個 Canvas 的全部可見內容。

## 規則

### 顯示

<!-- visual: clear-intervals（交互）— 内容流 A、Clear1、B、Clear2、C 排成一行；逐步撤回时显示画面依次变为 C → 空 → B → 空 → A -->
<UInkClearIntervals />

- **CLEAR-1** 讀取器按物件串流順序合成 Canvas：遇到 Clear 時，把此前形成的全部可見結果重設為透明；Clear 之後的內容從透明開始繼續合成。
- **CLEAR-2** Clear 只作用於它所在的 Canvas，不影響同一頁的其他 Device、其他圖層、其他頁面或其他 Workspace，也不改變 Canvas 的頁面身分、`viewport` 與圖層順序。
- **CLEAR-3** Clear 清掉此前的全部可見內容，包括 Media。它不修改也不刪除之前的區塊。

### 復原

- **CLEAR-4** Clear 必須獨占一個復原組：它的 `undoId` 必須大於前一個內容區塊；Clear 是 Canvas 的第一個內容時 `undoId = 0`；Clear 之後的第一個內容區塊的 `undoId` 必須大於 Clear。
- **CLEAR-5** 對於內容串流 `A, Clear1, B, Clear2, C`，目前顯示 C。從尾端逐組復原：復原 C 後畫布為空；復原 Clear2 後顯示 B；繼續復原 B、Clear1 後依次為空、顯示 A。軟體可以在目前區間的內容已全數撤銷時，把「復原 Clear」呈現為一次還原，但檔案中的順序不變。
- **CLEAR-6** 完整儲存時，可以移除已經復原的尾端內容與 Clear；仍可透過復原還原的舊區間必須保留。軟體明確放棄 Clear 歷史時，可以刪除最後一個有效 Clear 及其之前的全部內容，使目前區間成為 Canvas 的開頭。

### 回退

- **CLEAR-7** 未實作 Inkeys 附加級的讀取器遇到 Clear 時，應只顯示該 Canvas 最後一個 Clear 之後的內容（這只需在繪製前找到最後一個 Clear）。做不到時，必須提示使用者「此頁的顯示可能包含已被清空的內容」。

### 寫入

- **CLEAR-8** 寫入器不得用新 Canvas、新圖層、全螢幕 Erase Ink 或私有欄位模擬 Clear。
- **CLEAR-9** 規範不限制一個 Canvas 中 Clear 的數量。Inkeys 每頁最多保留一個 Clear，只支援復原到上一個區間，更早的內容在儲存時捨棄。
- **CLEAR-10** 完整的 Clear 可以追加到最後一個 Canvas（SAVE-8）；復原或取消復原 Clear、修改舊區間、壓縮 Clear 歷史時，整頁追加新版本或完整儲存。
- **CLEAR-11** 寫入器應避免連續寫出不產生效果的 Clear（空 Canvas 上的 Clear、緊接在另一個 Clear 之後的 Clear）；讀取器遇到時照常處理，畫面為空。

### 容錯

- **CLEAR-12** 缺少 `type`、`contentId` 或 `undoId`，欄位類型錯誤，或與相鄰內容共用 `undoId` 的 Clear 無效，回報警告。
- **CLEAR-13** 忽略無效 Clear 會改變畫面，因此含有無效 Clear 的檔案不得直接覆寫儲存，預設只做唯讀復原或另存新檔。

## 範例

```jsonc
{ "type": 6, "contentId": 2, "undoId": 2 }
```

這個 Clear 清空 `contentId` 為 `0`、`1` 的內容形成的畫面；自 `contentId = 3` 起從空白畫布開始。

## 回退

| 讀取器 | 顯示方式 |
| --- | --- |
| 實作 Inkeys 附加級 | 按 CLEAR-1 至 CLEAR-5 顯示與復原 |
| 未實作 Inkeys 附加級 | 只顯示最後一個 Clear 之後的內容；做不到時提示使用者（CLEAR-7） |

匯出給其他軟體時刪除 Clear 及其之前的內容，見[相容匯出](../compatibility#相容匯出)。

## 相關

- [Ink 區塊](ink)
- [Canvas 區塊](canvas)
- [儲存、追加與復原](../incremental)
