# Design：图示组件三语化

## 模式（参照 `UInkTierDemo.vue`）

```ts
import { computed } from 'vue'
import type { Locale } from '../../../../i18n/locales'
import { useLocale } from '../../../../i18n/useLocale'

const COPY: Record<Locale, { title: string, desc: string, /* … */ }> = {
  'zh-CN': { /* 原文逐字搬入 */ },
  'zh-TW': { /* 台湾用语 */ },
  'en-US': { /* 英文 */ },
}

const locale = useLocale()
const t = computed(() => COPY[locale.value])
```

- diagrams 目录比 `UInkTierDemo.vue` 深一层，import 路径多一个 `../`（`../../../../i18n/...`）；实现时以实际相对路径为准。
- 含数据数组的组件（如 `UInkSaveModes.vue` 的 `MODES`）：结构数据（key、顺序、几何、class 判定）保留一份，文字按 key 从字典取；或整组数组放进字典但 class 判定改用英文 key。不得用翻译后的文字做判断。
- `UInkFigure` 的 `title` / `desc` 改为 `:title="t.title"` / `:desc="t.desc"`。
- 模板里的标点（`（` `）` `、` `：`）属于文案，随语言变化；拼接函数（如 `chipText`）放进字典或按语言选择分隔符。
- 规则编号、字段名、块名不翻译。

## 布局

- 英文更长：优先依赖已有的换行（flex-wrap、grid）。SVG 内固定位置的 `<text>` 如会溢出，可为 en 缩短措辞，或按语言调整 `font-size` / `viewBox`；简体分支的数值保持原样。
- 不改 `uink.css` 的共享样式，除非对简体无可见影响。

## 分组

| 组 | 组件 |
| --- | --- |
| 1 | BackgroundPatterns、CapsJoins、ClearIntervals、ColorFallback、DeviceTree、EraseOrder、ExportBakeEraser、ExtraCommit、FileStream、HeaderBytes、HighlighterComposite、InkPoints、LevelsStack、MediaFit |
| 2 | NibOrientation、NibShapes、NibSize、PageAppend、PresetPlanar、PresetSolids、RegistryTrees、RenderLatest、SaveModes、ShapeCurves、ShapeGeometry、ShapeObject、ShapeStroke、ViewportMapping |

两个 Agent 并行；`UInkFigure.vue` 由组 1 检查（只有注释是中文则不改）。
