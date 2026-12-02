---
title: 快速開始
---

本頁帶你寫一個**核心級讀取器**：讀出所有頁面，畫出筆跡與基礎圖形。程式碼是接近 TypeScript 的虛擬碼，換成任何語言都一樣。完整規則見各區塊頁面；括號裡的編號是對應的規則。

## 準備

需要一個能**逐個解碼**連續 MessagePack 物件的函式庫，例如 JavaScript 的 `@msgpack/msgpack`（`decodeMulti`）、C# 的 `MessagePack-CSharp`、C++ 的 `msgpack-c`（`unpacker`）、Python 的 `msgpack`（`Unpacker`）。

主檔案裡沒有外層陣列：物件一個接一個排列（FILE-6）。

## 1. 讀出全部物件

```ts
const objects = []
try {
  for (const obj of decodeMulti(bytes)) objects.push(obj)
} catch {
  // 結尾的物件不完整或中間損毀：保留已經讀到的物件（FILE-16、FILE-17）
}
```

## 2. 檢查 Header

```ts
const header = objects[0]
if (!Array.isArray(header) || header.length !== 7 || header[0] !== 0
    || header[1] < 10 || header[1] > 19) {
  throw new Error('不是 UInk 1.x 檔案')                    // VER-3、HDR-2
}
```

`version` 大於 `11` 時照常讀取，必要時提示使用者「檔案來自較新的版本」（VER-4）。

## 3. 建立頁面

```ts
let i = 1
const ext = objects[i]?.type === 1 ? objects[i++] : null   // Header Extension，選用
const firstDevice = ext?.devices?.[0]?.guid ?? null         // 核心級只顯示第一個 Device（FILE-9）

const canvases = new Map()                                  // 唯一鍵 → { canvas, blocks }
let current = null
for (; i < objects.length; i++) {
  const o = objects[i]
  if (o?.type === 2) {
    const key = [o.workspaceGuid ?? '', o.deviceGuid ?? '', o.pageGuid, o.layerIndex].join('|')
    current = { canvas: o, blocks: [] }
    canvases.set(key, current)                              // 同一個鍵再次出現：後者取代前者（FILE-8）
  } else if (current && [3, 4, 5, 6].includes(o?.type)) {
    current.blocks.push(o)                                  // 內容區塊屬於前一個 Canvas（FILE-3）
  }                                                         // 其他 Type ID：略過（TYPE-9）
}
```

然後按 Workspace 註冊順序、`pageIndex` 排序列出頁面；只取 `deviceGuid` 等於 `firstDevice`（或省略）的 Canvas；同一頁的多個圖層按 `layerIndex` 從小到大疊加（FILE-9）。

## 4. 畫一頁

```ts
function drawCanvas(blocks) {
  // Clear（Inkeys 附加級）的建議回退：只畫最後一個 Clear 之後的內容（CLEAR-7）
  const lastClear = blocks.findLastIndex(b => b.type === 6)
  for (const b of blocks.slice(lastClear + 1)) {
    if (b.type === 3) drawInk(b)
    else if (b.type === 5) drawShape(b)
    // Media（type 4）屬於標準級，核心級可以略過
  }
}
```

### 筆跡

```ts
function drawInk(ink) {
  if (ink.inkType === 0) return                 // Erase 屬於 Inkeys 附加級：必須略過（INK-11）
  const color = rgb(ink.color.fallback)         // 核心級只用 fallback（COLOR-2）
  let x = 0, y = 0
  const pts = ink.points.map((p, k) => {
    x = k === 0 ? p.x : x + p.x                 // 首點為絕對座標，其餘為位移；用 float64 累加（INK-4）
    y = k === 0 ? p.y : y + p.y
    return { x, y, w: p.width }
  })
  // 最簡單的畫法：每個點畫一個直徑為 w 的圓，相鄰兩點之間畫一個梯形把圓連起來。
  // 這就是「圓形筆尖 + 圓頭」（NIB-1）。其他 inkType 一律按一般筆畫（INK-13）。
  strokeVariableWidth(pts, color)
}
```

### 圖形

```ts
function drawShape(s) {
  const g = s.geometry
  switch (s.shapeType) {
    case 0: case 1: polyline(g.points); break                       // Line、Polyline
    case 6: polygon(g.points); break                                // Polygon，自動封閉
    case 2: rect(g.centerX, g.centerY, g.width, g.height, g.rotation ?? 0); break
    case 3: rect(g.centerX, g.centerY, g.size, g.size, g.rotation ?? 0); break
    case 4: ellipse(g.centerX, g.centerY, g.width / 2, g.height / 2, g.rotation ?? 0); break
    case 5: ellipse(g.centerX, g.centerY, g.radius, g.radius, 0); break
    default: return                                                 // 不認識的幾何：略過（SHAPE-20）
  }
  if (s.fill) fillWith(rgb(s.fill.color.fallback))
  if (s.stroke) strokeWith(rgb(s.stroke.color.fallback), s.stroke.width)   // 圓頭、圓角（NIB-4）
}
```

到這裡，你的讀取器已經滿足核心級讀取的主要要求。對照[核心級檢查清單](levels#核心級)補齊剩下的幾項，再用[公開範例](conformance#公開範例)驗證。

## 5. 寫一個最小檔案

寫入時必須使用規定的**精確型別與位元寬度**（TYPE-1）。很多 MessagePack 函式庫會自動選擇最短的整數編碼，這時需要手動指定型別。

```ts
const header = [
  u16(0), u16(11), str8(uuid()),       // type、version、guid
  u32(1), u32(1), u32(1),              // deviceNum、workspaceNum、pageNum
  u64(Math.floor(Date.now() / 1000)),  // time
]
const canvas = {
  type: u16(2), pageGuid: uuid(), pageIndex: u32(0), pageNumber: u32(1),
  layerIndex: u32(0), layerNumber: u32(0),
}
const ink = {
  type: u16(3), contentId: u32(0), undoId: u32(0), inkType: i32(1),
  color: { fallback: u32(0x000000) }, opacity: f32(1), texture: i32(0),
  points: [
    { x: f32(100), y: f32(100), width: f32(4) },
    { x: f32(50), y: f32(20), width: f32(4) },   // 相對前一點的位移
  ],
}
write(encode(header), encode(canvas), encode(ink))  // 三個物件直接首尾相接
```

這個檔案沒有 Header Extension，使用隱式的 Device 與 Workspace（HEXT-3），所以 Canvas 不寫 `workspaceGuid` 與 `deviceGuid`。

## 下一步

- 想正確顯示螢光筆、虛線和箭頭：[基礎級](levels#基礎級)。
- 想支援圖片、PPT 與復原：[標準級](levels#標準級)。
- 想在書寫過程中即時儲存：[儲存、追加與復原](incremental)。
