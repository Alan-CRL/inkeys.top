<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Locale } from '../../../../i18n/locales'
import { useLocale } from '../../../../i18n/useLocale'
import UInkFigure from '../UInkFigure.vue'
import { num, polylinePath, type Point } from '../geometry'

// 与公开样例 core-shape-curves 相同的双曲线：x²/120² − y²/90² = 1，t ∈ [−1.9, 1.9]
const A = 120
const B = 90
const T = 1.9
// 图中按 0.4 倍绘制，中心放在 (180, 130)
const K = 0.4
const CX = 180
const CY = 130
const N_RANGE = [3, 49] as const
const N_DEFAULT = 7
const TOL = 0.25

// 文件坐标（相对中心）：右支 x = a·cosh t，左支取负；Canvas 的 y 向下，所以 y = −b·sinh t
const branch = (side: 1 | -1, t: number): Point => ({ x: side * A * Math.cosh(t), y: -B * Math.sinh(t) })
const toView = (p: Point): Point => ({ x: CX + p.x * K, y: CY + p.y * K })

// 均匀取 n 个参数值（含两端）
const params = (n: number) => Array.from({ length: n }, (_, i) => -T + (2 * T * i) / (n - 1))

// 点到线段的距离
function segDist(p: Point, a: Point, b: Point): number {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const l2 = dx * dx + dy * dy
  const s = l2 === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2))
  return Math.hypot(p.x - a.x - s * dx, p.y - a.y - s * dy)
}

// 真实曲线：取很密的点，既用来画参照线，也用来估算折线的最大偏差
const DENSE = params(241)
const TRUE_L = polylinePath(DENSE.map(t => toView(branch(-1, t))))
const TRUE_R = polylinePath(DENSE.map(t => toView(branch(1, t))))

// 渐近线 y = ±(b / a)·x，截到双曲线的范围
const XE = A * Math.cosh(T)
const ASYMPTOTES = [
  [{ x: -XE, y: (B / A) * XE }, { x: XE, y: -(B / A) * XE }],
  [{ x: -XE, y: -(B / A) * XE }, { x: XE, y: (B / A) * XE }],
].map(seg => polylinePath(seg.map(toView)))

const n = ref(N_DEFAULT)
const fill = (v: number) => ({ '--uf-fill': `${((v - N_RANGE[0]) / (N_RANGE[1] - N_RANGE[0])) * 100}%` })

const sample = computed(() => {
  const ts = params(n.value)
  const right = ts.map(t => branch(1, t))
  // 两支对称，偏差只算右支（文件坐标，单位与样例相同）
  let err = 0
  for (const t of DENSE) {
    const p = branch(1, t)
    let d = Infinity
    for (let i = 0; i < right.length - 1; i++) d = Math.min(d, segDist(p, right[i], right[i + 1]))
    err = Math.max(err, d)
  }
  const left = ts.map(t => toView(branch(-1, t)))
  const rightView = right.map(toView)
  return { left, right: rightView, dLeft: polylinePath(left), dRight: polylinePath(rightView), err }
})

const ok = computed(() => sample.value.err <= TOL)

const PARTS = [
  { index: 0, type: 'Polyline' },
  { index: 1, type: 'Polyline' },
  { index: 2, type: 'Line' },
  { index: 3, type: 'Line' },
]

