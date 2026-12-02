---
title: UInk 規範
---

**UInk 是開放的墨跡檔案規範。** 一個 `.uink` 檔案可以裝下一整塊白板、一整份 PPT 的全部批註：多頁、多塊螢幕、筆跡、圖形、圖片與 PDF。不同的批註與白板軟體按同一套規則讀寫它，換一款軟體開啟，每一筆都在原處。

::: tip UInk 1.1
目前版本 `Header.version = 11`。1.0 → 1.1 的變化見[版本與變更](version)。
:::

## 兩個特點

### 通用

UInk 把功能分成五個等級。只實作最基礎的**核心級**——多頁、筆跡、基礎圖形——就能正確顯示任何 UInk 檔案的主要內容；更高的等級讓螢光筆、虛線、圖片、PPT 綁定等內容也原樣呈現。軟體遇到自己不支援的內容時，有明確的回退方式，不會因此打不開檔案。

→ [分級與認證](levels) · [相容與回退](compatibility)

### 集合

一個白板的所有頁面、一份 PPT 每張投影片上的批註，都在同一個 `.uink` 裡。檔案可以同時包含多個場景（螢幕批註、白板、PPT）、多塊螢幕和多個圖層；白板翻頁、PPT 換頁時，只需把變更的那一頁追加到檔案結尾。

→ [墨跡主檔案](file/main) · [儲存、追加與復原](incremental)

## 檔案

::: file-tree

- lesson.uink 主檔案：MessagePack 物件串流
- lesson.uink.extra 資源包：ZIP，選用
  - images
    - diagram.png
  - documents
    - handout.pdf

:::

- **主檔案** `filename.uink` 是一串連續的 [MessagePack](https://msgpack.org/) 物件，儲存全部頁面、筆跡、圖形與媒體參照。它始終是內容的權威來源。
- **資源包** `filename.uink.extra` 是 ZIP，儲存圖片、PDF、影音等資源，可以沒有。資源缺失時，筆跡與圖形照常顯示。

## 一眼看懂結構

<!-- visual: overview — 一个 .uink 拆开：Header → Header Extension（屏幕、场景）→ 一个个 Canvas（页面）→ 每页上的 Ink、Shape、Media、Clear -->
<UInkFileStream />

| 區塊 | 作用 |
| --- | --- |
| [Header](blocks/header) | 檔案開頭：身分與版本 |
| [Header Extension](blocks/headerextension) | 註冊螢幕（Device）與場景（Workspace），選用 |
| [Canvas](blocks/canvas) | 一頁（在某塊螢幕上的某個圖層），以及頁碼、背景、PPT 綁定、平移縮放 |
| [Ink](blocks/ink) | 一條筆跡：一般筆、螢光筆、橡皮擦 |
| [Shape](blocks/shape) | 一個圖形：直線、矩形、圓、多邊形；複雜圖形由多個部件組成 |
| [Media](blocks/media) | 一張圖片、一頁 PDF、一段音訊或影片 |
| [Clear](blocks/clear) | 一次可以復原的清除 |

## 設計取捨

- **保證內容與版面一致，不保證像素一致。** 筆跡的曲線內插、反鋸齒、箭頭外形可以因軟體而不同；點的位置、寬度、顏色與順序必須一致。
- **快速儲存，不怕當機。** 書寫時可以每抬一次筆就追加到檔案結尾；軟體當機時最多遺失最後一個沒寫完的物件。
- **不儲存取消復原。** 檔案儲存目前內容和復原分組，復原的粒度由軟體決定。
- **未知內容可以略過。** 新版本增加的區塊和欄位，舊軟體會略過，其餘內容照常顯示。

## 從哪裡開始

| 你想 | 閱讀 |
| --- | --- |
| 先寫一個能顯示 UInk 的最小讀取器 | [快速開始](quick-start) |
| 確定自己要實作到哪一級 | [分級與認證](levels) |
| 逐條核對規則 | 各區塊頁面中的編號規則，以及[實作一致性與範例](conformance) |
| 讓 AI 助理幫你實作 | [單檔案規範（簡體中文）](/dist-standard/uink-v11/spec.md)、[llms.txt](/standard/llms.txt) |
| 查一個詞的意思 | [術語表](glossary) |
