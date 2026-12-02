---
title: 區塊類型與編碼
---

主檔案由一個接一個的 MessagePack 物件組成，每個頂層物件叫一個**區塊**。區塊的第一個欄位 `type`（Header 中是陣列第 0 項）就是 Type ID，讀取器靠它判斷區塊的種類。

## Type ID

| Type ID（uint16） | 區塊 | MessagePack 型別 | 讀取器從哪一級開始需要支援 |
| --- | --- | --- | --- |
| `0` | [Header](blocks/header) | Array | 核心級 |
| `1` | [Header Extension](blocks/headerextension) | Map | 核心級 |
| `2` | [Canvas](blocks/canvas) | Map | 核心級 |
| `3` | [Ink](blocks/ink) | Map | 核心級 |
| `4` | [Media](blocks/media) | Map | 標準級 |
| `5` | [Shape](blocks/shape) | Map | 核心級 |
| `6` | [Clear](blocks/clear) | Map | Inkeys 附加級 |

[Device](blocks/device) 是 Header Extension 登錄表裡的巢狀 Map，沒有 Type ID，也不會作為頂層區塊出現。

`7` 及以上的 Type ID 保留給後續版本，UInk 不定義私有 Type ID：軟體私有資料寫在各區塊的 `extra` 中（TYPE-4）。寫入器不得寫出未註冊的 Type ID；讀取器遇到時按 TYPE-9 略過。

::: warning `type` 與 `inkType`
Ink 區塊的 `type` 固定為 `3`；筆的種類（擦除、一般筆、螢光筆……）由區塊內的 `inkType` 區分。不存在獨立的 Eraser 區塊，也沒有 `penType` 欄位。
:::

## 寫入規則

- **TYPE-1** 寫入器必須使用欄位表宣告的精確 MessagePack 型別與位元寬度。例如 `uint16` 不得寫成正整數 fixint，`float32` 不得寫成 float64。
- **TYPE-2** Header 還要遵守固定陣列配置，見 [Header 區塊](blocks/header)。
- **TYPE-3** 重新儲存時，讀取階段容錯接受的數值必須正規化為欄位表宣告的型別。
- **TYPE-4** 軟體私有欄位必須放進所在 Map 的 `extra`，不得作為未註冊的頂層鍵寫入。

## 讀取規則

- **TYPE-5** 數值欄位可以容錯接受其他 MessagePack 數值編碼，但必須同時滿足：來源值與目標都是數值（`bool` 不算數值）；轉換不改變數值（整數目標要求來源值是整數，浮點目標要求能被精確表示）；轉換後的值通過欄位自身的範圍檢查。
- **TYPE-6** `bool`、`string`、Array、Map 不允許用其他型別代替。
- **TYPE-7** 同一個 Map 中重複出現任一已知鍵時，包含該 Map 的整個區塊無效。
- **TYPE-8** 讀取器必須忽略不認識的鍵，且不認識的鍵不得改變已知欄位的含義。
- **TYPE-9** 遇到不認識的 Type ID 時，如果該物件能完整解碼，讀取器必須略過它並繼續讀取下一個區塊，不得因此拒絕整個檔案。無法確定物件結束位置時，按[當機復原規則](incremental#當機復原)停止讀取。後續版本的內容區塊可能佔用 `contentId` 編號，因此讀取器不得因為 `contentId` 不連續而拒絕檔案，繪製順序仍以物件串流順序為準。
- **TYPE-10** 遇到自己等級之外但已註冊的區塊（例如標準級以下的讀取器遇到 Media），讀取器按該區塊頁面的「回退」一節處理。

## 私有編號

各列舉欄位的 `128` 及以上為私有編號，由軟體自行定義。UInk 不提供全域廠商命名空間，也沒有 `vendorId`；只有事先約定了相同含義的軟體之間才能互通。讀取器遇到不認識的私有編號時，按對應欄位的回退規則處理。

## 儲存含未知內容的檔案

- **TYPE-11** UInk 不要求寫入器原樣保留不認識的區塊或鍵。
- **TYPE-12** 軟體自己建立、且確認所有內容都能理解的檔案，可以直接覆寫儲存。外部匯入、或含有讀取器不認識或不支援內容的檔案，預設應另存為新檔案；只有使用者明確確認可能遺失內容後，才可以覆寫原檔案。
