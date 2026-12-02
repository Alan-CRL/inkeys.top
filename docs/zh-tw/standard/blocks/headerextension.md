---
title: Header Extension 區塊
---

- Type ID：`1`
- 類型：Map
- 選用

**Header Extension 是檔案的「目錄」**：註冊檔案裡有哪些顯示區域（Device）和哪些使用場景（Workspace），Canvas 透過 GUID 參照它們。只有一塊螢幕、一個場景的簡單檔案可以不寫它。

::: tip 等級
- **核心級**：讀取登錄表；登錄表缺失時建立隱式單例；按註冊順序列出 Workspace。
- **標準級**：識別 `workspaceType`（螢幕批註、白板、PPT）、`hostId`、`currentPageIndex`。
- **完整級**：多 Device、巢狀 Workspace 的合成。
:::

## 欄位

| 欄位 | 類型 | 要求 | 等級 | 說明 |
| --- | --- | --- | --- | --- |
| `type` | uint16 | Required | 核心 | 固定為 `1` |
| `name` | string | Optional | — | 檔案顯示名稱 |
| `explanation` | string | Optional | — | 檔案說明 |
| `devices` | `Array<Map>` | Optional | 核心 | Device 登錄表，見 [Device](device) |
| `workspaces` | `Array<Map>` | Optional | 核心 | Workspace 登錄表，見下文 |
| `extra` | Map | Optional | — | 軟體私有欄位 |

## Workspace 註冊項

| 欄位 | 類型 | 要求 | 等級 | 說明 |
| --- | --- | --- | --- | --- |
| `guid` | string(36) | Required | 核心 | Workspace 的永久 UUID |
| `workspaceType` | int32 | Required | 標準 | 場景類型，見下表 |
| `name` | string | Optional | — | 顯示名稱 |
| `parentWorkspaceGuid` | string(36) | Optional | 完整 | 父 Workspace 的 UUID |
| `hostId` | string | Optional | 標準 | 宿主（例如一份簡報）的穩定識別碼 |
| `currentPageIndex` | uint32 | Optional | 標準 | 儲存時正在顯示的頁，預設為 `0` |
| `extra` | Map | Optional | — | 軟體私有欄位 |

| `workspaceType` | 場景 | 說明 |
| --- | --- | --- |
| `0` | Screen Annotation | 螢幕批註 |
| `1` | Whiteboard | 白板 |
| `2` | Presentation | PPT / 簡報 |
| `3`–`127` | 保留 | 留給後續版本 |
| `128`+ | 私有 | 軟體自訂 |

## 規則

### 位置

- **HEXT-1** Header Extension 最多一個；存在時必須緊接在 Header 之後，後面只能是第一個 Canvas 或檔案結尾。

### 登錄表與隱式單例

- **HEXT-2** `devices` 與 `workspaces` 中的 `guid` 在各自登錄表內不得重複。
- **HEXT-3** Header Extension 缺失、或某個登錄表缺失或為空時，讀取器為它建立一個隱式單例：隱式 Device 是目前渲染目標的整個顯示區域；隱式 Workspace 是 `workspaceType = 0` 的螢幕批註。
- **HEXT-4** 隱式單例沒有 GUID，Canvas 省略對應的 `deviceGuid` 或 `workspaceGuid`。讀取器不得為它產生 UUID 並寫回檔案。
- **HEXT-5** 一個登錄表寫了顯式項目，Canvas 就必須寫對應的 GUID，並且能在登錄表中找到。同一個登錄表內不得混用顯式項目與隱式單例；兩個登錄表一個顯式、一個隱式是允許的。
- **HEXT-6** 使用隱式單例時，Header 中對應的 `deviceNum` 或 `workspaceNum` 寫 `1`。

### 場景識別

- **HEXT-7** 白板只用 `workspaceType = 1` 表示，PPT 只用 `workspaceType = 2` 表示，不需要額外的私有標記。PPT 按頁碼綁定時仍使用 `workspaceType = 2`，綁定方式寫在 Canvas 的 `binding` 中。
- **HEXT-8** PPT Workspace 建議把一個穩定識別碼寫入簡報（例如 `Presentation.Tags`），並在 `hostId` 中儲存同一個值，用來確認開啟的是同一份簡報。
- **HEXT-9** 每個顯式 Workspace 至少應有一個 Canvas；沒有內容的 Canvas 表示已建立的空白首頁。
- **HEXT-10** `currentPageIndex` 按讀取器排好的頁序解讀（含按頁追加後的重新編號，SAVE-14）。它位於檔案開頭，只在完整儲存時更新，按頁追加期間可能落後於實際。缺失或指向不存在的頁時，讀取器顯示第 0 頁並回報警告。

### 巢狀（完整級）

- **HEXT-11** 子 Workspace 跟隨父 Workspace 的顯示與生命週期，合成在父 Workspace 之上。
- **HEXT-12** 父子 Workspace 不要求參照相同或有父子關係的 Device。

### 容錯

- **HEXT-13** 登錄表出現重複 UUID、損壞項目或父參照循環時，讀取器回報警告，只在本次載入中修復（FILE-22），不得寫回來源檔案。
- **HEXT-14** 讀取器遇到不認識的 `workspaceType` 時，按一般白板載入，保留 Canvas 與內容，不執行宿主綁定（FILE-20）。

## 範例

```jsonc
{
  "type": 1,
  "name": "物理課",
  "devices": [
    { "guid": "11111111-1111-4111-8111-111111111111", "deviceType": 0,
      "x": 0, "y": 0, "width": 3840, "height": 2160 }
  ],
  "workspaces": [
    { "guid": "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", "workspaceType": 2,
      "name": "第三章 力", "hostId": "INKEYS-PPT-7B58E2A1", "currentPageIndex": 3 },
    { "guid": "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb", "workspaceType": 1,
      "name": "簡報中開啟的白板",
      "parentWorkspaceGuid": "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa" }
  ]
}
```

## 回退

| 讀取器缺少的能力 | 顯示方式 |
| --- | --- |
| `workspaceType`、`hostId`（核心級、基礎級） | 所有 Workspace 都當作一般頁面序列顯示 |
| 巢狀 Workspace（完整級以下） | 子 Workspace 當作獨立的頁面序列，按註冊順序列出 |

## 相關

- [Device 結構](device)
- [Canvas 區塊](canvas)
- [墨跡主檔案](../file/main)
