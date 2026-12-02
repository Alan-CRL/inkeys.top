已只读核查 23 对规范页面和 28 个图示的双语字典。优先修正会影响实现的几处译文，包括 Core 的圆头要求、分页排序的次序、图形回退条件和资源包提交顺序。

下文 Markdown 链接指向英文文件，简体原文位于 `docs/standard/` 下的同名路径，行号相同。图示的行号按简体、英文顺序列出。

## A. 含义错误

1. **Core 的圆头要求被写成可选。** 原文「可以忽略透明度，端头一律画成圆头。」现译 `may ignore opacity and draw all ends as round caps.` `may` 同时支配两个动作。建议 `A Core reader may ignore opacity. It must use round caps at all stroke ends.` [blocks/ink.md:11](D:/Project/Inkeys/website/docs/en-us/standard/blocks/ink.md:11)

2. **TYPE-3 漏掉了数值限定。** 原文「重新保存时，读取阶段容错接受的数值必须规范化为字段表声明的类型。」现译 `When saving again, values accepted tolerantly during reading must be normalized to the type declared in the field table.` `values` 扩大了规范化义务的范围。建议 `When saving again, numeric values accepted through the reader's error-tolerance rules must be normalized to the type declared in the field table.` [type.md:31](D:/Project/Inkeys/website/docs/en-us/standard/type.md:31)

3. **SAVE-9 把板擦说成了被追加的对象。** 原文「会切断已有笔迹的普通板擦不行（INK-16）：它要么整页重新追加，要么完整保存。」现译 `A normal block eraser that cuts existing strokes cannot (INK-16): it is either appended as a whole new page version or saved with a full save.` `it` 回指板擦。建议 `An ordinary eraser that cuts existing strokes cannot be saved this way (INK-16). To save the result, append a new version of the entire page or perform a full save.` [incremental.md:30](D:/Project/Inkeys/website/docs/en-us/standard/incremental.md:30)

4. **SAVE-14 的同值排序依据指错了对象。** 原文「读取器按 `pageIndex` 排序，相同值按最后出现的位置排序，再为本次显示重新编号。」现译 `a reader sorts by` `pageIndex` `, sorts equal values by the position where they last appear, and then renumbers for the current display.` `they` 回指 `equal values`，同一个值的末次位置无法区分并列页面。建议 ``a reader sorts pages by `pageIndex`, breaks ties by the position of each page's last occurrence in the object stream, and then renumbers the pages for the current display.`` [incremental.md:43](D:/Project/Inkeys/website/docs/en-us/standard/incremental.md:43)

5. **EXTRA-14 指错了暂缓替换的文件。** 原文「生成并校验临时主文件，但先不替换。」现译 `Generate and verify the temporary main file, but do not replace it yet.` `it` 回指临时文件。要暂缓替换的是现有主文件。建议 `Generate and verify the temporary main file. Leave the existing main file in place for now.` [file/extra.md:56](D:/Project/Inkeys/website/docs/en-us/standard/file/extra.md:56)

6. **HEXT-3 没说清整个 Header Extension 缺失时要建立几个单例。** 原文「Header Extension 缺失、或某个注册表缺失或为空时，读取器为它建立一个隐式单例」。现译 `When the Header Extension is missing, or a registry is missing or empty, readers create an implicit singleton for it`。`for it` 可以回指整个 Header Extension，使读者以为只建立一个单例。建议 `Readers create an implicit singleton for each missing or empty registry. When the Header Extension is absent, they create one for each of the two registries.` 随后接现有的 Device 和 Workspace 定义。 [blocks/headerextension.md:57](D:/Project/Inkeys/website/docs/en-us/standard/blocks/headerextension.md:57)

