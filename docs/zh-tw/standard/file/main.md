---
title: 墨跡主檔案
---

**主檔案 `filename.uink` 是一串連續的 MessagePack 物件**：開頭是 Header，然後是選用的 Header Extension，之後是一個個 Canvas，每個 Canvas 後面跟著它的內容區塊。讀取器從頭到尾讀一遍，就能還原出所有頁面。

::: tip 等級
- **核心級**：物件串流結構、頁面列舉、按頁追加的讀取規則、容錯。
- **標準級**：多個 Workspace（螢幕批註、白板、PPT 同在一個檔案）。
- **完整級**：多 Device、多圖層、巢狀 Workspace 的合成。
:::

## 檔案結構

<!-- visual: file-stream — 对象流：Header → Header Extension → Canvas → 内容块 → Canvas → 内容块 …… EOF；每个 Canvas 的作用域用括号标出 -->
<UInkFileStream />

```mermaid
flowchart TB
  H["Header · Type 0"] --> HE["Header Extension · Type 1<br/>選用，最多一個"]
  H -. "無擴充" .-> C1
  HE --> C1["Canvas · Type 2"]
  C1 --> B1["Ink / Media / Shape / Clear · Type 3 / 4 / 5 / 6"]
  B1 --> C2["Canvas · Type 2"]
  C2 --> B2["Ink / Media / Shape / Clear"]
  B2 --> EOF["檔案結尾"]
```

- **FILE-1** 第一個區塊必須是 Header。
- **FILE-2** Header Extension 為選用，最多一個；存在時必須緊跟 Header。
- **FILE-3** 內容區塊（Ink、Shape、Media、Clear）屬於它前面最近的 Canvas；一個 Canvas 的作用域到下一個 Canvas 或檔案結尾為止。
- **FILE-4** 第一個 Canvas 之前不得出現內容區塊。
- **FILE-5** Canvas 可以沒有內容，用來表示空白頁或空白圖層。
- **FILE-6** 檔案沒有包裹所有物件的外層 Array；物件一個接一個直接排列。

## 頁面從哪裡來

一個檔案可以同時裝下多個白板、螢幕批註和 PPT。它們由兩棵登錄樹描述，Canvas 再把兩者連起來：

- **Workspace 樹**（場景）：白板、PPT 等，各自維護一組頁面，可以父子巢狀。
- **Device 樹**（顯示區域）：顯示器（Display）與視窗（Window）。
- **Canvas**：某一頁在某個 Device 上的某個圖層，用 `workspaceGuid`、`deviceGuid`、`pageGuid`、`layerIndex` 定位。