// parts 与 PARTS 按下标一一对应；readout 中夹着 <strong> / <code> 的句子拆成前后两段
const COPY: Record<Locale, {
  title: string
  desc: string
  label: (n: number, err: string) => string
  left: string
  right: string
  partsLabel: string
  parts: { name: string, note: string }[]
  points: string
  pointsLabel: string
  errBefore: string
  errAfter: string
  ok: string
  notOk: string
  noteBefore: string
  noteAfter: string
}> = {
  'zh-CN': {
    title: '曲线写成折线',
    desc: 'UInk 不保存曲线方程。双曲线在曲线上按顺序取点，两支各写成一条 Polyline；点取得越密，折线越贴近真实曲线。',
    label: (n, err) => `双曲线的两支各用 ${n} 个点连成折线，与真实曲线的最大偏差约 ${err} 个单位`,
    left: '左支',
    right: '右支',
    partsLabel: '对象的 4 个部件',
    parts: [
      { name: '左支', note: '首个部件，带完整的 object' },
      { name: '右支', note: 'ref + partIndex' },
      { name: '渐近线', note: '虚线 [12, 8]' },
      { name: '渐近线', note: '虚线 [12, 8]' },
    ],
    points: '每支点数',
    pointsLabel: '每支的采样点数',
    errBefore: '折线与真实曲线的最大偏差约 ',
    errAfter: ' 个单位，',
    ok: '已不超过 0.25，看不出棱角（SHAPE-24）。',
    notOk: '大于 0.25，还需要更多点。',
    noteBefore: '图中按 ',
    noteAfter: ' 均匀取点；按弯曲程度自适应取点，点数可以更少（公开样例每支 29 个点）。',
  },
  'zh-TW': {
    title: '曲線寫成折線',
    desc: 'UInk 不儲存曲線方程式。在雙曲線上依序取點，兩支各寫成一條 Polyline；點取得越密，折線越貼近真實曲線。',
    label: (n, err) => `雙曲線的兩支各用 ${n} 個點連成折線，與真實曲線的最大偏差約 ${err} 個單位`,
    left: '左支',
    right: '右支',
    partsLabel: '物件的 4 個部件',
    parts: [
      { name: '左支', note: '第一個部件，帶有完整的 object' },
      { name: '右支', note: 'ref + partIndex' },
      { name: '漸近線', note: '虛線 [12, 8]' },
      { name: '漸近線', note: '虛線 [12, 8]' },
    ],
    points: '每支點數',
    pointsLabel: '每支的取樣點數',
    errBefore: '折線與真實曲線的最大偏差約 ',
    errAfter: ' 個單位，',
    ok: '已不超過 0.25，看不出稜角（SHAPE-24）。',
    notOk: '大於 0.25，還需要更多點。',
    noteBefore: '圖中按 ',
    noteAfter: ' 均勻取點；依彎曲程度自適應取點，點數可以更少（公開範例每支 29 個點）。',
  },
  'en-US': {
    title: 'Curves as polylines',
    desc: 'UInk does not store curve equations. Points are taken in order along the hyperbola, and each branch is written as one Polyline; the denser the points, the closer the polyline follows the true curve.',
    label: (n, err) => `Each branch of the hyperbola is a polyline through ${n} points; the maximum deviation from the true curve is about ${err} units`,
    left: 'Left branch',
    right: 'Right branch',
    partsLabel: 'The 4 parts of the object',
    parts: [
      { name: 'Left branch', note: 'first part, carries the full object' },
      { name: 'Right branch', note: 'ref + partIndex' },
      { name: 'Asymptote', note: 'dashed [12, 8]' },
      { name: 'Asymptote', note: 'dashed [12, 8]' },
    ],
    points: 'Points per branch',
    pointsLabel: 'Sample points per branch',
    errBefore: 'The maximum deviation from the true curve is about ',
    errAfter: ' units;',
    ok: 'within 0.25, so no corners are visible (SHAPE-24).',
    notOk: 'more than 0.25, so more points are needed.',
    noteBefore: 'The figure samples evenly in ',
    noteAfter: '; adaptive sampling based on curvature can use fewer points (the public sample uses 29 per branch).',
  },
}

const locale = useLocale()
// 命名为 tr 而不是 t：上方的采样函数用 t 表示双曲线参数
const tr = computed(() => COPY[locale.value])
</script>