7. **SHAPE-8 把禁止逐段编码写成了禁止切分单个虚线段。** 原文「不得把一条虚线的每一小段拆成单独的 Shape。」现译 `each dash of a dashed line must not be split into a separate Shape.` 建议 `Writers must not encode a dashed line as a separate Shape for each dash.` 随后接原有的闭合描边例外。 [blocks/shape.md:160](D:/Project/Inkeys/website/docs/en-us/standard/blocks/shape.md:160)

8. **SHAPE-13 的回退条件可能被读成两个字段均缺失。** 原文「没有 `preset` 或 `construction` 的对象，以部件本身为准。」现译 ``For objects without `preset` or `construction`, the parts themselves are authoritative.`` 建议明确缺任一字段即可触发该条件。``If either `preset` or `construction` is missing, the parts themselves are authoritative.`` [blocks/shape.md:195](D:/Project/Inkeys/website/docs/en-us/standard/blocks/shape.md:195)

9. **CLEAR-11 的建议范围被缩窄。** 原文「写入器应避免连续写出不产生效果的 Clear（空 Canvas 上的 Clear、紧跟另一个 Clear 的 Clear）」。现译 `Writers should avoid writing consecutive Clears that have no effect (a Clear on an empty Canvas, a Clear immediately following another Clear)`。主句容易被读成只有连续多个 Clear 都无效果时才应避免，括号还明确列出了空 Canvas 上单独的 Clear。建议 `Writers should avoid redundant Clears, such as a Clear on an empty Canvas or one immediately following another Clear.` [blocks/clear.md:51](D:/Project/Inkeys/website/docs/en-us/standard/blocks/clear.md:51)

10. **两处闭区间的端点在英文中不明确。** 同页的版本对照表和 COLOR-2 分别证实这些端点有效。
    - 原文「`version` 在 `10`–`19` 之间」，现译 `` `version` between `10` and `19` ``。建议 ``a `version` from `10` through `19` inclusive``。 [version.md:22](D:/Project/Inkeys/website/docs/en-us/standard/version.md:22)
    - 原文「三个分量都在 `0`–`1` 之间」，现译 ``all three components are between `0` and `1` ``。建议 ``all three components are in the inclusive range from `0` to `1` ``。 [common/color.md:24](D:/Project/Inkeys/website/docs/en-us/standard/common/color.md:24)

11. **Canvas 示例把背景色说成了点的颜色。** 原文 `// 白色点阵`，现译 `// white dots`。白色的 `fallback` 值写在 `background.color`，点阵线色由软件决定。建议 `// white background with a dot pattern`。 [blocks/canvas.md:136](D:/Project/Inkeys/website/docs/en-us/standard/blocks/canvas.md:136)

## B. 技术术语

1. **两页仍在正文使用 `PPT`。** Header Extension 原文「PPT / 演示文稿」现译 `PPT / presentation`，建议 `PowerPoint / presentation`，同页第 13、44、64、65 行统一替换。Canvas 原文 `## PPT 绑定`，现译 `## PPT binding`，建议 `## PowerPoint binding`。同页第 8、13、33、34、64、71、73、80、140、158 行同样使用 `PowerPoint`，第 34 行链接同步指向 `#powerpoint-binding`。 [blocks/headerextension.md:44](D:/Project/Inkeys/website/docs/en-us/standard/blocks/headerextension.md:44) · [blocks/canvas.md:80](D:/Project/Inkeys/website/docs/en-us/standard/blocks/canvas.md:80)

