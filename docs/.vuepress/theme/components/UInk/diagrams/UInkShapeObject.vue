<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Locale } from '../../../../i18n/locales'
import { useLocale } from '../../../../i18n/useLocale'
import UInkFigure from '../UInkFigure.vue'
import { num, polylinePath, solidParts, type Affine, type SolidConstruction } from '../geometry'

// 与公开样例 full-shape-preset 的长方体相同：部件由 construction 经 transform 计算（SHAPE-12）
const ID = 'eeeeeeee-0009-4000-8000-000000000001'
const CONSTRUCTION: SolidConstruction = { start: { x: 0, y: 0 }, height: -160, baseSize: { x: 200, y: 160 }, baseRotation: 0.5 }
const TRANSFORM: Affine = [1.5, 0, 0, 1.5, 700, 620]
// 部件描边宽度 = style.width × √|det T| = 2 × 1.5；隐藏边为 Dashed [4w, 6w]
const W = 3
const DASH = [4 * W, 6 * W]
type Role = 'bottom' | 'top' | 'side'

const COPY: Record<Locale, {
  title: string
  desc: string
  svgLabel: string
  roles: Record<Role, string>
  hidden: (dash: string) => string
  solid: string
  partLabel: (index: number, role: string, hidden: boolean) => string
  part: (index: number) => string
  total: string
  selected: string
  hintBefore: string
  hintAfter: string
  codeLabel: (index: number) => string
  omitted: string
  noteFirst: string
  noteRest: string
}> = {
  'zh-CN': {
    title: '图形对象层',
    desc: '一个长方体写成 12 个 Line 部件，每个部件都能单独画出来；对象层把它们标成同一个对象，选中任意一条边就选中整个长方体。悬停或用 Tab 键聚焦任一条边，方向键切换部件。',
    svgLabel: '长方体的 12 个部件，按 partIndex 顺序排列',
    roles: { bottom: '底边', top: '顶边', side: '侧棱' },
    hidden: dash => `被遮挡，dashArray [${dash}]`,
    solid: '实线',
    partLabel: (index, role, hidden) => `部件 ${index}：${role}${hidden ? '，被遮挡' : ''}`,
    part: index => `部件 ${index}`,
    total: '（共 12 个）',
    selected: '整个长方体已选中，可以一起移动、删除（SHAPE-13）。',
    hintBefore: '悬停或聚焦任一条边查看它的 ',
    hintAfter: '。',
    codeLabel: index => `部件 ${index} 的 object 字段`,
    omitted: '// 其余样式省略',
    noteFirst: '首个部件（partIndex 0）带完整的 object。',
    noteRest: '后续部件只写 ref（首个部件的 id）与 partIndex。',
  },
  'zh-TW': {
    title: '圖形物件層',
    desc: '一個長方體寫成 12 個 Line 部件，每個部件都能單獨畫出來；物件層把它們標成同一個物件，選取任一條邊就選取整個長方體。將滑鼠停在任一條邊上或用 Tab 鍵聚焦，再用方向鍵切換部件。',
    svgLabel: '長方體的 12 個部件，按 partIndex 順序排列',
    roles: { bottom: '底邊', top: '頂邊', side: '側稜' },
    hidden: dash => `被遮擋，dashArray [${dash}]`,
    solid: '實線',
    partLabel: (index, role, hidden) => `部件 ${index}：${role}${hidden ? '，被遮擋' : ''}`,
    part: index => `部件 ${index}`,
    total: '（共 12 個）',
    selected: '整個長方體已選取，可以一起移動、刪除（SHAPE-13）。',
    hintBefore: '將滑鼠停在任一條邊上或聚焦它，查看它的 ',
    hintAfter: '。',
    codeLabel: index => `部件 ${index} 的 object 欄位`,
    omitted: '// 其餘樣式省略',
    noteFirst: '第一個部件（partIndex 0）帶有完整的 object。',
    noteRest: '後續部件只寫 ref（第一個部件的 id）與 partIndex。',
  },
  'en-US': {
    title: 'Shape object layer',
    desc: 'A cuboid is written as 12 Line parts, each of which can be drawn on its own; the object layer marks them as one object, so selecting any edge selects the whole cuboid. Hover over or Tab to any edge, and use the arrow keys to move between parts.',
    svgLabel: 'The 12 parts of the cuboid, in partIndex order',
    roles: { bottom: 'Bottom edge', top: 'Top edge', side: 'Side edge' },
    hidden: dash => `hidden, dashArray [${dash}]`,
    solid: 'solid',
    partLabel: (index, role, hidden) => `Part ${index}: ${role}${hidden ? ', hidden' : ''}`,
    part: index => `Part ${index}`,
    total: 'of 12: ',
    selected: 'The whole cuboid is selected and can be moved or deleted as one (SHAPE-13).',
    hintBefore: 'Hover over or focus any edge to see its ',
    hintAfter: '.',
    codeLabel: index => `object field of part ${index}`,
    omitted: '// other styles omitted',
    noteFirst: 'The first part (partIndex 0) carries the full object.',
    noteRest: 'Later parts write only ref (the id of the first part) and partIndex.',
  },
}

