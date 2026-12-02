<script setup lang="ts">
import { computed } from 'vue'
import type { Locale } from '../../../../i18n/locales'
import { useLocale } from '../../../../i18n/useLocale'
import UInkFigure from '../UInkFigure.vue'
import {
  CAP_BUTT,
  CAP_ROUND,
  CAP_SQUARE,
  JOIN_BEVEL,
  JOIN_MITER,
  JOIN_ROUND,
  polylinePath,
  strokeOutline,
  type Point,
} from '../geometry'

const CAP_W = 28
const CAP_LINE: Point[] = [{ x: 46, y: 48 }, { x: 114, y: 48 }]
const JOIN_W = 22
const JOIN_LINE: Point[] = [{ x: 30, y: 76 }, { x: 80, y: 30 }, { x: 130, y: 76 }]

const CAPS = ([
  { value: CAP_ROUND, name: 'Round' },
  { value: CAP_SQUARE, name: 'Square' },
  { value: CAP_BUTT, name: 'Butt' },
] as const).map(c => ({ ...c, d: strokeOutline(CAP_LINE, CAP_W, c.value) }))

// 拐角只用于 Shape 描边；端帽用 Butt，让图中只看到拐角的差别
const JOINS = ([
  { value: JOIN_ROUND, name: 'Round' },
  { value: JOIN_MITER, name: 'Miter' },
  { value: JOIN_BEVEL, name: 'Bevel' },
] as const).map(j => ({ ...j, d: strokeOutline(JOIN_LINE, JOIN_W, CAP_BUTT, j.value) }))

const CAP_CENTER = polylinePath(CAP_LINE)
const JOIN_CENTER = polylinePath(JOIN_LINE)

// 说明文字按取值名查找（name 是规范里的固定取值，不随语言变化）
const COPY: Record<Locale, {
  title: string
  desc: string
  capHead: string
  joinHead: string
  caps: Record<typeof CAPS[number]['name'], string>
  joins: Record<typeof JOINS[number]['name'], string>
  capAria: (value: number, name: string, text: string) => string
  joinAria: (value: number, name: string, text: string) => string
}> = {
  'zh-CN': {
    title: '端帽与拐角',
    desc: '蓝色是描边覆盖的区域，虚线是中心线，竖虚线标出端点的位置。缺省时端帽与拐角都是 Round（NIB-3、NIB-4）；Ink 的端帽只对圆形笔尖有效。Miter 拐角应按限值 4 绘制：尖角长度超过描边宽度的 4 倍时按 Bevel 绘制；采用其他限值不算错误（SHAPE-10）。',
    capHead: '端帽',
    joinHead: '拐角（只用于 Shape 描边）',
    caps: { Round: '端点处加半圆', Square: '向外延伸半个宽度', Butt: '在端点处截止' },
    joins: { Round: '圆角', Miter: '尖角', Bevel: '斜切角' },
    capAria: (value, name, text) => `端帽 ${value} ${name}：${text}`,
    joinAria: (value, name, text) => `拐角 ${value} ${name}：${text}`,
  },
  'zh-TW': {
    title: '端帽與轉角',
    desc: '藍色是描邊覆蓋的區域，虛線是中心線，垂直虛線標出端點的位置。未指定時端帽與轉角都是 Round（NIB-3、NIB-4）；Ink 的端帽只對圓形筆尖有效。Miter 轉角應按限值 4 繪製：尖角長度超過描邊寬度的 4 倍時按 Bevel 繪製；採用其他限值不算錯誤（SHAPE-10）。',
    capHead: '端帽',
    joinHead: '轉角（只用於 Shape 描邊）',
    caps: { Round: '端點處加半圓', Square: '向外延伸半個寬度', Butt: '在端點處截止' },
    joins: { Round: '圓角', Miter: '尖角', Bevel: '斜角' },
    capAria: (value, name, text) => `端帽 ${value} ${name}：${text}`,
    joinAria: (value, name, text) => `轉角 ${value} ${name}：${text}`,
  },
  'en-US': {
    title: 'Caps and joins',
    desc: 'Blue is the area covered by the stroke, the dashed line is the center line, and the vertical dashed lines mark the endpoints. Caps and joins default to Round (NIB-3, NIB-4); an Ink cap applies to circle nibs only. Miter joins should use a limit of 4: when the miter length exceeds 4 times the stroke width, the join is drawn as Bevel; using another limit is not an error (SHAPE-10).',
    capHead: 'cap',
    joinHead: 'join (Shape strokes only)',
    caps: { Round: 'Adds a half circle at the end', Square: 'Extends half the width past the end', Butt: 'Stops at the endpoint' },
    joins: { Round: 'Rounded corner', Miter: 'Sharp corner', Bevel: 'Beveled corner' },
    capAria: (value, name, text) => `Cap ${value} ${name}: ${text}`,
    joinAria: (value, name, text) => `Join ${value} ${name}: ${text}`,
  },
}

