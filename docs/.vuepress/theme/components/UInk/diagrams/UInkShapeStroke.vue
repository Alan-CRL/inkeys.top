<script setup lang="ts">
import { computed } from 'vue'
import type { Locale } from '../../../../i18n/locales'
import { useLocale } from '../../../../i18n/useLocale'
import UInkFigure from '../UInkFigure.vue'
import { CAP_ROUND, JOIN_ROUND, dashOutline, strokeOutline, type Point } from '../geometry'

// 描边宽度 w = 4，与 shape.md 示例相同；所有长度单位与坐标相同（SHAPE-6）
const W = 4
const LINE: Point[] = [{ x: 8, y: 14 }, { x: 232, y: 14 }]

type RowKey = 'solid' | 'dash' | 'offset' | 'dot' | 'dashDot' | 'arrow'

interface Row {
  key: RowKey
  // 缺省时显示 COPY.solidCode（“dashArray 缺省”需要翻译）
  code?: string
  d: string
  /** 对比用的参照线（浅灰），只在 dashOffset 一行使用 */
  ref?: string
}

// dashOffset 对比：上方浅灰为 dashOffset = 0，下方为 dashOffset = 6（SHAPE-26：正值让图案朝起点移动）
const OFFSET = 6
const REF_LINE: Point[] = LINE.map(p => ({ x: p.x, y: 7 }))
const OFF_LINE: Point[] = LINE.map(p => ({ x: p.x, y: 21 }))

// OpenArrow 的具体外形由软件决定（Marker 表）；这里画两条与杆同宽的短线
const head = (() => {
  const end = LINE[1]
  const back = 13
  const spread = 7.5
  return strokeOutline(
    [{ x: end.x - back, y: end.y - spread }, end, { x: end.x - back, y: end.y + spread }],
    W,
    CAP_ROUND,
    JOIN_ROUND,
  )
})()

const ROWS: Row[] = [
  { key: 'solid', d: dashOutline(LINE, W) },
  { key: 'dash', code: 'dashArray: [16, 8]', d: dashOutline(LINE, W, [16, 8], 0, CAP_ROUND) },
  {
    key: 'offset',
    code: `dashOffset: ${OFFSET}`,
    ref: dashOutline(REF_LINE, W, [16, 8], 0, CAP_ROUND),
    d: dashOutline(OFF_LINE, W, [16, 8], OFFSET, CAP_ROUND),
  },
  { key: 'dot', code: 'dashArray: [0, 12]', d: dashOutline(LINE, W, [0, 12], 0, CAP_ROUND) },
  { key: 'dashDot', code: 'dashArray: [16, 8, 0, 8]', d: dashOutline(LINE, W, [16, 8, 0, 8], 0, CAP_ROUND) },
  { key: 'arrow', code: 'endMarker: 1', d: `${dashOutline(LINE, W)} ${head}` },
]

