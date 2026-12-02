<script setup lang="ts">
import { computed } from 'vue'
import type { Locale } from '../../../../i18n/locales'
import { useLocale } from '../../../../i18n/useLocale'
import UInkFigure from '../UInkFigure.vue'
import { nibSize, num, polylinePath, sweepPath, type InkPoint, type Nib } from '../geometry'

// 同一条路径、同一个 width，只换笔尖：横、斜、竖三段，方便看出 Fixed 矩形不随书写方向转动
const WIDTH = 24
const PATH: InkPoint[] = [
  { x: 24, y: 84, width: WIDTH },
  { x: 80, y: 84, width: WIDTH },
  { x: 126, y: 36, width: WIDTH },
  { x: 126, y: 92, width: WIDTH },
  { x: 160, y: 92, width: WIDTH },
]

type ItemKey = 'circle' | 'hl' | 'rect' | 'square'

interface Item {
  key: ItemKey
  nib?: Nib
  fill: string
  fields: string[]
}

// 取值见 common/nib.md「Inkeys 的取值」；矩形笔尖缺少 cap 时按 Butt（NIB-3）
const ITEMS: Item[] = [
  { key: 'circle', fill: 'uf-fill-blue', fields: ['shape: 0', 'cap: Round'] },
  { key: 'hl', nib: { shape: 1, aspect: 0.125, orientation: 0 }, fill: 'uf-fill-yellow unb-hl', fields: ['aspect: 0.125', 'Butt'] },
  { key: 'rect', nib: { shape: 1, aspect: 2 / 3, orientation: 0 }, fill: 'uf-fill-eraser', fields: ['aspect: 2/3', 'Butt'] },
  { key: 'square', nib: { shape: 1, aspect: 1, orientation: 0 }, fill: 'uf-fill-eraser', fields: ['aspect: 1', 'Butt'] },
]

const COPY: Record<Locale, {
  title: string
  desc: (w: number) => string
  diameter: (w: number) => string
  nib: (dims: string) => string
  label: (pen: string, name: string, dims: string) => string
  items: Record<ItemKey, { name: string, pen: string }>
}> = {
  'zh-CN': {
    title: '四种笔尖',
    desc: w => `同一条路径、同一个 width = ${w}，换用不同的笔尖。Fixed 矩形不随书写方向转动，所以荧光笔写横线粗、写竖线细。`,
    diameter: w => `直径 ${w}`,
    nib: dims => `笔尖 ${dims}`,
    label: (pen, name, dims) => `${pen}：${name}笔尖（${dims}）沿同一路径扫过的形状`,
    items: {
      circle: { name: '圆形', pen: '普通笔' },
      hl: { name: '1:8 竖直矩形', pen: '荧光笔' },
      rect: { name: '2:3 矩形', pen: '矩形橡皮' },
      square: { name: '1:1 方形', pen: '方形橡皮' },
    },
  },
  'zh-TW': {
    title: '四種筆尖',
    desc: w => `同一條路徑、同一個 width = ${w}，換用不同的筆尖。Fixed 矩形不隨書寫方向轉動，所以螢光筆寫橫線粗、寫豎線細。`,
    diameter: w => `直徑 ${w}`,
    nib: dims => `筆尖 ${dims}`,
    label: (pen, name, dims) => `${pen}：${name}筆尖（${dims}）沿同一路徑掃過的形狀`,
    items: {
      circle: { name: '圓形', pen: '一般筆' },
      hl: { name: '1:8 直立矩形', pen: '螢光筆' },
      rect: { name: '2:3 矩形', pen: '矩形橡皮擦' },
      square: { name: '1:1 方形', pen: '方形橡皮擦' },
    },
  },
  'en-US': {
    title: 'Four nibs',
    desc: w => `The same path with the same width = ${w}, drawn with different nibs. A Fixed rectangle does not turn with the writing direction, so the highlighter draws thick horizontal lines and thin vertical ones.`,
    diameter: w => `diameter ${w}`,
    nib: dims => `Nib ${dims}`,
    label: (pen, name, dims) => `${pen}: shape swept by a ${name} nib (${dims}) along the same path`,
    items: {
      circle: { name: 'Circle', pen: 'Pen' },
      hl: { name: '1:8 upright rectangle', pen: 'Highlighter' },
      rect: { name: '2:3 rectangle', pen: 'Rectangular eraser' },
      square: { name: '1:1 square', pen: 'Square eraser' },
    },
  },
}

const locale = useLocale()
const t = computed(() => COPY[locale.value])

const CENTER = polylinePath(PATH)

const PANELS = ITEMS.map(item => {
  const size = nibSize(WIDTH, item.nib)
  const start = PATH[0]
  // 起点处画出笔尖本身的轮廓
  const footprint = size.shape === 'circle'
    ? { circle: true, x: start.x, y: start.y, r: size.width / 2 }
    : { circle: false, x: start.x - size.width / 2, y: start.y - size.height / 2, w: size.width, h: size.height }
  // 圆形笔尖的尺寸文字随语言变化，在模板里由 dims() 生成
  const rect = size.shape === 'circle' ? '' : `${num(size.width)} × ${num(size.height)}`
  return { ...item, d: sweepPath(PATH, item.nib), footprint, rect }
})

const dims = (p: typeof PANELS[number]) => p.footprint.circle ? t.value.diameter(WIDTH) : p.rect
</script>

<template>
  <UInkFigure
    :title="t.title"
    :desc="t.desc(WIDTH)"
  >
    <div class="unb">
      <figure v-for="p in PANELS" :key="p.key" class="uf-panel">
        <svg viewBox="0 0 184 124" role="img" :aria-label="t.label(t.items[p.key].pen, t.items[p.key].name, dims(p))">
          <path :d="p.d" :class="p.fill" fill-rule="nonzero" />
          <path :d="CENTER" class="uf-art uf-art--thin uf-art--dash" />
          <circle v-if="p.footprint.circle" :cx="p.footprint.x" :cy="p.footprint.y" :r="p.footprint.r" class="unb-nib" />
          <rect v-else :x="p.footprint.x" :y="p.footprint.y" :width="p.footprint.w" :height="p.footprint.h" class="unb-nib" />
        </svg>
        <figcaption class="uf-panel__cap">
          <span class="uf-panel__name">{{ t.items[p.key].pen }} · {{ t.items[p.key].name }}</span>
          <span class="unb-fields">
            <code v-for="f in p.fields" :key="f" class="uf-code">{{ f }}</code>
          </span>
          <span class="unb-dims">{{ t.nib(dims(p)) }}</span>
        </figcaption>
      </figure>
    </div>
  </UInkFigure>
</template>

<style scoped>
.unb {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px 16px;
}

@container (min-width: 600px) {
  .unb {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

.unb-hl {
  fill-opacity: 0.6;
}

.unb-nib {
  fill: none;
  stroke: var(--uink-text);
  stroke-width: 1.2;
}

/* 主题会给 figure 内的 figcaption 加居中与字号，这里还原 */
.uink-fig .uf-panel .uf-panel__cap {
  display: grid;
  gap: 4px;
  justify-items: center;
  margin: 0;
  font-size: 13px;
}

.unb-fields {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  justify-content: center;
}

.unb-dims {
  font-size: 12.5px;
}
</style>
