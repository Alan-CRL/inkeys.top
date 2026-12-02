<script setup lang="ts">
import { computed } from 'vue'
import type { Locale } from '../../../../i18n/locales'
import { useLocale } from '../../../../i18n/useLocale'
import UInkFigure from '../UInkFigure.vue'
import { nibSize, num, type Nib } from '../geometry'

// 四种笔尖取同一个 width = 24（common/nib.md「笔尖尺寸」），图中按 3 倍绘制
const W = 24
const K = 3
const CX = 74
const CY = 60

type ItemKey = 'circle' | 'hl' | 'rect' | 'square'

interface Item {
  key: ItemKey
  nib?: Nib
}

// 矩形笔尖：width 就是高度 H，W = aspect × H（D20）
const ITEMS: Item[] = [
  { key: 'circle' },
  { key: 'hl', nib: { shape: 1, aspect: 0.125 } },
  { key: 'rect', nib: { shape: 1, aspect: 2 / 3 } },
  { key: 'square', nib: { shape: 1, aspect: 1 } },
]

const COPY: Record<Locale, {
  title: string
  desc: (w: number) => string
  label: (pen: string, name: string, value: string) => string
  formula: { circle: string, rect: string }
  diameter: (w: number) => string
  items: Record<ItemKey, { name: string, pen: string }>
}> = {
  'zh-CN': {
    title: '笔尖尺寸',
    desc: w => `四种笔尖都取 w = ${w}。圆形笔尖 w 是直径；矩形笔尖 w 是高度 H，宽度 W 由 aspect（a = 宽 ÷ 高）算出。`,
    label: (pen, name, value) => `${pen}，${name}：${value}`,
    formula: { circle: '直径 = w', rect: 'H = w，W = a × H' },
    diameter: w => `直径 = ${w}`,
    items: {
      circle: { name: '圆形', pen: '普通笔' },
      hl: { name: '矩形 1:8', pen: '荧光笔' },
      rect: { name: '矩形 2:3', pen: '矩形橡皮' },
      square: { name: '方形 1:1', pen: '方形橡皮' },
    },
  },
  'zh-TW': {
    title: '筆尖尺寸',
    desc: w => `四種筆尖都取 w = ${w}。圓形筆尖 w 是直徑；矩形筆尖 w 是高度 H，寬度 W 由 aspect（a = 寬 ÷ 高）算出。`,
    label: (pen, name, value) => `${pen}，${name}：${value}`,
    formula: { circle: '直徑 = w', rect: 'H = w，W = a × H' },
    diameter: w => `直徑 = ${w}`,
    items: {
      circle: { name: '圓形', pen: '一般筆' },
      hl: { name: '矩形 1:8', pen: '螢光筆' },
      rect: { name: '矩形 2:3', pen: '矩形橡皮擦' },
      square: { name: '方形 1:1', pen: '方形橡皮擦' },
    },
  },
  'en-US': {
    title: 'Nib size',
    desc: w => `All four nibs use w = ${w}. For a circular nib, w is the diameter; for a rectangular nib, w is the height H, and the width W follows from aspect (a = width ÷ height).`,
    label: (pen, name, value) => `${pen}, ${name}: ${value}`,
    formula: { circle: 'diameter = w', rect: 'H = w, W = a × H' },
    diameter: w => `diameter = ${w}`,
    items: {
      circle: { name: 'Circle', pen: 'Pen' },
      hl: { name: 'Rectangle 1:8', pen: 'Highlighter' },
      rect: { name: 'Rectangle 2:3', pen: 'Rectangular eraser' },
      square: { name: 'Square 1:1', pen: 'Square eraser' },
    },
  },
}

const locale = useLocale()
const t = computed(() => COPY[locale.value])

const PANELS = ITEMS.map(item => {
  const s = nibSize(W, item.nib)
  const w = s.width * K
  const h = s.height * K
  const x = CX - w / 2
  const y = CY - h / 2
  // 圆形笔尖的读数随语言变化，在模板里由 value() 生成
  const rect = s.shape === 'circle' ? '' : `W × H = ${num(s.width)} × ${num(s.height)}`
  return { ...item, circle: s.shape === 'circle', x, y, w, h, right: CX + w / 2 + 8, bottom: CY + h / 2 + 8, rect }
})

const value = (p: typeof PANELS[number]) => p.circle ? t.value.diameter(W) : p.rect
</script>

<template>
  <UInkFigure
    :title="t.title"
    :desc="t.desc(W)"
  >
    <div class="unz">
      <figure v-for="p in PANELS" :key="p.key" class="uf-panel">
        <svg viewBox="0 0 148 136" role="img" :aria-label="t.label(t.items[p.key].pen, t.items[p.key].name, value(p))">
          <circle v-if="p.circle" :cx="CX" :cy="CY" :r="(W / 2) * K" class="unz-nib" />
          <rect v-else :x="p.x" :y="p.y" :width="p.w" :height="p.h" class="unz-nib" />

          <!-- 尺寸线：圆标直径 w；矩形标 W（下方）与 H（右侧） -->
          <template v-if="p.circle">
            <path :d="`M${CX - (W / 2) * K} ${CY} H${CX + (W / 2) * K}`" class="uf-art uf-art--thin" />
            <text :x="CX" :y="CY - 6" class="uf-text uf-mono unz-label" text-anchor="middle">w</text>
          </template>
          <template v-else>
            <path :d="`M${num(p.x)} ${num(p.bottom)} H${num(p.x + p.w)} M${num(p.x)} ${num(p.bottom - 4)} v8 M${num(p.x + p.w)} ${num(p.bottom - 4)} v8`" class="uf-art uf-art--thin" />
            <text :x="CX" :y="p.bottom + 17" class="uf-text uf-mono unz-label" text-anchor="middle">W</text>
            <path :d="`M${num(p.right)} ${num(p.y)} V${num(p.y + p.h)} M${num(p.right - 4)} ${num(p.y)} h8 M${num(p.right - 4)} ${num(p.y + p.h)} h8`" class="uf-art uf-art--thin" />
            <text :x="p.right + 7" :y="CY + 5" class="uf-text uf-mono unz-label">H</text>
          </template>
        </svg>
        <figcaption class="uf-panel__cap">
          <span class="uf-panel__name">{{ t.items[p.key].pen }} · {{ t.items[p.key].name }}</span>
          <span>{{ p.circle ? t.formula.circle : t.formula.rect }}</span>
          <span class="unz-value">{{ value(p) }}</span>
        </figcaption>
      </figure>
    </div>
  </UInkFigure>
</template>

<style scoped>
.unz {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px 16px;
}

@container (min-width: 600px) {
  .unz {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

.unz-nib {
  fill: var(--uink-text3);
  fill-opacity: 0.18;
  stroke: var(--uink-text);
  stroke-width: 1.5;
}

.unz-label {
  fill: var(--uink-text);
  font-size: 14px;
}

/* 主题会给 figure 内的 figcaption 加居中与字号，这里还原 */
.uink-fig .uf-panel .uf-panel__cap {
  display: grid;
  gap: 3px;
  justify-items: center;
  margin: 0;
  font-size: 13px;
}

.unz-value {
  color: var(--uink-text);
  font-family: var(--vp-font-family-mono, ui-monospace, Consolas, monospace);
  font-size: 12.5px;
}
</style>
