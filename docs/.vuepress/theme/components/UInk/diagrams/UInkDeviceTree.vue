<script setup lang="ts">
import { computed } from 'vue'
import type { Locale } from '../../../../i18n/locales'
import { useLocale } from '../../../../i18n/useLocale'
import UInkFigure from '../UInkFigure.vue'

type DevKey = 'd1' | 'd2' | 'w1'

// 名称与说明按 key 从 COPY 取；parentDeviceGuid 的取值是被引用 Device 的 key
interface Dev {
  key: DevKey
  kind: string
  type: number
  fields: [string, string][]
}

// 与 device.md、file/main.md 的示例一致：主显示器 3840 × 2160，第二台 1920 × 1080 紧挨在右侧，板中板在主显示器上
const DEVICES: Dev[] = [
  {
    key: 'd1',
    kind: 'Display',
    type: 0,
    fields: [['x', '0'], ['y', '0'], ['width', '3840'], ['height', '2160']],
  },
  {
    key: 'd2',
    kind: 'Display',
    type: 0,
    fields: [['x', '3840'], ['y', '0'], ['width', '1920'], ['height', '1080']],
  },
  {
    key: 'w1',
    kind: 'Window',
    type: 1,
    fields: [['parentDeviceGuid', 'd1'], ['x', '120.0'], ['y', '80.0'], ['width', '1280.0'], ['height', '720.0'], ['zIndex', '10']],
  },
]

// 图中按 1 : 20 缩小；OX / OY 是虚拟桌面原点在图中的位置
const S = 1 / 20
const OX = 10
const OY = 30
const box = (x: number, y: number, w: number, h: number) => ({ x: OX + x * S, y: OY + y * S, width: w * S, height: h * S })
const D1 = box(0, 0, 3840, 2160)
const D2 = box(3840, 0, 1920, 1080)
// Window 的坐标相对显示器 1；显示器 1 的原点就是虚拟桌面原点，所以可以直接换算
const W1 = box(120, 80, 1280, 720)

const COPY: Record<Locale, {
  title: string
  desc: string
  svgAria: string
  names: Record<DevKey, string>
  // 图中板中板方框只有约 64 宽，放不下较长的名称时用短名
  windowLabel: string
  listLabel: string
  notes: Partial<Record<DevKey, string>>
}> = {
  'zh-CN': {
    title: 'Device 的位置与尺寸',
    desc: '显示器（Display）的 x / y 是系统虚拟桌面中的像素坐标，第二台紧挨在第一台右侧，原点 x = 3840；窗口（Window）的 x / y 相对它的父 Device。图按比例缩小。',
    svgAria: '两台显示器并排：显示器 1 原点 (0, 0)，3840 × 2160；显示器 2 原点 (3840, 0)，1920 × 1080。显示器 1 上有一个板中板窗口，相对显示器 1 的原点是 (120, 80)，大小 1280 × 720。',
    names: { d1: '显示器 1', d2: '显示器 2', w1: '板中板' },
    windowLabel: '板中板',
    listLabel: '三个 Device 的字段',
    notes: { w1: 'x / y 相对父 Device（显示器 1）' },
  },
  'zh-TW': {
    title: 'Device 的位置與尺寸',
    desc: '顯示器（Display）的 x / y 是系統虛擬桌面中的像素座標，第二台緊鄰在第一台右側，原點 x = 3840；視窗（Window）的 x / y 相對於它的父 Device。圖按比例縮小。',
    svgAria: '兩台顯示器並排：顯示器 1 原點 (0, 0)，3840 × 2160；顯示器 2 原點 (3840, 0)，1920 × 1080。顯示器 1 上有一個板中板視窗，相對顯示器 1 的原點是 (120, 80)，大小 1280 × 720。',
    names: { d1: '顯示器 1', d2: '顯示器 2', w1: '板中板' },
    windowLabel: '板中板',
    listLabel: '三個 Device 的欄位',
    notes: { w1: 'x / y 相對於父 Device（顯示器 1）' },
  },
  'en-US': {
    title: 'Device position and size',
    desc: 'For a monitor (Display), x / y are pixel coordinates on the system virtual desktop; the second monitor is immediately to the right of the first, with its origin at x = 3840. For a window (Window), x / y are relative to its parent Device. Drawn to scale.',
    svgAria: 'Two monitors side by side: Monitor 1 at origin (0, 0), 3840 × 2160; Monitor 2 at origin (3840, 0), 1920 × 1080. On Monitor 1 there is a board-within-a-board window at (120, 80) relative to Monitor 1, sized 1280 × 720.',
    names: { d1: 'Monitor 1', d2: 'Monitor 2', w1: 'Board within a board' },
    windowLabel: 'Window',
    listLabel: 'Fields of the three Devices',
    notes: { w1: 'x / y relative to the parent Device (Monitor 1)' },
  },
}

const locale = useLocale()
const t = computed(() => COPY[locale.value])
</script>