const locale = useLocale()
const t = computed(() => COPY[locale.value])
</script>

<template>
  <UInkFigure :title="t.title" :desc="t.desc">
    <div class="ucj">
      <div class="ucj-group">
        <div class="ucj-head"><code class="uf-code">cap</code> / <code class="uf-code">lineCap</code> {{ t.capHead }}</div>
        <div class="ucj-grid">
          <figure v-for="c in CAPS" :key="c.name" class="uf-panel">
            <svg viewBox="0 0 160 96" role="img" :aria-label="t.capAria(c.value, c.name, t.caps[c.name])">
              <path :d="c.d" class="uf-fill-blue ucj-ink" />
              <path :d="`M${CAP_LINE[0].x} 14 V82 M${CAP_LINE[1].x} 14 V82`" class="uf-art uf-art--thin uf-art--dash" />
              <path :d="CAP_CENTER" class="ucj-center" />
              <circle v-for="(p, i) in CAP_LINE" :key="i" :cx="p.x" :cy="p.y" r="2.6" class="ucj-dot" />
            </svg>
            <figcaption class="uf-panel__cap">
              <span class="uf-panel__name"><code class="uf-code">{{ c.value }}</code> {{ c.name }}</span>
              <span>{{ t.caps[c.name] }}</span>
            </figcaption>
          </figure>
        </div>
      </div>

      <div class="ucj-group">
        <div class="ucj-head"><code class="uf-code">lineJoin</code> {{ t.joinHead }}</div>
        <div class="ucj-grid">
          <figure v-for="j in JOINS" :key="j.name" class="uf-panel">
            <svg viewBox="0 0 160 96" role="img" :aria-label="t.joinAria(j.value, j.name, t.joins[j.name])">
              <path :d="j.d" class="uf-fill-blue ucj-ink" />
              <path :d="JOIN_CENTER" class="ucj-center" />
              <circle :cx="JOIN_LINE[1].x" :cy="JOIN_LINE[1].y" r="2.6" class="ucj-dot" />
            </svg>
            <figcaption class="uf-panel__cap">
              <span class="uf-panel__name"><code class="uf-code">{{ j.value }}</code> {{ j.name }}</span>
              <span>{{ t.joins[j.name] }}</span>
            </figcaption>
          </figure>
        </div>
      </div>
    </div>
  </UInkFigure>
</template>

<style scoped>
.ucj {
  display: grid;
  gap: 24px;
}

.ucj-group {
  display: grid;
  gap: 12px;
}

.ucj-head {
  color: var(--uink-text);
  font-size: 14px;
  font-weight: 600;
}

.ucj-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px 12px;
}

.ucj-ink {
  fill-opacity: 0.8;
}

.ucj-center {
  fill: none;
  stroke: var(--uink-paper);
  stroke-width: 1.2;
  stroke-dasharray: 3 3;
}

.ucj-dot {
  fill: var(--uink-paper);
  stroke: var(--uink-text);
  stroke-width: 1.2;
}

.uink-fig .uf-panel .uf-panel__cap {
  display: grid;
  gap: 2px;
  justify-items: center;
  margin: 0;
  font-size: 13px;
}
</style>