2. **`page number` 容易让读者选错绑定字段。** Canvas 用 `pageIndex` 计算对应幻灯片，`pageNumber` 仅用于界面显示。各处建议如下。
    - 「PPT 页面按 `slideId` 或页码绑定」→ ``bind PowerPoint pages by `slideId` or by page number`` → ``bind PowerPoint pages by `slideId` or `pageIndex` ``。 [levels.md:94](D:/Project/Inkeys/website/docs/en-us/standard/levels.md:94)
    - 「PPT 按页码绑定时仍使用 `workspaceType = 2`」→ ``PPT bound by page number still uses `workspaceType = 2` `` → ``PowerPoint Workspaces that bind by `pageIndex` still use `workspaceType = 2` ``。 [blocks/headerextension.md:64](D:/Project/Inkeys/website/docs/en-us/standard/blocks/headerextension.md:64)
    - 「页码绑定」→ `page number binding` → ``binding by `pageIndex` ``。「PPT 页码绑定」→ `PowerPoint page number binding` → ``PowerPoint binding by `pageIndex` ``。 [conformance.md:75](D:/Project/Inkeys/website/docs/en-us/standard/conformance.md:75) · [version.md:62](D:/Project/Inkeys/website/docs/en-us/standard/version.md:62)

3. **「自由图形」有两种译法。** 等级清单、版本页和样例表使用 `free shapes`，容易误解为免费或不受约束的图形。三处均改为 Shape 章节采用的 `free-form shapes`。 [levels.md:66](D:/Project/Inkeys/website/docs/en-us/standard/levels.md:66) · [version.md:48](D:/Project/Inkeys/website/docs/en-us/standard/version.md:48) · [conformance.md:87](D:/Project/Inkeys/website/docs/en-us/standard/conformance.md:87)

4. **Advanced Highlighter 的「点级」译法不一致。** 原文「Advanced Highlighter 的点级样式」，现译 `point-level styles of Advanced Highlighter`。建议 `per-point styles of Advanced Highlighter`，并统一第 13、60、61、87、192 行的 `point-level`，与等级清单和兼容表一致。 [blocks/ink.md:13](D:/Project/Inkeys/website/docs/en-us/standard/blocks/ink.md:13)

5. **Shape 的「描边宽度」在视口规则中换了名称。** 原文「笔迹宽度、描边宽度同样乘以 `scale`。」现译 ``stroke widths and outline widths are likewise multiplied by `scale`.`` Shape 字段表使用 `stroke width`。建议 ``Ink stroke widths and Shape stroke widths are also multiplied by `scale`.`` [blocks/canvas.md:110](D:/Project/Inkeys/website/docs/en-us/standard/blocks/canvas.md:110)

6. **笔尖示例表的 `Pen` 表头范围过窄。** 原文「笔」现译 `Pen`，该列还包含荧光笔、橡皮，`Pen` 本身又是其中一个条目。建议 `Tool`。 [common/nib.md:80](D:/Project/Inkeys/website/docs/en-us/standard/common/nib.md:80)

7. **样例表的 `Main level` 与四个「主等级」混用。** 原文「主要等级」现译 `Main level`。该列表示样例着重检验的等级，也包含 Inkeys 样例。建议 `Primary level`。 [conformance.md:70](D:/Project/Inkeys/website/docs/en-us/standard/conformance.md:70)

8. **四处编号规则未使用约定的 `must not`。** `Do not` 仍表达禁止，建议统一为规范定义的措辞。
    - 「不得逐字节搜索下一个对象的开头」→ `do not search byte by byte for the start of the next object` → `the reader must not search byte by byte for the start of the next object`。 [file/main.md:85](D:/Project/Inkeys/website/docs/en-us/standard/file/main.md:85)
    - 「不得从中间截断后直接追加」→ `do not truncate in the middle and then append directly` → `the writer must not truncate the file at the point of corruption and then append directly`。 [incremental.md:81](D:/Project/Inkeys/website/docs/en-us/standard/incremental.md:81)
    - 「不得把资源包直接解压到工作目录」→ `Do not extract the resource package directly into the working directory` → `Readers must not extract the resource package directly into the working directory`。 [file/extra.md:37](D:/Project/Inkeys/website/docs/en-us/standard/file/extra.md:37)
    - 「不得只信任 ZIP 中声明的大小」→ `do not trust only the sizes declared in the ZIP` → `readers must not rely solely on the sizes declared in the ZIP`。 [file/extra.md:39](D:/Project/Inkeys/website/docs/en-us/standard/file/extra.md:39)