const COPY: Record<Locale, {
  title: string
  desc: string
  label: (name: string, code: string, note: string) => string
  solidCode: string
  rows: Record<RowKey, { name: string, note: string }>
}> = {
  'zh-CN': {
    title: '线型与端头',
    desc: '同一条 Line，描边宽度 w = 4，端帽为缺省的 Round。线型只由 dashArray 表达（SHAPE-7、SHAPE-8）。',
    label: (name, code, note) => `${name}：${code}。${note}`,
    solidCode: 'dashArray 缺省',
    rows: {
      solid: { name: '实线', note: '缺失或为空时是实线' },
      dash: { name: '虚线', note: '圆头让每段两端各多出 w/2，空隙看起来变窄' },
      offset: { name: '偏移', note: `图案朝起点方向移动 ${OFFSET}：第一段只剩 ${16 - OFFSET}，后面的段整体左移（SHAPE-26）。上方浅灰为 dashOffset = 0` },
      dot: { name: '点线', note: '即 {0, 3w}：长度为 0 的段在圆头下画成圆点（NIB-5）' },
      dashDot: { name: '点划线', note: '线段与圆点交替' },
      arrow: { name: '箭头', note: 'OpenArrow，外形由软件决定；只用于 Line、Polyline' },
    },
  },
  'zh-TW': {
    title: '線型與端頭',
    desc: '同一條 Line，描邊寬度 w = 4，端帽為預設的 Round。線型只由 dashArray 表達（SHAPE-7、SHAPE-8）。',
    label: (name, code, note) => `${name}：${code}。${note}`,
    solidCode: 'dashArray 省略',
    rows: {
      solid: { name: '實線', note: '缺少或為空時是實線' },
      dash: { name: '虛線', note: '圓頭讓每段兩端各多出 w/2，間隙看起來變窄' },
      offset: { name: '偏移', note: `圖樣朝起點方向移動 ${OFFSET}：第一段只剩 ${16 - OFFSET}，後面的段整體左移（SHAPE-26）。上方淺灰為 dashOffset = 0` },
      dot: { name: '點線', note: '即 {0, 3w}：長度為 0 的線段在圓頭下畫成圓點（NIB-5）' },
      dashDot: { name: '點劃線', note: '線段與圓點交替' },
      arrow: { name: '箭頭', note: 'OpenArrow，外形由軟體決定；只用於 Line、Polyline' },
    },
  },
  'en-US': {
    title: 'Line patterns and markers',
    desc: 'The same Line with stroke width w = 4 and the default Round cap. Line patterns are expressed only through dashArray (SHAPE-7, SHAPE-8).',
    label: (name, code, note) => `${name}: ${code}. ${note}`,
    solidCode: 'dashArray omitted',
    rows: {
      solid: { name: 'Solid', note: 'Solid when missing or empty' },
      dash: { name: 'Dashed', note: 'Round caps add w/2 to both ends of each dash, so the gaps look narrower' },
      offset: { name: 'Offset', note: `The pattern shifts ${OFFSET} toward the start: the first dash is only ${16 - OFFSET} long and the rest move left (SHAPE-26). The light gray line above is dashOffset = 0` },
      dot: { name: 'Dotted', note: 'That is {0, 3w}: zero-length dashes are drawn as dots under round caps (NIB-5)' },
      dashDot: { name: 'Dash-dot', note: 'Dashes alternate with dots' },
      arrow: { name: 'Arrow', note: 'OpenArrow; its exact shape is up to the app. Line and Polyline only' },
    },
  },
}

const locale = useLocale()
const t = computed(() => COPY[locale.value])
</script>

<template>
  <UInkFigure
    :title="t.title"
    :desc="t.desc"
  >
    <div class="uss">
      <div v-for="row in ROWS" :key="row.key" class="uss-row">
        <div class="uss-label">
          <span class="uss-name">{{ t.rows[row.key].name }}</span>
          <code class="uf-code">{{ row.code ?? t.solidCode }}</code>
          <span class="uss-note">{{ t.rows[row.key].note }}</span>
        </div>
        <svg viewBox="0 0 240 28" role="img" :aria-label="t.label(t.rows[row.key].name, row.code ?? t.solidCode, t.rows[row.key].note)">
          <template v-if="row.ref">
            <!-- 竖虚线标出路径起点 -->
            <path :d="`M${LINE[0].x} 0 V28`" class="uf-art uf-art--thin uf-art--dash" />
            <path :d="row.ref" class="uss-ref" />
          </template>
          <path :d="row.d" class="uf-fill-blue" />
        </svg>
      </div>
    </div>
  </UInkFigure>
</template>

<style scoped>
.uss {
  display: grid;
}

.uss-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 6px;
  padding: 12px 0;
  border-bottom: 1px solid var(--uink-line);
}

.uss-row:first-child {
  padding-top: 0;
}

.uss-row:last-child {
  padding-bottom: 0;
  border-bottom: 0;
}

@container (min-width: 600px) {
  .uss-row {
    grid-template-columns: minmax(0, 0.95fr) minmax(0, 1fr);
    gap: 20px;
    align-items: center;
  }
}

.uss-label {
  display: flex;
  flex-wrap: wrap;
  gap: 2px 8px;
  align-items: baseline;
}

.uss-name {
  color: var(--uink-text);
  font-size: 14px;
  font-weight: 600;
}

.uss-ref {
  fill: var(--uink-text3);
  fill-opacity: 0.35;
}

.uss-note {
  flex-basis: 100%;
  color: var(--uink-text2);
  font-size: 13px;
  line-height: 1.55;
}
</style>
