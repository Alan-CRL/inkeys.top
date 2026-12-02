## A. 含义错误

1. **INK-3 把撤销内容写成了恢复内容**。[docs/zh-tw/standard/blocks/ink.md:72](D:/Project/Inkeys/website/docs/zh-tw/standard/blocks/ink.md:72)  
   原文「一次撤回会把它们一起撤销。」  
   现译「一次復原會把它們一起復原。」  
   第二个「復原」描述的是操作对内容的结果，容易读成把同组内容一起恢复。建议改为「一次復原會將同組內容一併撤銷。」与[术语表第 47 行](D:/Project/Inkeys/website/docs/zh-tw/standard/glossary.md:47)一致。

2. **CLEAR-5 丢失了当前区间须撤销至空的条件**。[docs/zh-tw/standard/blocks/clear.md:39](D:/Project/Inkeys/website/docs/zh-tw/standard/blocks/clear.md:39)  
   原文「在当前区间已经撤空时」  
   现译「在目前區間已經全部復原時」  
   原文要求当前区间内的内容已全部撤销，才可把撤销 Clear 呈现为一次还原。现译没有明确区间已空。建议改为「在目前區間的內容已全數撤銷時」。

## B. 技术术语

1. **`viewport` 的「對應」没有明确表达坐标转换。** CANVAS-17 要求各内容区块使用同一个 `viewport` 做平移和缩放。四处建议如下。

   | 位置 | 原文 | 现译 | 建议替换 |
   | --- | --- | --- | --- |
   | [docs/zh-tw/standard/blocks/canvas.md:110](D:/Project/Inkeys/website/docs/zh-tw/standard/blocks/canvas.md:110) | 都按同一个 `viewport` 映射 | 都按同一個 `viewport` 對應 | 都依同一個 `viewport` 進行座標轉換 |
   | [docs/zh-tw/standard/blocks/media.md:88](D:/Project/Inkeys/website/docs/zh-tw/standard/blocks/media.md:88) | 并随页面 `viewport` 映射 | 並隨頁面 `viewport` 對應 | 並依頁面的 `viewport` 進行座標轉換 |
   | [docs/zh-tw/standard/levels.md:95](D:/Project/Inkeys/website/docs/zh-tw/standard/levels.md:95) | 笔迹、图形、Media 同样受 `viewport` 映射。 | 筆跡、圖形、Media 同樣受 `viewport` 對應。 | 筆跡、圖形、Media 都依同一個 `viewport` 進行座標轉換。 |
   | [docs/zh-tw/standard/conformance.md:76](D:/Project/Inkeys/website/docs/zh-tw/standard/conformance.md:76) | Media 受 `viewport` 映射 | Media 受 `viewport` 對應 | Media 依 `viewport` 進行座標轉換 |

2. [docs/zh-tw/standard/common/color.md:24](D:/Project/Inkeys/website/docs/zh-tw/standard/common/color.md:24)。原文「使用 sRGB 传递函数」，现译「使用 sRGB 轉換函數」。「轉換函數」也可指色彩空间转换，这里特指 sRGB 的传递函数。建议改为「使用 sRGB 傳遞函數」。

3. [docs/zh-tw/standard/blocks/device.md:18](D:/Project/Inkeys/website/docs/zh-tw/standard/blocks/device.md:18)。原文「笔迹相对屏幕的物理大小可能不同」，现译「筆跡相對螢幕的實際大小可能不同」。「實際大小」弱化了 DEV-2 对物理尺寸与像素尺寸的区分。建议改为「筆跡相對螢幕的實體尺寸可能不同」。

4. [docs/zh-tw/standard/levels.md:113](D:/Project/Inkeys/website/docs/zh-tw/standard/levels.md:113)、[docs/zh-tw/standard/conformance.md:80](D:/Project/Inkeys/website/docs/zh-tw/standard/conformance.md:80)。两处原文均为「注册预设的 `construction`」，现译均为「註冊預設的 `construction`」。「註冊預設」容易读成注册预设的动作。这里指图形预设登记表中已有的条目。两处均建议改为「登錄表所列預設的 `construction`」。

5. [docs/zh-tw/standard/blocks/ink.md:123](D:/Project/Inkeys/website/docs/zh-tw/standard/blocks/ink.md:123)。原文「以下均为 MessagePack Map 的可读伪 JSON。」，现译「以下均為 MessagePack Map 的可讀虛擬 JSON。」。「虛擬 JSON」没有说明示例借用的是 JSON 写法。建议改为「以下均以便於閱讀的類 JSON 格式呈現 MessagePack Map。」

6. [docs/zh-tw/standard/blocks/media.md:112](D:/Project/Inkeys/website/docs/zh-tw/standard/blocks/media.md:112)。原文「显示页码占位」，现译「顯示頁碼預留位置」。现译容易理解成给页码留位置，原文指资源缺失时显示带页码的占位内容。建议改为「顯示含頁碼的預留區塊」。