9. **`Grid` 枚举旁的「方格」说明被省略。** 原文「`2` Grid 方格」，现译 `` `2` Grid``。`Grid` 本身可以指任意网格。建议 `` `2` Grid (square grid)``。 [blocks/canvas.md:58](D:/Project/Inkeys/website/docs/en-us/standard/blocks/canvas.md:58)

## C. 图示字典

1. **Header 字节图把固定宽度写法扩大到所有字段。** 原文「之后每个字段先是一个类型标记字节，数值按固定宽度、高位在前写出。」现译 `each field starts with a type marker byte followed by the value at a fixed width, most significant byte first.` `guid` 的 `str8` 编码另有长度字节。建议 `Each field starts with a type marker byte. Numeric fields use fixed-width, big-endian encoding.` [UInkHeaderBytes.vue:126](D:/Project/Inkeys/website/docs/.vuepress/theme/components/UInk/diagrams/UInkHeaderBytes.vue:126)（原文 96 行）

2. **Device 图漏了第二台显示器在右侧。** 原文「第二台紧挨在第一台右侧，原点 x = 3840」，现译 `the second monitor sits right next to the first, at origin x = 3840.` `right next to` 只表示紧邻。建议 `the second monitor is immediately to the right of the first, with its origin at x = 3840.` [UInkDeviceTree.vue:79](D:/Project/Inkeys/website/docs/.vuepress/theme/components/UInk/diagrams/UInkDeviceTree.vue:79)（原文 61 行）

3. **资源包提交图把新文件的引用归给了旧文件。** 原文「旧主文件引用 A、B；这次保存后改为引用 B、C。」现译 `The old main file references A and B; after this save it references B and C.` 建议 `The old main file references A and B. The new main file will reference B and C.` [UInkExtraCommit.vue:135](D:/Project/Inkeys/website/docs/.vuepress/theme/components/UInk/diagrams/UInkExtraCommit.vue:135)（原文 99 行）

4. **注册树图沿用了 `PPT` 和 `scene`。** 原文「Workspace 树记录场景（白板、PPT）」和「所属场景」，现译 `The Workspace tree records scenes (whiteboard, PPT)` 和 `its scene`。建议 `The Workspace tree records scenarios (whiteboard, PowerPoint)` 和 `its scenario`。第 94、97、98 行的 `PPT` 同样改用 `PowerPoint`，其中 `whiteboard inside PPT` 可改为 `whiteboard inside the PowerPoint presentation`。 [UInkRegistryTrees.vue:93](D:/Project/Inkeys/website/docs/.vuepress/theme/components/UInk/diagrams/UInkRegistryTrees.vue:93)（原文 63、64、67、68、74 行，英文 93、94、97、98、104 行）

5. **立体预设图漏掉具体投影类型。** 原文「底面按斜二测投影画成平行四边形或椭圆」，现译 `The base is drawn in oblique projection as a parallelogram or an ellipse`。正文明确是 `cabinet` 投影。建议 `The base is drawn in cabinet projection as a parallelogram or an ellipse`。 [UInkPresetSolids.vue:85](D:/Project/Inkeys/website/docs/.vuepress/theme/components/UInk/diagrams/UInkPresetSolids.vue:85)（原文 51 行）

6. **端帽图没有用 SHAPE-10 定义的测量量。** 原文「Miter 的尖角超过描边宽度的 4 倍时退回斜切（SHAPE-10）。」现译 `A Miter join falls back to a bevel when its point is longer than 4 times the stroke width (SHAPE-10).` `point` 没有说明测量哪段长度。建议 `With the recommended limit of 4, a Miter join falls back to Bevel when the miter length exceeds four times the stroke width (SHAPE-10).` [UInkCapsJoins.vue:72](D:/Project/Inkeys/website/docs/.vuepress/theme/components/UInk/diagrams/UInkCapsJoins.vue:72)（原文 52 行）

