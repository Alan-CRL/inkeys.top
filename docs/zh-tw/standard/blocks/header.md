---
title: Header 區塊
---

- Type ID：`0`
- 類型：Array

**Header 是檔案的第一個區塊**，記錄檔案身分、規範版本，以及最近一次完整儲存時的統計快照。讀取器靠它確認這是一個 UInk 檔案。

::: tip 等級
核心級。所有讀取器與寫入器都必須支援。
:::

## 結構

Header 是固定長度的陣列 `array(7)`：

| 索引 | 欄位 | 類型 | MessagePack 編碼 | 酬載長度 |
| --- | --- | --- | --- | --- |
| 0 | `type` | uint16 | uint16 | 2 位元組 |
| 1 | `version` | uint16 | uint16 | 2 位元組 |
| 2 | `guid` | string(36) | str8 | 36 位元組 |
| 3 | `deviceNum` | uint32 | uint32 | 4 位元組 |
| 4 | `workspaceNum` | uint32 | uint32 | 4 位元組 |
| 5 | `pageNum` | uint32 | uint32 | 4 位元組 |
| 6 | `time` | uint64 | uint64 | 8 位元組 |

<!-- visual: header-bytes — Header 的字节布局：数组头 0x97，随后 7 个字段按编码类型分格标注 -->
<UInkHeaderBytes />

## 欄位

| 欄位 | 說明 |
| --- | --- |
| `type` | 固定為 `0` |
| `version` | 規範版本號，1.1 為 `11`，見[版本與變更](../version) |
| `guid` | 檔案首次建立時產生的 UUID，格式為 `xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx` |
| `deviceNum` | 最近一次完整儲存時的 Device 數量；使用隱式單例時為 `1` |
| `workspaceNum` | 最近一次完整儲存時的 Workspace 數量；使用隱式單例時為 `1` |
| `pageNum` | 最近一次完整儲存時各 Workspace 的頁數總和；同一頁跨 Device、跨圖層只計一次，空白頁也計入 |
| `time` | 最近一次完整儲存完成時的 Unix UTC 時間戳記，單位為秒 |

## 規則

- **HDR-1** 寫入器必須嚴格按上表寫出 `array(7)`：欄位順序、數值位元寬度與 `guid` 的 str8 編碼都不得改變，不得用 MessagePack 的最小整數編碼取代固定寬度。
- **HDR-2** 讀取器必須驗證陣列長度、`type = 0`、`version` 範圍（VER-3）與 36 字元的 UUID 格式。數值欄位可以按 TYPE-5 接受能無損轉換的其他編碼。
- **HDR-3** `guid` 識別一個邏輯檔案。增量寫入、完整儲存、移動、重新命名都不得改變它；「另存新檔」為新的邏輯檔案時必須產生新的 UUID（VER-7）。
- **HDR-4** 統計欄位是快照。增量寫入不得修改 Header（SAVE-20）；完整儲存時重新計算全部統計欄位。
- **HDR-5** 讀取器以實際讀到的物件重新計算狀態，不得因快照與實際不符而拒絕檔案，也不得按快照中的數量預先配置記憶體。

## 範例

```json
[0, 11, "5fe30f46-be92-49b6-b921-a60706febf10", 2, 1, 12, 1700000000]
```

## 回退

Header 無效時（HDR-2 任一檢查失敗），讀取器必須拒絕按 UInk 解析該檔案，沒有回退方式。

## 相關

- [版本與變更](../version)
- [區塊類型與編碼](../type)
- [儲存、追加與復原](../incremental)