7. [docs/zh-tw/standard/conformance.md:13](D:/Project/Inkeys/website/docs/zh-tw/standard/conformance.md:13)。原文「静默丢失」，现译「無聲遺失」。「無聲」没有明确指出问题在于用户未获提示。建议改为「未提示就發生的內容遺失」。

## C. 图示字典

下表文件均位于 `docs/.vuepress/theme/components/UInk/diagrams/`。位置指向 `zh-TW`，原文列括注 `zh-CN` 行号。

| 位置 | 原文 | 现译 | 问题与替换建议 |
| --- | --- | --- | --- |
| [UInkPresetSolids.vue:68](D:/Project/Inkeys/website/docs/.vuepress/theme/components/UInk/diagrams/UInkPresetSolids.vue:68) | 「底面按斜二测投影画成平行四边形或椭圆」（51） | 「底面按斜投影畫成平行四邊形或橢圓」 | 泛化了投影方式。按 `appendix/shape-presets.md:111` 改为「底面按斜二測投影畫成平行四邊形或橢圓」。 |
| [UInkCapsJoins.vue:62](D:/Project/Inkeys/website/docs/.vuepress/theme/components/UInk/diagrams/UInkCapsJoins.vue:62) | 「Miter 的尖角超过描边宽度的 4 倍时退回斜切（SHAPE-10）。」（52） | 「Miter 的尖角超過描邊寬度的 4 倍時退回斜切（SHAPE-10）。」 | 两版图示均省略了 SHAPE-10 对限值 4 的建议性质。改为「Miter 轉角建議採用限值 4。採用此限值時，尖角長度超過描邊寬度的 4 倍就按 Bevel 繪製（SHAPE-10）。」 |
| [UInkFileStream.vue:61](D:/Project/Inkeys/website/docs/.vuepress/theme/components/UInk/diagrams/UInkFileStream.vue:61)、[同文件第 65 行](D:/Project/Inkeys/website/docs/.vuepress/theme/components/UInk/diagrams/UInkFileStream.vue:65) | 「到下一个 Canvas 为止」（49、53） | 「到下一個 Canvas 為止」 | 两版图示均漏写最后一个 Canvas 的作用域边界。按 FILE-3，两处均改为「到下一個 Canvas 或檔案結尾為止」。 |
| [UInkSaveModes.vue:94](D:/Project/Inkeys/website/docs/.vuepress/theme/components/UInk/diagrams/UInkSaveModes.vue:94) | 「每抬一次笔」（77） | 「每次提筆」 | 「提筆」也可指拿笔开始写，容易误解追加时机。改为「每次筆尖抬起時」。 |
| [UInkViewportMapping.vue:58](D:/Project/Inkeys/website/docs/.vuepress/theme/components/UInk/diagrams/UInkViewportMapping.vue:58) | 「viewport 映射」（44） | 「viewport 對應」 | 图示展示的是 Canvas 到 Device 的坐标转换。与正文统一，改为「viewport 的座標轉換」。 |
| [UInkCapsJoins.vue:66](D:/Project/Inkeys/website/docs/.vuepress/theme/components/UInk/diagrams/UInkCapsJoins.vue:66) | 「斜切角」（56） | 「斜切角」 | Bevel 标签与 `common/nib.md:62` 不一致。改为「斜角」。 |
| [UInkColorFallback.vue:63](D:/Project/Inkeys/website/docs/.vuepress/theme/components/UInk/diagrams/UInkColorFallback.vue:63)、[同文件第 68 行](D:/Project/Inkeys/website/docs/.vuepress/theme/components/UInk/diagrams/UInkColorFallback.vue:68) | 「HDR 高亮」（50）、「扩展颜色无效」（55） | 「HDR 高光」、「擴充色彩無效」 | 与 `common/color.md:25,35` 的用词不一致。分别改为「HDR 高亮」、「擴充顏色無效」。 |
| [UInkColorFallback.vue:58](D:/Project/Inkeys/website/docs/.vuepress/theme/components/UInk/diagrams/UInkColorFallback.vue:58)、[UInkLevelsStack.vue:46](D:/Project/Inkeys/website/docs/.vuepress/theme/components/UInk/diagrams/UInkLevelsStack.vue:46) | 「HDR 颜色」（分别为 45、32） | 「HDR 色彩」 | 与 `common/color.md:5`、`levels.md:111` 的同一功能名称不一致。均改为「HDR 顏色」。 |
| [UInkFileStream.vue:62](D:/Project/Inkeys/website/docs/.vuepress/theme/components/UInk/diagrams/UInkFileStream.vue:62) | 「身份与版本」（50） | 「識別與版本」 | 图示说的是 Header 记录的档案身份。按 `intro.md:48` 改为「身分與版本」。 |
| [UInkShapeStroke.vue:84](D:/Project/Inkeys/website/docs/.vuepress/theme/components/UInk/diagrams/UInkShapeStroke.vue:84) | 「图案朝起点方向移动」（70） | 「圖案朝起點方向移動」 | 此处是 `dashOffset` 移动的虚线图样。按 `blocks/shape.md:127,159` 改为「圖樣朝起點方向移動」。 |
| [UInkMediaFit.vue:95](D:/Project/Inkeys/website/docs/.vuepress/theme/components/UInk/diagrams/UInkMediaFit.vue:95) | 「、先裁剪」（71） | 「、先裁切」 | 同一 `crop` 操作在 `blocks/media.md:60–63` 用「裁剪」。改为「、先裁剪」。 |
| [UInkExtraCommit.vue:113](D:/Project/Inkeys/website/docs/.vuepress/theme/components/UInk/diagrams/UInkExtraCommit.vue:113) 及第 117、118、122、125 行 | 「它引用的资源」「旧主文件引用 A、B；这次保存后改为引用 B、C。」「新旧两版引用的并集」「不再被引用的 A」「引用」（95、99、100、104、107） | 「它引用的資源」「舊主檔案引用 A、B；這次儲存後改為引用 B、C。」「新舊兩版引用的聯集」「不再被引用的 A」「引用」 | `file/extra.md:54–58` 对同一资源关系使用「參照」。上述各处的「引用」均改为「參照」。 |