7. **曲线图把可能减少采样点写成了必然。** 原文「按弯曲程度自适应取点，点数可以更少」，现译 `adaptive sampling by curvature needs fewer points`。建议 `adaptive sampling based on curvature can use fewer points`。 [UInkShapeCurves.vue:158](D:/Project/Inkeys/website/docs/.vuepress/theme/components/UInk/diagrams/UInkShapeCurves.vue:158)（原文 114 行）

8. **荧光笔图把计算和合成的执行者写成了荧光笔。** 原文「荧光笔（opacity ${opacity}）必须先算出整条笔迹覆盖的区域，再作为一个整体叠到画面上」，现译 `A highlighter (opacity ${opacity}) must first compute the area covered by the whole stroke, then composite it onto the canvas once`。建议 `To render a highlighter stroke (opacity ${opacity}), the reader must first compute the area covered by the entire stroke, then composite that area onto the canvas once`。 [UInkHighlighterComposite.vue:72](D:/Project/Inkeys/website/docs/.vuepress/theme/components/UInk/diagrams/UInkHighlighterComposite.vue:72)（原文 40 行）

9. **按页追加图使用 `tight` 指代紧凑文件。** 原文「整理后文件恢复紧凑」，现译 `compacting makes the file tight again`。建议 `compacting restores the file to its compact form`，沿用正文的 `compact`。 [UInkPageAppend.vue:116](D:/Project/Inkeys/website/docs/.vuepress/theme/components/UInk/diagrams/UInkPageAppend.vue:116)（原文 74 行）

10. **视口图把坐标对应说成朝向。** 原文「viewport 决定 Device 左上角对着 Canvas 的哪个位置、放大多少倍。」现译 `viewport sets which point on the Canvas the top-left corner of the Device faces, and how much it is magnified.` `it` 也没有明确指出缩放的是显示内容。建议 `viewport specifies which point on the Canvas maps to the Device's top-left corner and sets the scale of the displayed content.` [UInkViewportMapping.vue:73](D:/Project/Inkeys/website/docs/.vuepress/theme/components/UInk/diagrams/UInkViewportMapping.vue:73)（原文 45 行）

11. **图形对象图没说明 `ref` 和 `partIndex` 属于 `object` 字段。** 原文「后续部件只写 ref（首个部件的 id）与 partIndex。」现译 `Later parts write only ref (the id of the first part) and partIndex.` 这容易被读成整个后续 Shape 只有这两个字段。建议 `In each subsequent part, the object field contains only ref (the first part's object.id) and partIndex.` [UInkShapeObject.vue:87](D:/Project/Inkeys/website/docs/.vuepress/theme/components/UInk/diagrams/UInkShapeObject.vue:87)（原文 51 行）

12. **笔迹点表头漏了「坐标」。** 原文 `absHead: '绝对坐标'`，现译 `absHead: 'Absolute'`。建议 `absHead: 'Absolute coordinates'`，明确该列列出的是坐标。 [UInkInkPoints.vue:93](D:/Project/Inkeys/website/docs/.vuepress/theme/components/UInk/diagrams/UInkInkPoints.vue:93)（原文 73 行）

## D. 流畅度

1. **视口正文也用 `faces` 表达坐标映射。** 原文「`viewport` 描述 Device 左上角对着 Canvas 的哪个位置，以及放大了多少倍。」现译 `` `viewport` describes which Canvas position the Device's top-left corner faces, and how many times it is magnified.`` 建议 ``The `viewport` specifies which point on the Canvas maps to the Device's top-left corner and what scale factor to use.`` 主文件规则中「`viewport` 决定视口对着 Canvas 的哪一块区域」现译 `` `viewport` determines which region of the Canvas the viewport faces``，建议 `` `viewport` determines which region of the Canvas is visible on the Device``。 [blocks/canvas.md:88](D:/Project/Inkeys/website/docs/en-us/standard/blocks/canvas.md:88) · [file/main.md:52](D:/Project/Inkeys/website/docs/en-us/standard/file/main.md:52)