<template>
  <UInkFigure :title="t.title" :desc="t.desc">
    <div class="udt">
      <svg
        viewBox="0 0 308 146"
        role="img"
        :aria-label="t.svgAria"
      >
        <rect v-bind="D1" rx="3" class="udt-display" />
        <rect v-bind="D2" rx="3" class="udt-display" />
        <rect v-bind="W1" rx="2" class="udt-window" />

        <!-- 原点 -->
        <circle :cx="D1.x" :cy="D1.y" r="3" class="udt-origin" />
        <circle :cx="D2.x" :cy="D2.y" r="3" class="udt-origin" />
        <circle :cx="W1.x" :cy="W1.y" r="2.4" class="udt-origin" />
        <text :x="D1.x" y="20" class="uf-text uf-mono udt-coord">(0, 0)</text>
        <text :x="D2.x" y="20" class="uf-text uf-mono udt-coord">(3840, 0)</text>

        <!-- 板中板：名称在框内，原点与尺寸写在右侧 -->
        <text :x="W1.x + W1.width / 2" :y="W1.y + W1.height / 2" class="uf-text udt-name" text-anchor="middle" dominant-baseline="middle">{{ t.windowLabel }}</text>
        <text :x="W1.x + W1.width + 8" :y="W1.y + 14" class="uf-text uf-mono udt-size">(120, 80)</text>
        <text :x="W1.x + W1.width + 8" :y="W1.y + 30" class="uf-text uf-mono udt-size">1280 × 720</text>

        <text :x="D1.x + D1.width / 2" :y="D1.y + 74" class="uf-text udt-name" text-anchor="middle">{{ t.names.d1 }}</text>
        <text :x="D1.x + D1.width / 2" :y="D1.y + 92" class="uf-text uf-mono udt-size" text-anchor="middle">3840 × 2160</text>
        <text :x="D2.x + D2.width / 2" :y="D2.y + 22" class="uf-text udt-name" text-anchor="middle">{{ t.names.d2 }}</text>
        <text :x="D2.x + D2.width / 2" :y="D2.y + 40" class="uf-text uf-mono udt-size" text-anchor="middle">1920 × 1080</text>
      </svg>

      <ul class="udt-list" :aria-label="t.listLabel">
        <li v-for="d in DEVICES" :key="d.key" class="udt-card">
          <div class="udt-card__head">
            <span class="udt-card__name">{{ t.names[d.key] }}</span>
            <span class="udt-card__kind">{{ d.kind }} · <code class="uf-code">deviceType {{ d.type }}</code></span>
          </div>
          <dl class="udt-fields">
            <template v-for="[k, v] in d.fields" :key="k">
              <dt><code class="uf-code">{{ k }}</code></dt>
              <dd>{{ k === 'parentDeviceGuid' ? `→ ${t.names[v as DevKey]}` : v }}</dd>
            </template>
          </dl>
          <p v-if="t.notes[d.key]" class="udt-card__note">{{ t.notes[d.key] }}</p>
        </li>
      </ul>
    </div>
  </UInkFigure>
</template>

<style scoped>
.udt {
  display: grid;
  gap: 18px;
  align-items: center;
}

/* viewBox 宽度接近手机内容宽度，手机上文字约等于标注字号；桌面上限制宽度，避免标注过大 */
.udt svg {
  max-width: 380px;
  justify-self: center;
}

@container (min-width: 680px) {
  .udt {
    grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
  }
}

.udt-display {
  fill: var(--uink-paper);
  stroke: var(--uink-stroke);
  stroke-width: 1.5;
}

.udt-window {
  fill: var(--uink-surface);
  stroke: var(--uink-text3);
  stroke-width: 1.5;
}

.udt-origin {
  fill: var(--uink-text);
}

.udt-coord {
  fill: var(--uink-text);
  font-size: 13px;
}

.udt-name {
  fill: var(--uink-text);
  font-size: 13px;
  font-weight: 600;
}

.udt-size {
  font-size: 13px;
}

.udt-list {
  display: grid;
  gap: 10px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.uink-fig .udt-card {
  display: grid;
  gap: 6px;
  margin: 0;
  padding: 10px 12px;
  border: 1px solid var(--uink-line);
  border-radius: 10px;
  background: var(--uink-paper);
}

.udt-card__head {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 10px;
  align-items: baseline;
}

.udt-card__name {
  color: var(--uink-text);
  font-size: 14px;
  font-weight: 600;
}

.udt-card__kind {
  color: var(--uink-text2);
  font-size: 13px;
}

/* 字段名与取值成对排列，宽度不够时自动折行 */
.udt-fields {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 6px;
  align-items: baseline;
  margin: 0;
  color: var(--uink-text);
  font-family: var(--vp-font-family-mono, ui-monospace, 'Cascadia Code', Consolas, monospace);
  font-size: 13px;
}

.udt-fields dt {
  margin: 0;
}

.udt-fields dd {
  margin: 0 8px 0 0;
}

.udt-card__note {
  margin: 0;
  color: var(--uink-text2);
  font-size: 12.5px;
  line-height: 1.5;
}
</style>
