<script setup lang="ts">
import { computed } from 'vue'
import type { Locale } from '../../../../i18n/locales'
import { useLocale } from '../../../../i18n/useLocale'
import UInkFigure from '../UInkFigure.vue'

// 页面尺寸与图案间距（CANVAS-9：间距、线色由软件决定，这里取 16）
const PW = 160
const PH = 104
const GAP = 16

const DOTS: { x: number, y: number }[] = []
for (let y = GAP; y < PH; y += GAP) {
  for (let x = GAP; x < PW; x += GAP) DOTS.push({ x, y })
}

let grid = ''
for (let x = GAP; x < PW; x += GAP) grid += `M${x} 0 V${PH} `
for (let y = GAP; y < PH; y += GAP) grid += `M0 ${y} H${PW} `
const GRID = grid.trim()

// 三张图共用的页面内容：一行手写字和一条红色下划线
const WORD = 'M28 54 C32 36 42 36 43 50 C44 64 54 64 57 48 C60 34 70 36 70 50 C70 64 82 64 86 48 C89 38 98 40 100 52 C102 64 112 62 118 50 C122 42 130 42 132 52'
const UNDERLINE = 'M30 74 C62 70 96 72 134 68'

const PATTERNS = [
  { value: 0, name: 'Blank' },
  { value: 1, name: 'Dots' },
  { value: 2, name: 'Grid' },
] as const

// labels 按 PATTERNS 的顺序排列
const COPY: Record<Locale, {
  title: string
  desc: string
  labels: [string, string, string]
  aria: (value: number, name: string, label: string) => string
}> = {
  'zh-CN': {
    title: '页面背景图案',
    desc: '同一页内容换用三种 pattern。背景颜色由 background.color 决定；点阵与方格的间距、线色由软件决定，不认识的取值按 Blank 显示（CANVAS-9）。',
    labels: ['空白（缺省）', '点阵', '方格'],
    aria: (value, name, label) => `pattern ${value}（${name}，${label}）的页面`,
  },
  'zh-TW': {
    title: '頁面背景圖案',
    desc: '同一頁內容換用三種 pattern。背景顏色由 background.color 決定；點陣與方格的間距、線條顏色由軟體決定，無法辨識的值按 Blank 顯示（CANVAS-9）。',
    labels: ['空白（預設）', '點陣', '方格'],
    aria: (value, name, label) => `pattern ${value}（${name}，${label}）的頁面`,
  },
  'en-US': {
    title: 'Page background patterns',
    desc: 'The same page with three patterns. The background color comes from background.color; dot and grid spacing and line color are up to the app, and unknown values are shown as Blank (CANVAS-9).',
    labels: ['Blank (default)', 'Dots', 'Grid'],
    aria: (value, name, label) => `Page with pattern ${value} (${name}, ${label})`,
  },
}

const locale = useLocale()
const t = computed(() => COPY[locale.value])
</script>

<template>
  <UInkFigure :title="t.title" :desc="t.desc">
    <div class="ubp">
      <figure v-for="(p, pi) in PATTERNS" :key="p.value" class="uf-panel">
        <svg :viewBox="`0 0 ${PW} ${PH}`" role="img" :aria-label="t.aria(p.value, p.name, t.labels[pi])">
          <rect x="0" y="0" :width="PW" :height="PH" class="ubp-page" />
          <template v-if="p.value === 1">
            <circle v-for="(d, i) in DOTS" :key="i" :cx="d.x" :cy="d.y" r="1.4" class="ubp-dot" />
          </template>
          <path v-else-if="p.value === 2" :d="GRID" class="ubp-grid" />
          <path :d="WORD" class="ubp-ink uf-stroke-blue" />
          <path :d="UNDERLINE" class="ubp-ink uf-stroke-red" />
        </svg>
        <figcaption class="uf-panel__cap">
          <span class="uf-panel__name">{{ p.name }}</span>
          <span>{{ t.labels[pi] }}</span>
          <code class="uf-code">pattern: {{ p.value }}</code>
        </figcaption>
      </figure>
    </div>
  </UInkFigure>
</template>

<style scoped>
.ubp {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px 12px;
}

.ubp svg {
  overflow: hidden;
  border-radius: 8px;
}

.ubp-page {
  fill: var(--uink-paper);
  stroke: var(--uink-line);
  stroke-width: 2;
}

.ubp-dot {
  fill: var(--uink-stroke);
}

.ubp-grid {
  fill: none;
  stroke: var(--uink-stroke);
  stroke-opacity: 0.45;
  stroke-width: 1;
  vector-effect: non-scaling-stroke;
}

.ubp-ink {
  fill: none;
  stroke-width: 3.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}

/* 主题会给 figure 内的 figcaption 加居中与字号，这里还原 */
.uink-fig .uf-panel .uf-panel__cap {
  display: grid;
  gap: 3px;
  justify-items: center;
  margin: 0;
  font-size: 13px;
}
</style>