2. **INK-14 的 `draw it as 0` 指代含混。** 原文「读取器遇到不认识的 `texture` 时，必须按 `0` 绘制，不得丢弃整条 Ink。」现译 ``When readers encounter an unknown `texture`, they must draw it as `0` and must not discard the whole Ink.`` 建议 ``If the `texture` value is unknown, readers must draw the Ink using texture `0` and must not discard it.`` [blocks/ink.md:89](D:/Project/Inkeys/website/docs/en-us/standard/blocks/ink.md:89)

3. **HEXT-14 的 `it` 紧跟在枚举字段之后。** 原文「读取器遇到不认识的 `workspaceType` 时，按普通白板加载」，现译 ``When readers encounter an unknown `workspaceType`, they load it as an ordinary whiteboard``。建议 ``If a Workspace has an unknown `workspaceType`, readers load the Workspace as an ordinary whiteboard``。 [blocks/headerextension.md:77](D:/Project/Inkeys/website/docs/en-us/standard/blocks/headerextension.md:77)

4. **MEDIA-10 把时间值写成了 `the end`。** 原文「`startTime` 小于 `0` 时取 `0`，超过时长时取末尾」，现译 ``A `startTime` less than `0` becomes `0`; one beyond the duration becomes the end``。建议 ``Clamp `startTime` to the range from `0` to the media duration.`` [blocks/media.md:113](D:/Project/Inkeys/website/docs/en-us/standard/blocks/media.md:113)

5. **PRESET-12 的分词修饰位置容易让人以为采样对象是段数。** 原文「按 PRESET-6 计算段数 `max(2, ceil(|sweep| / step))`，等角采样（含两端）。」现译 ``The number of segments is `max(2, ceil(|sweep| / step))` per PRESET-6, sampled at equal angles (both ends included).`` 建议 ``Use `max(2, ceil(|sweep| / step))` segments as specified in PRESET-6. Sample the arc at equal angular intervals, including both endpoints.`` [appendix/shape-presets.md:106](D:/Project/Inkeys/website/docs/en-us/standard/appendix/shape-presets.md:106)

6. **回退释义中的 `the way of display` 生硬。** 原文「读取器不支持某项能力时，改用的显示方式。」现译 `The way of display a reader uses instead when it does not support a capability.` 建议 `How a reader displays content when it does not support a feature.` [glossary.md:58](D:/Project/Inkeys/website/docs/en-us/standard/glossary.md:58)

7. **块类型表的英文表头像未完成的句子。** 原文「读取器从哪一级开始需要支持」，现译 `Readers must support it from level`。建议 `Minimum level requiring reader support`。 [type.md:9](D:/Project/Inkeys/website/docs/en-us/standard/type.md:9)

8. **`Recovery reading` 是生硬的直译。** 原文「恢复读取不会自动修改源文件。」现译 `Recovery reading does not modify the source file automatically.` 建议 `Reading a file during crash recovery does not automatically modify the source file.` [incremental.md:77](D:/Project/Inkeys/website/docs/en-us/standard/incremental.md:77)

9. **`tolerantly reading` 在颜色回退规则中不自然。** 原文「容错读到超过 `0xFFFFFF` 的 `fallback` 时，可以只取低 24 位。」现译 ``When tolerantly reading a `fallback` greater than `0xFFFFFF`, readers may take only the low 24 bits.`` 建议 ``If `fallback` is greater than `0xFFFFFF`, readers may recover by using only the least significant 24 bits.`` [common/color.md:38](D:/Project/Inkeys/website/docs/en-us/standard/common/color.md:38)

**总体评价。** 译文整体与简体规范对应良好，关键风险集中在少数规则的约束范围、条件和指代。按上述编号计，**A 11 项、B 9 项、C 12 项、D 9 项**。