## D. 流畅度

| 位置 | 原文 | 现译 | 问题与替换建议 |
| --- | --- | --- | --- |
| [docs/zh-tw/standard/compatibility.md:32](D:/Project/Inkeys/website/docs/zh-tw/standard/compatibility.md:32)、[docs/zh-tw/standard/blocks/media.md:185](D:/Project/Inkeys/website/docs/zh-tw/standard/blocks/media.md:185) | 「保留布局占位，提示不支持」 | 「保留版面預留位置，提示不支援」 | 「保留」与「預留」重复。两处均改为「在版面上保留該媒體的位置，並提示不支援」。 |
| [docs/zh-tw/standard/incremental.md:30](D:/Project/Inkeys/website/docs/zh-tw/standard/incremental.md:30) | 「会切断已有笔迹的普通板擦不行（INK-16）：它要么整页重新追加，要么完整保存。」 | 「會切斷已有筆跡的一般板擦不行（INK-16）：它要麼整頁重新追加，要麼完整儲存。」 | 「它」读起来指板擦，后面却是写入器的动作。改为「會切斷既有筆跡的一般板擦不能這樣追加（INK-16），只能重新追加整頁或進行完整儲存。」 |
| [docs/zh-tw/standard/incremental.md:89](D:/Project/Inkeys/website/docs/zh-tw/standard/incremental.md:89) | 「关闭文件、显式保存」 | 「關閉檔案、明確儲存」 | 「明確儲存」没有自然表达主动触发储存。改为「關閉檔案、手動儲存」。 |
| [docs/zh-tw/standard/blocks/ink.md:20](D:/Project/Inkeys/website/docs/zh-tw/standard/blocks/ink.md:20) | 「Inkeys 附加级的橡皮擦过的轨迹（Erase Ink）。」 | 「Inkeys 附加級的橡皮擦擦過的軌跡（Erase Ink）。」 | 两个「擦」相连，阅读容易顿挫。改为「Inkeys 附加級中使用橡皮擦時的移動軌跡（Erase Ink）。」 |
| [docs/zh-tw/standard/blocks/canvas.md:73](D:/Project/Inkeys/website/docs/zh-tw/standard/blocks/canvas.md:73) | 「PPT 放映结束后的黑屏页，可以没有 `slideId`」 | 「PPT 放映結束後的黑畫面頁，可以沒有 `slideId`」 | 「黑畫面頁」生硬。改为「PPT 放映結束後顯示黑色畫面的頁面，可以沒有 `slideId`」。 |
| [docs/zh-tw/standard/levels.md:5](D:/Project/Inkeys/website/docs/zh-tw/standard/levels.md:5) | “要对接什么” | 「要對接什麼」 | 这里说的是各等级要实现的能力，「對接」容易让人联想到系统串接。改为「需要實作哪些功能」。 |
| [docs/zh-tw/standard/conformance.md:67](D:/Project/Inkeys/website/docs/zh-tw/standard/conformance.md:67) | 「并请反馈。」 | 「並請回饋。」 | 此处请求读者报告规范与範例的差异。改为「並請回報這項差異。」 |

**总体评估**　已只读核对 23 对正文和 28 个图示字典。正文整体保留了原文的规则强度、数值和等级，优先修正 INK-3 与 CLEAR-5 的复原语义。图示中优先补回斜二测投影、Canvas 作用域边界及 Miter 限值的适用条件。

**计数**　A 2 项，B 7 项，C 12 项，D 7 项。同一问题涉及多个位置时合计为一项。