登錄表缺失時，讀取器為它建立一個[隱式單例](../glossary#檔案與結構)；Canvas 可以省略對應的 GUID。最簡單的檔案只有 Header 和若干 Canvas。

<!-- visual: registry-trees — 左边 Workspace 树（PPT ← 演示内白板），右边 Device 树（显示器 ← 板中板窗口），中间一排 Canvas 用连线分别指向两棵树 -->
<UInkRegistryTrees />

- **FILE-7** 頁面由 Canvas 的 `pageGuid` 識別，在所屬 Workspace 內按 `pageIndex` 排序；Canvas 在物件串流中的位置不決定頁序。
- **FILE-8** 同一個 [Canvas 唯一鍵](../glossary#頁面與畫布)在檔案中出現多次時，後出現的 Canvas 連同它的全部內容區塊，整體取代先出現的那一個（[按頁追加](../incremental#按頁追加)）。被取代的 Canvas 與內容不再顯示，也不參與編號。
- **FILE-9** 核心級讀取器按以下方式列出頁面：按 Workspace 註冊順序，逐個 Workspace 按 `pageIndex` 列出頁面；每一頁取第一個註冊 Device 上的 Canvas（隱式單例時只有一個），該 Device 上沒有這一頁的 Canvas 時，按註冊順序取第一個有這一頁 Canvas 的 Device；同一頁的多個圖層按 `layerIndex` 從小到大疊加顯示。
- **FILE-10** 一頁在某個 Device 上的顯示檢視區始終鋪滿該 Device；`viewport` 決定檢視區對著 Canvas 的哪一塊區域（見 [Canvas 區塊](../blocks/canvas#viewport)）。

### 合成順序（完整級）

- **FILE-11** 同一頁、同一 Device 內，`layerIndex` 越大越靠前。
- **FILE-12** 子 Workspace 合成在父 Workspace 之上；同層級 Workspace 按註冊順序合成，後註冊的在上。
- **FILE-13** Window Device 按 `zIndex` 合成，越大越靠前；相同時後註冊的在上。

### 常見情境

| 情境 | 寫法 |
| --- | --- |
| 一塊白板，多頁 | 一個 `workspaceType = 1` 的 Workspace；每頁一個 Canvas |
| 一份 PPT 的批註 | 一個 `workspaceType = 2` 的 Workspace，`hostId` 識別簡報；每張投影片一個 Canvas，用 `slideId` 綁定 |
| 雙螢幕同步翻頁的白板 | 一個 Workspace；同一頁在兩個 Device 上各有一個 Canvas，共用 `pageGuid` 與 `pageIndex`，筆跡各自獨立 |
| 雙螢幕各自翻頁 | 每塊螢幕一個 Workspace |
| PPT 裡開啟的小白板 | 子 Workspace 用 `parentWorkspaceGuid` 指向 PPT Workspace，並參照一個 Window Device |
| 空白頁 | 只寫 Canvas，不跟內容區塊 |

## 內容順序

- **FILE-14** 同一個 Canvas 中，Ink、Shape、Media、Clear 按物件串流順序處理，讀取器不得按區塊類型重新排序。順序決定繪製的先後，也決定 Erase 與 Clear 作用於哪些內容。
- **FILE-15** `contentId` 在每個 Canvas 內從 `0` 開始按物件串流順序連續編號；`undoId` 從 `0` 開始只增不減。詳見 [Ink 區塊](../blocks/ink#編號與復原)。

## 資源包

Media 參照的圖片、PDF 等資源放在同名的 `filename.uink.extra` ZIP 中，見[資源包](extra)。資源包可以沒有；主檔案始終是內容的權威來源，資源缺失時筆跡與圖形照常顯示。

## 容錯

先確定能讀到哪裡：

- **FILE-16** 檔案結尾落在最後一個物件中間時，捨棄這個不完整的物件，保留之前所有完整的物件。
- **FILE-17** 非最後一個物件解碼失敗，或物件之間出現無法解碼的位元組時，保留失敗位置之前的完整物件，停止讀取其餘位元組；不得逐位元組搜尋下一個物件的開頭。
- **FILE-18** 不認識的 Type ID：略過這個完整物件，繼續讀取（TYPE-9）。
- **FILE-19** 能完整解碼但欄位無效的已知區塊：按該區塊頁面的規則略過或回退，繼續讀取。

再建立頁面模型：

- **FILE-20** 不認識的 `workspaceType`：按一般白板載入，不執行宿主綁定。
- **FILE-21** 不認識的 `deviceType`：當作本次載入暫時使用的根顯示區域。
- **FILE-22** Workspace 或 Device 的父參照形成循環：斷開造成循環的參照，把對應項當作暫時根項。
- **FILE-23** Canvas 參照的 GUID 不存在：建立暫時的 Workspace 或根 Device，並回報警告。
- **FILE-24** 以上暫時結果只用於本次顯示，不得自動寫回來源檔案。

## 範例

兩塊顯示器上的同一頁 PPT：

```jsonc
[0, 11, "5fe30f46-be92-49b6-b921-a60706febf10", 2, 1, 1, 1700000000]
{
  "type": 1,
  "devices": [
    { "guid": "11111111-1111-4111-8111-111111111111", "deviceType": 0,
      "x": 0, "y": 0, "width": 3840, "height": 2160 },
    { "guid": "22222222-2222-4222-8222-222222222222", "deviceType": 0,
      "x": 3840, "y": 0, "width": 1920, "height": 1080 }
  ],
  "workspaces": [
    { "guid": "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", "workspaceType": 2,
      "hostId": "INKEYS-PPT-7B58E2A1", "currentPageIndex": 0 }
  ]
}
{
  "type": 2,
  "workspaceGuid": "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
  "deviceGuid": "11111111-1111-4111-8111-111111111111",
  "pageGuid": "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
  "pageIndex": 0, "pageNumber": 1, "layerIndex": 0, "layerNumber": 0,
  "slideId": 256
}
// 第一塊螢幕上這一頁的 Ink / Shape / Media
{
  "type": 2,
  "workspaceGuid": "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
  "deviceGuid": "22222222-2222-4222-8222-222222222222",
  "pageGuid": "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
  "pageIndex": 0, "pageNumber": 1, "layerIndex": 0, "layerNumber": 0,
  "slideId": 256
}
// 第二塊螢幕上這一頁的內容，與第一塊螢幕互相獨立
```

## 相關

- [區塊類型與編碼](../type)
- [儲存、追加與復原](../incremental)
- [資源包](extra)
- [Header Extension 區塊](../blocks/headerextension)
- [Canvas 區塊](../blocks/canvas)