<template>
  <UInkFigure
    :title="tr.title"
    :desc="tr.desc"
  >
    <div class="usc">
      <svg viewBox="0 0 360 260" role="img" :aria-label="tr.label(n, num(sample.err))">
        <!-- 渐近线：两条虚线 Line 部件 -->
        <path v-for="(d, i) in ASYMPTOTES" :key="i" :d="d" class="uf-art uf-art--thin uf-art--dash" />
        <!-- 真实曲线（参照，不写入文件） -->
        <path :d="TRUE_L" class="usc-true" />
        <path :d="TRUE_R" class="usc-true" />
        <!-- 写入文件的折线与采样点 -->
        <path :d="sample.dLeft" class="usc-poly" />
        <path :d="sample.dRight" class="usc-poly" />
        <g class="uf-fill-blue">
          <circle v-for="(p, i) in sample.left" :key="`l${i}`" :cx="num(p.x)" :cy="num(p.y)" r="2.2" />
          <circle v-for="(p, i) in sample.right" :key="`r${i}`" :cx="num(p.x)" :cy="num(p.y)" r="2.2" />
        </g>
        <!-- 标签放在两支的开口内侧，离顶点留出距离，不压在曲线上 -->
        <text :x="CX - 66" :y="CY + 5" class="uf-text usc-label" text-anchor="end">{{ tr.left }}</text>
        <text :x="CX + 66" :y="CY + 5" class="uf-text usc-label">{{ tr.right }}</text>
      </svg>

      <ol class="usc-parts" :aria-label="tr.partsLabel">
        <li v-for="p in PARTS" :key="p.index">
          <span class="usc-idx uf-mono">{{ p.index }}</span>
          <span class="usc-name">{{ tr.parts[p.index].name }} <code class="uf-code">{{ p.type }}</code></span>
          <span class="usc-note">{{ tr.parts[p.index].note }}</span>
        </li>
      </ol>
    </div>

    <template #controls>
      <div class="usc-controls">
        <label class="uf-range">
          <span>{{ tr.points }}</span>
          <input v-model.number="n" type="range" :style="fill(n)" :min="N_RANGE[0]" :max="N_RANGE[1]" step="1" :aria-label="tr.pointsLabel">
          <output>{{ n }}</output>
        </label>
        <p class="uf-readout" aria-live="polite">
          {{ tr.errBefore }}<strong class="uf-mono">{{ num(sample.err) }}</strong>{{ tr.errAfter }}
          <template v-if="ok">{{ tr.ok }}</template>
          <template v-else>{{ tr.notOk }}</template>
          <br>
          {{ tr.noteBefore }}<code class="uf-code">t</code>{{ tr.noteAfter }}
        </p>
      </div>
    </template>
  </UInkFigure>
</template>

<style scoped>
.usc {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;
  align-items: center;
}

@container (min-width: 600px) {
  .usc {
    grid-template-columns: minmax(0, 1fr) 13.5em;
  }
}

.usc svg {
  max-width: 480px;
  justify-self: center;
}

.usc-true {
  fill: none;
  stroke: var(--uink-stroke);
  stroke-width: 6;
  stroke-opacity: 0.35;
  stroke-linecap: round;
}

.usc-poly {
  fill: none;
  stroke: var(--uink-ink-blue);
  stroke-width: 1.6;
  stroke-linejoin: round;
}

.usc-label {
  fill: var(--uink-text);
  font-size: 14px;
}

.usc-parts {
  display: grid;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.usc-parts li {
  display: grid;
  grid-template-columns: 1.6em minmax(0, 1fr);
  gap: 0 8px;
  margin: 0;
  padding: 8px 10px;
  border: 1px solid var(--uink-line);
  border-radius: var(--uink-r-control);
  font-size: 13px;
  line-height: 1.5;
}

.usc-idx {
  grid-row: span 2;
  color: var(--uink-text3);
  font-size: 13px;
}

.usc-name {
  color: var(--uink-text);
}

.usc-note {
  color: var(--uink-text2);
}

.usc-controls {
  display: grid;
  gap: 8px;
  width: 100%;
}

@container (min-width: 600px) {
  .usc-controls .uf-range {
    max-width: 26em;
  }
}
</style>
