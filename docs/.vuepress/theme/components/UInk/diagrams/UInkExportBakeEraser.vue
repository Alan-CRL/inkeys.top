<script setup lang="ts">
import { computed } from 'vue'
import type { Locale } from '../../../../i18n/locales'
import { useLocale } from '../../../../i18n/useLocale'
import UInkFigure from '../UInkFigure.vue'
import { polylinePath, sweepPath, type InkPoint } from '../geometry'

// 笔迹 A：圆形笔尖、width = 8 的一条波浪线
const WIDTH = 8
const R = WIDTH / 2
const A: InkPoint[] = []
for (let x = 20; x <= 220; x += 4) A.push({ x, y: 60 + 18 * Math.sin(((x - 20) / 200) * 2 * Math.PI), width: WIDTH })

// 方形橡皮：1:1 笔尖，width = 24 → 24 × 24，竖直擦过，扫过 x ∈ [108, 132]
const ERASE_X = 120
const ERASE_W = 24
const ERASE = sweepPath(
  [{ x: ERASE_X, y: 16, width: ERASE_W }, { x: ERASE_X, y: 104, width: ERASE_W }],
  { shape: 1, aspect: 1, orientation: 0 },
)

// 按 x 截取中心线（线性插值求交点）
const clipX = (pts: InkPoint[], keep: (x: number) => boolean, edge: number): InkPoint[] => {
  const out: InkPoint[] = []
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i]
    const q = pts[i - 1]
    if (q && keep(p.x) !== keep(q.x)) {
      const t = (edge - q.x) / (p.x - q.x)
      out.push({ x: edge, y: q.y + (p.y - q.y) * t, width: WIDTH })
    }
    if (keep(p.x)) out.push(p)
  }
  return out
}

// 烘焙：剩余片段的圆头正好止于橡皮区域的边缘，所以中心线再向外让出半个笔宽
const LEFT_EDGE = ERASE_X - ERASE_W / 2 - R
const RIGHT_EDGE = ERASE_X + ERASE_W / 2 + R
const A1 = clipX(A, x => x <= LEFT_EDGE, LEFT_EDGE)
const A2 = clipX(A, x => x >= RIGHT_EDGE, RIGHT_EDGE)

// 宽度一致的圆形笔尖扫过的区域，就是同宽、圆头圆角的描边，直接用描边绘制
const WHOLE = polylinePath(A)
const PIECES = [polylinePath(A1), polylinePath(A2)]

const BEFORE = [
  { id: 'a', field: 'inkType 1', ink: 'blue', undo: 'undoId 0' },
  { id: 'erase', field: 'inkType 0', ink: 'eraser', undo: 'undoId 1' },
] as const
const AFTER = [
  { id: 'a1', field: 'inkType 1', ink: 'blue', undo: 'undoId 0' },
  { id: 'a2', field: 'inkType 1', ink: 'blue', undo: 'undoId 0' },
] as const

type ChipId = 'a' | 'erase' | 'a1' | 'a2'

// afterCap 拆成两段，中间插入 <code>undoId</code>
const COPY: Record<Locale, {
  title: string
  desc: string
  names: Record<ChipId, string>
  beforeAria: string
  beforeName: string
  beforeCap: string
  beforeStream: string
  bake: string
  afterAria: string
  afterName: string
  afterCap: [string, string]
  afterStream: string
}> = {
  'zh-CN': {
    title: '导出时烘焙橡皮',
    desc: '导出给不支持 Erase 的软件时，把擦除结果写进笔迹本身：被擦断的笔迹拆成两段完整的 Ink，再删除 Erase Ink。',
    names: { a: '笔迹 A', erase: 'Erase', a1: '片段 A₁', a2: '片段 A₂' },
    beforeAria: '烘焙前：文件中是一条完整的蓝色笔迹 A，加上一条竖直擦过它的 Erase Ink（灰色区域）',
    beforeName: '烘焙前',
    beforeCap: '一条完整笔迹，加一条 Erase Ink',
    beforeStream: '烘焙前的对象流',
    bake: '烘焙',
    afterAria: '烘焙后：蓝色笔迹在原来被擦的地方断开，成为两段独立的笔迹 A₁、A₂，Erase Ink 已删除',
    afterName: '烘焙后',
    afterCap: ['两段完整笔迹，共享原来的 ', ''],
    afterStream: '烘焙后的对象流',
  },
  'zh-TW': {
    title: '匯出時烘焙橡皮擦',
    desc: '匯出給不支援 Erase 的軟體時，把擦除結果寫進筆跡本身：被擦斷的筆跡拆成兩段完整的 Ink，再刪除 Erase Ink。',
    names: { a: '筆跡 A', erase: 'Erase', a1: '片段 A₁', a2: '片段 A₂' },
    beforeAria: '烘焙前：檔案中是一條完整的藍色筆跡 A，加上一條垂直擦過它的 Erase Ink（灰色區域）',
    beforeName: '烘焙前',
    beforeCap: '一條完整筆跡，加一條 Erase Ink',
    beforeStream: '烘焙前的物件串流',
    bake: '烘焙',
    afterAria: '烘焙後：藍色筆跡在原本被擦的地方斷開，成為兩段獨立的筆跡 A₁、A₂，Erase Ink 已刪除',
    afterName: '烘焙後',
    afterCap: ['兩段完整筆跡，共用原本的 ', ''],
    afterStream: '烘焙後的物件串流',
  },
  'en-US': {
    title: 'Baking the eraser on export',
    desc: 'When exporting for apps that do not support Erase, the erase result is written into the strokes themselves: the broken stroke is split into two complete Inks, and the Erase Ink is removed.',
    names: { a: 'Stroke A', erase: 'Erase', a1: 'Piece A₁', a2: 'Piece A₂' },
    beforeAria: 'Before baking: the file holds one complete blue stroke A plus an Erase Ink sweeping vertically across it (gray area)',
    beforeName: 'Before baking',
    beforeCap: 'One complete stroke plus one Erase Ink',
    beforeStream: 'Object stream before baking',
    bake: 'Bake',
    afterAria: 'After baking: the blue stroke is broken where it was erased, becoming two separate strokes A₁ and A₂; the Erase Ink is removed',
    afterName: 'After baking',
    afterCap: ['Two complete strokes sharing the original ', ''],
    afterStream: 'Object stream after baking',
  },
}