const locale = useLocale()
const t = computed(() => COPY[locale.value])

const PARTS = solidParts('cuboid', CONSTRUCTION, TRANSFORM).map((p, i) => ({
  ...p,
  index: i,
  d: polylinePath(p.points),
  mid: { x: (p.points[0].x + p.points[1].x) / 2, y: (p.points[0].y + p.points[1].y) / 2 },
}))

// 整个对象的选择框
const PAD = 16
const xs = PARTS.flatMap(p => p.points.map(q => q.x))
const ys = PARTS.flatMap(p => p.points.map(q => q.y))
const BOX = { x: Math.min(...xs) - PAD, y: Math.min(...ys) - PAD, width: Math.max(...xs) - Math.min(...xs) + 2 * PAD, height: Math.max(...ys) - Math.min(...ys) + 2 * PAD }
const HANDLES = [[BOX.x, BOX.y], [BOX.x + BOX.width, BOX.y], [BOX.x + BOX.width, BOX.y + BOX.height], [BOX.x, BOX.y + BOX.height]]

// 代码中的注释随语言变化
const first = (omitted: string) => [
  '"object": {',
  `  "id": "${ID}",`,
  '  "revision": 3,',
  '  "preset": "cuboid",',
  '  "partCount": 12,',
  `  "transform": [${TRANSFORM.join(', ')}],`,
  '  "construction": {',
  '    "start": { "x": 0, "y": 0 },',
  '    "height": -160,',
  '    "baseSize": { "x": 200, "y": 160 },',
  '    "baseRotation": 0.5',
  '  },',
  `  "style": { "width": 2, "linePattern": 0 },  ${omitted}`,
  '  "aux": 0',
  '}',
].join('\n')

const current = ref(0)
const hovered = ref(false)
const focused = ref(false)
// 悬停或聚焦任一部件，整个对象都被选中
const engaged = computed(() => hovered.value || focused.value)
const part = computed(() => PARTS[current.value])
const objectText = computed(() => current.value === 0
  ? first(t.value.omitted)
  : ['"object": {', `  "ref": "${ID}",`, `  "partIndex": ${current.value}`, '}'].join('\n'))
const partText = computed(() => {
  const p = part.value
  return `${t.value.roles[p.role]} · Line · ${p.hidden ? t.value.hidden(DASH.join(', ')) : t.value.solid}`
})

// 键盘：部件之间只占一个 Tab 位置，方向键切换（roving tabindex）
const hits: Array<SVGPathElement | null> = []
const setHit = (i: number) => (el: unknown) => {
  hits[i] = el as SVGPathElement | null
}
const focusPart = (i: number) => {
  current.value = (i + PARTS.length) % PARTS.length
  hits[current.value]?.focus()
}
const onKey = (e: KeyboardEvent, i: number) => {
  const next = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: PARTS.length - 1 }[e.key]
  if (next === undefined) return
  e.preventDefault()
  focusPart(next)
}
const onEnter = (i: number) => {
  current.value = i
  hovered.value = true
}
</script>