const locale = useLocale()
const t = computed(() => COPY[locale.value])
</script>

<template>
  <UInkFigure :title="t.title" :desc="t.desc">
    <div class="ueb">
      <div class="uf-panel">
        <svg viewBox="0 0 240 120" role="img" :aria-label="t.beforeAria">
          <path :d="WHOLE" class="ueb-ink uf-stroke-blue" :stroke-width="WIDTH" />
          <path :d="ERASE" class="uf-fill-eraser" fill-rule="nonzero" />
        </svg>
        <p class="uf-panel__cap">
          <span class="uf-panel__name">{{ t.beforeName }}</span>
          <span>{{ t.beforeCap }}</span>
        </p>
        <ol class="ueb-stream" :aria-label="t.beforeStream">
          <li v-for="c in BEFORE" :key="c.id" class="ueb-chip" :data-ink="c.ink">
            <span class="ueb-chip__name">{{ t.names[c.id] }}</span>
            <code class="uf-code">{{ c.field }}</code>
            <code class="uf-code">{{ c.undo }}</code>
          </li>
        </ol>
      </div>

      <div class="ueb-arrow" aria-hidden="true">
        <span class="ueb-arrow__sign">→</span>
        <span>{{ t.bake }}</span>
      </div>

      <div class="uf-panel">
        <svg viewBox="0 0 240 120" role="img" :aria-label="t.afterAria">
          <path v-for="(d, i) in PIECES" :key="i" :d="d" class="ueb-ink uf-stroke-blue" :stroke-width="WIDTH" />
          <!-- 原来橡皮的位置，只作对照 -->
          <rect :x="ERASE_X - ERASE_W / 2" y="4" :width="ERASE_W" height="112" class="uf-art uf-art--thin uf-art--dash" />
        </svg>
        <p class="uf-panel__cap">
          <span class="uf-panel__name">{{ t.afterName }}</span>
          <span>{{ t.afterCap[0] }}<code class="uf-code">undoId</code>{{ t.afterCap[1] }}</span>
        </p>
        <ol class="ueb-stream" :aria-label="t.afterStream">
          <li v-for="c in AFTER" :key="c.id" class="ueb-chip" :data-ink="c.ink">
            <span class="ueb-chip__name">{{ t.names[c.id] }}</span>
            <code class="uf-code">{{ c.field }}</code>
            <code class="uf-code">{{ c.undo }}</code>
          </li>
        </ol>
      </div>
    </div>
  </UInkFigure>
</template>

<style scoped>
.ueb {
  display: grid;
  gap: 16px;
}

@container (min-width: 600px) {
  .ueb {
    grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
    align-items: start;
  }

  .ueb-arrow {
    flex-direction: column;
    padding-top: 44px;
  }
}

.ueb svg {
  border: 1px solid var(--uink-line);
  border-radius: 10px;
  background: var(--uink-paper);
}

.ueb-ink {
  fill: none;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.ueb-arrow {
  display: flex;
  gap: 4px 8px;
  align-items: center;
  justify-content: center;
  color: var(--uink-text2);
  font-size: 13px;
}

.ueb-arrow__sign {
  color: var(--uink-text3);
  font-size: 20px;
  line-height: 1;
}

/* 窄屏上下排列时箭头朝下 */
@container (max-width: 599px) {
  .ueb-arrow__sign {
    transform: rotate(90deg);
  }
}

/* 还原主题给段落加的外边距 */
.uink-fig .uf-panel .uf-panel__cap {
  display: grid;
  gap: 3px;
  margin: 0;
  font-size: 13px;
  text-align: left;
}

.ueb-stream {
  display: grid;
  gap: 6px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.uink-fig .ueb-chip {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 8px;
  align-items: center;
  margin: 0;
  padding: 6px 10px 6px 13px;
  border: 1px solid var(--uink-line);
  border-radius: 10px;
  background:
    linear-gradient(var(--ueb-ink, transparent), var(--ueb-ink, transparent)) left / 4px 100% no-repeat,
    var(--uink-paper);
}

.ueb-chip[data-ink='blue'] { --ueb-ink: var(--uink-ink-blue); }

/* 橡皮不是墨迹：灰色虚线边框 */
.uink-fig .ueb-chip[data-ink='eraser'] {
  border: 1.5px dashed var(--uink-text3);
  background: var(--uink-surface);
}

.ueb-chip__name {
  min-width: 4.5em;
  color: var(--uink-text);
  font-size: 14px;
  font-weight: 600;
}
</style>