<template>
  <UInkFigure
    :title="t.title"
    :desc="t.desc"
  >
    <div class="uso">
      <svg
        viewBox="480 280 440 440"
        role="group"
        :aria-label="t.svgLabel"
      >
        <g v-if="engaged" class="uso-select">
          <rect :x="BOX.x" :y="BOX.y" :width="BOX.width" :height="BOX.height" class="uso-box" />
          <rect v-for="(h, i) in HANDLES" :key="i" :x="h[0] - 5" :y="h[1] - 5" width="10" height="10" class="uso-handle" />
        </g>
        <path v-if="engaged" :d="part.d" class="uso-halo" />
        <path
          v-for="p in PARTS"
          :key="p.index"
          :d="p.d"
          class="uso-edge"
          :stroke-width="W"
          :stroke-dasharray="p.hidden ? DASH.join(' ') : undefined"
        />
        <text v-if="engaged" :x="part.mid.x + 10" :y="part.mid.y - 10" class="uf-text uf-mono uso-index">{{ current }}</text>
        <!-- 加宽的透明命中区：细线也容易悬停 -->
        <path
          v-for="p in PARTS"
          :key="`hit-${p.index}`"
          :ref="setHit(p.index)"
          :d="p.d"
          class="uso-hit"
          role="button"
          :tabindex="current === p.index ? 0 : -1"
          :aria-label="t.partLabel(p.index, t.roles[p.role], p.hidden)"
          @pointerenter="onEnter(p.index)"
          @pointerleave="hovered = false"
          @focus="current = p.index; focused = true"
          @blur="focused = false"
          @keydown="onKey($event, p.index)"
        />
      </svg>

      <div class="uso-panel">
        <div class="uso-readout uf-readout" aria-live="polite">
          <div><strong>{{ t.part(current) }}</strong>{{ t.total }}{{ partText }}</div>
          <div v-if="engaged">{{ t.selected }}</div>
          <div v-else>{{ t.hintBefore }}<code class="uf-code">object</code>{{ t.hintAfter }}</div>
        </div>
        <pre class="uso-code" :aria-label="t.codeLabel(current)"><code>{{ objectText }}</code></pre>
        <p class="uso-note">
          {{ current === 0 ? t.noteFirst : t.noteRest }}
        </p>
      </div>
    </div>
  </UInkFigure>
</template>

<style scoped>
.uso {
  display: grid;
  gap: 16px;
}

.uso > svg {
  width: 100%;
  max-width: 400px;
  justify-self: center;
}

@container (min-width: 600px) {
  .uso {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    align-items: start;
  }
}

.uso-edge {
  fill: none;
  stroke: var(--uink-ink-blue);
  stroke-linecap: round;
  pointer-events: none;
}

.uso-halo {
  fill: none;
  stroke: var(--uink-accent);
  stroke-linecap: round;
  stroke-opacity: 0.28;
  stroke-width: 14;
  pointer-events: none;
}

.uso-box {
  fill: none;
  stroke: var(--uink-accent);
  stroke-width: 2;
  stroke-dasharray: 8 6;
}

.uso-handle {
  fill: var(--uink-paper);
  stroke: var(--uink-accent);
  stroke-width: 2;
}

.uso-select {
  pointer-events: none;
}

.uso-index {
  fill: var(--uink-accent);
  font-size: 20px;
  font-weight: 600;
  paint-order: stroke;
  stroke: var(--uink-paper);
  stroke-width: 5px;
  stroke-linejoin: round;
  pointer-events: none;
}

.uso-hit {
  fill: none;
  stroke: transparent;
  stroke-width: 18;
  stroke-linecap: round;
  pointer-events: stroke;
  cursor: pointer;
}

/* 聚焦时由选择框与光晕表示，不画路径的方形轮廓 */
.uso-hit:focus,
.uso-hit:focus-visible {
  outline: none;
}

.uso-panel {
  display: grid;
  gap: 10px;
  min-width: 0;
}

.uso-readout {
  display: grid;
  gap: 4px;
}

.uso-readout strong {
  margin-right: 0.5em;
}

.uink-fig .uso-code {
  margin: 0;
  padding: 12px 14px;
  overflow: hidden;
  border-radius: var(--uink-r-control);
  background: var(--uink-surface);
  color: var(--uink-text);
  font-family: var(--vp-font-family-mono, ui-monospace, 'Cascadia Code', Consolas, monospace);
  font-size: 12.5px;
  line-height: 1.6;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.uink-fig .uso-code code {
  padding: 0;
  background: none;
  color: inherit;
  font: inherit;
}

.uso-note {
  margin: 0;
  color: var(--uink-text2);
  font-size: 13px;
  line-height: 1.6;
}
</style>
