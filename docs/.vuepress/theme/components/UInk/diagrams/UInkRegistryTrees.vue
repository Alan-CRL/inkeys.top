<script setup lang="ts">
import { computed, useId } from 'vue'
import type { Locale } from '../../../../i18n/locales'
import { useLocale } from '../../../../i18n/useLocale'
import UInkFigure from '../UInkFigure.vue'

const uid = useId()

type TreeKey = 'ppt' | 'board' | 'screen' | 'window'
type CanvasKey = 'ppt1' | 'ppt2' | 'board1'

interface Node {
  x: number
  y: number
  w: number
  h: number
}

// 三栏：左 Workspace 树、中 Canvas、右 Device 树；viewBox 宽 320，接近手机内容宽度
const COL = { w: 2, c: 120, d: 232 }
const BW = 86

const W_PPT: Node & { id: TreeKey } = { id: 'ppt', x: COL.w, y: 32, w: BW, h: 44 }
const W_BOARD: Node & { id: TreeKey } = { id: 'board', x: COL.w, y: 112, w: BW, h: 44 }
const D_SCREEN: Node & { id: TreeKey } = { id: 'screen', x: COL.d, y: 32, w: BW, h: 44 }
const D_WINDOW: Node & { id: TreeKey } = { id: 'window', x: COL.d, y: 112, w: BW, h: 44 }

const CW = 80
const CANVASES: (Node & { id: CanvasKey, ws: Node, dev: Node, wy: number, dy: number })[] = [
  { id: 'ppt1', x: COL.c, y: 32, w: CW, h: 30, ws: W_PPT, dev: D_SCREEN, wy: 46, dy: 46 },
  { id: 'ppt2', x: COL.c, y: 74, w: CW, h: 30, ws: W_PPT, dev: D_SCREEN, wy: 64, dy: 64 },
  { id: 'board1', x: COL.c, y: 122, w: CW, h: 30, ws: W_BOARD, dev: D_WINDOW, wy: 137, dy: 137 },
]

// Canvas 两侧的连线：左边指向 Workspace（workspaceGuid），右边指向 Device（deviceGuid）
const LINKS = CANVASES.flatMap(c => {
  const cy = c.y + c.h / 2
  return [
    `M${c.x} ${cy} L${c.ws.x + c.ws.w + 1} ${c.wy}`,
    `M${c.x + c.w} ${cy} L${c.dev.x - 1} ${c.dy}`,
  ]
})

// 树的边：子项指向父项（parentWorkspaceGuid / parentDeviceGuid）
const EDGES = [W_BOARD, D_WINDOW].map(n => `M${n.x + n.w / 2} ${n.y} L${n.x + n.w / 2} ${n.y - 34}`)

const TREES = [W_PPT, W_BOARD, D_SCREEN, D_WINDOW]

// 节点框宽 86、Canvas 框宽 80（viewBox 单位）：英文用较短的措辞以免超出框
// legend 的三段文字之间依次插入两个 <code>
const COPY: Record<Locale, {
  title: string
  desc: string
  label: string
  heads: { workspace: string, canvas: string, device: string }
  trees: Record<TreeKey, { name: string, sub: string }>
  canvases: Record<CanvasKey, string>
  legendTree: [string, string, string]
  legendLink: [string, string, string]
}> = {
  'zh-CN': {
    title: '两棵注册树',
    desc: 'Workspace 树记录场景（白板、PPT），Device 树记录显示区域；每个 Canvas 同时指向一个 Workspace 和一个 Device，把两棵树连起来。',
    label: '左边是 Workspace 树：演示内白板是 PPT 的子 Workspace。右边是 Device 树：板中板窗口是显示器的子 Device。中间三个 Canvas：PPT 第 1 页和第 2 页指向 PPT 与显示器，白板第 1 页指向演示内白板与板中板窗口。',
    heads: { workspace: 'Workspace 树', canvas: 'Canvas', device: 'Device 树' },
    trees: {
      ppt: { name: 'PPT', sub: '演示文稿' },
      board: { name: '演示内白板', sub: '子 Workspace' },
      screen: { name: '显示器', sub: 'Display' },
      window: { name: '板中板窗口', sub: 'Window' },
    },
    canvases: { ppt1: 'PPT 第 1 页', ppt2: 'PPT 第 2 页', board1: '白板第 1 页' },
    legendTree: ['子项用 ', ' / ', ' 指向父项，两棵树都可以嵌套。'],
    legendLink: ['Canvas 用 ', ' 指向所属场景，用 ', ' 指向所在的显示区域。'],
  },
  'zh-TW': {
    title: '兩棵登錄樹',
    desc: 'Workspace 樹記錄場景（白板、PPT），Device 樹記錄顯示區域；每個 Canvas 同時指向一個 Workspace 和一個 Device，把兩棵樹連起來。',
    label: '左邊是 Workspace 樹：簡報內白板是 PPT 的子 Workspace。右邊是 Device 樹：板中板視窗是顯示器的子 Device。中間三個 Canvas：PPT 第 1 頁和第 2 頁指向 PPT 與顯示器，白板第 1 頁指向簡報內白板與板中板視窗。',
    heads: { workspace: 'Workspace 樹', canvas: 'Canvas', device: 'Device 樹' },
    trees: {
      ppt: { name: 'PPT', sub: '簡報' },
      board: { name: '簡報內白板', sub: '子 Workspace' },
      screen: { name: '顯示器', sub: 'Display' },
      window: { name: '板中板視窗', sub: 'Window' },
    },
    canvases: { ppt1: 'PPT 第 1 頁', ppt2: 'PPT 第 2 頁', board1: '白板第 1 頁' },
    legendTree: ['子項用 ', ' / ', ' 指向父項，兩棵樹都可以多層巢狀。'],
    legendLink: ['Canvas 用 ', ' 指向所屬場景，用 ', ' 指向所在的顯示區域。'],
  },
  'en-US': {
    title: 'Two registry trees',
    desc: 'The Workspace tree records scenarios (whiteboard, PowerPoint) and the Device tree records display areas. Each Canvas points to one Workspace and one Device, linking the two trees.',
    label: 'Left, the Workspace tree: the whiteboard inside the PowerPoint presentation is a child Workspace of PowerPoint. Right, the Device tree: the inner board window is a child Device of the monitor. In the middle, three Canvases: PowerPoint slides 1 and 2 point to PowerPoint and the monitor; whiteboard page 1 points to the whiteboard inside the presentation and the inner board window.',
    heads: { workspace: 'Workspaces', canvas: 'Canvases', device: 'Devices' },
    trees: {
      ppt: { name: 'PPT', sub: 'Presentation' },
      board: { name: 'Whiteboard', sub: 'inside PPT' },
      screen: { name: 'Monitor', sub: 'Display' },
      window: { name: 'Inner board', sub: 'Window' },
    },
    canvases: { ppt1: 'Slide 1', ppt2: 'Slide 2', board1: 'Page 1' },
    legendTree: ['A child points to its parent with ', ' / ', '; both trees can be nested.'],
    legendLink: ['A Canvas points to its scenario with ', ' and to its display area with ', '.'],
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
    <div class="urt">
      <svg
        viewBox="0 0 320 162"
        role="img"
        :aria-label="t.label"
      >
        <defs>
          <marker :id="`${uid}-arrow`" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M1 1 L9 5 L1 9" class="urt-arrowhead" />
          </marker>
        </defs>

        <text :x="COL.w + BW / 2" y="16" class="uf-text urt-head" text-anchor="middle">{{ t.heads.workspace }}</text>
        <text :x="COL.c + CW / 2" y="16" class="uf-text urt-head" text-anchor="middle">{{ t.heads.canvas }}</text>
        <text :x="COL.d + BW / 2" y="16" class="uf-text urt-head" text-anchor="middle">{{ t.heads.device }}</text>

        <path v-for="(d, i) in EDGES" :key="`e${i}`" :d="d" class="urt-edge" :marker-end="`url(#${uid}-arrow)`" />
        <path v-for="(d, i) in LINKS" :key="`l${i}`" :d="d" class="urt-link" :marker-end="`url(#${uid}-arrow)`" />

        <g v-for="n in TREES" :key="n.id">
          <rect :x="n.x" :y="n.y" :width="n.w" :height="n.h" rx="8" class="urt-node" />
          <text :x="n.x + n.w / 2" :y="n.y + 19" class="uf-text urt-name" text-anchor="middle">{{ t.trees[n.id].name }}</text>
          <text :x="n.x + n.w / 2" :y="n.y + 36" class="uf-text urt-sub" text-anchor="middle">{{ t.trees[n.id].sub }}</text>
        </g>

        <g v-for="c in CANVASES" :key="c.id">
          <rect :x="c.x" :y="c.y" :width="c.w" :height="c.h" rx="6" class="urt-canvas" />
          <text :x="c.x + c.w / 2" :y="c.y + c.h / 2" class="uf-text urt-name" text-anchor="middle" dominant-baseline="middle">{{ t.canvases[c.id] }}</text>
        </g>
      </svg>

      <ul class="urt-legend">
        <li>
          <svg class="urt-key" viewBox="0 0 28 12" aria-hidden="true"><path d="M2 6 H25" class="urt-edge" /></svg>
          <span>{{ t.legendTree[0] }}<code class="uf-code">parentWorkspaceGuid</code>{{ t.legendTree[1] }}<code class="uf-code">parentDeviceGuid</code>{{ t.legendTree[2] }}</span>
        </li>
        <li>
          <svg class="urt-key" viewBox="0 0 28 12" aria-hidden="true"><path d="M2 6 H25" class="urt-link" /></svg>
          <span>{{ t.legendLink[0] }}<code class="uf-code">workspaceGuid</code>{{ t.legendLink[1] }}<code class="uf-code">deviceGuid</code>{{ t.legendLink[2] }}</span>
        </li>
      </ul>
    </div>
  </UInkFigure>
</template>

<style scoped>
.urt {
  display: grid;
  gap: 16px;
}

/* 手机上 viewBox 与内容宽度接近，文字约等于标注字号；桌面上限制宽度 */
.urt > svg {
  max-width: 420px;
  justify-self: center;
}

.urt-node {
  fill: var(--uink-paper);
  stroke: var(--uink-stroke);
  stroke-width: 1.5;
}

.urt-canvas {
  fill: var(--uink-surface);
  stroke: var(--uink-text3);
  stroke-width: 1.5;
}

.urt-head {
  fill: var(--uink-text2);
  font-size: 13px;
}

.urt-name {
  fill: var(--uink-text);
  font-size: 13px;
  font-weight: 600;
}

.urt-sub {
  font-size: 12.5px;
}

.urt-edge {
  fill: none;
  stroke: var(--uink-text3);
  stroke-width: 1.5;
  stroke-linecap: round;
}

.urt-link {
  fill: none;
  stroke: var(--uink-stroke);
  stroke-width: 1.2;
  stroke-dasharray: 3 3;
  stroke-linecap: round;
}

.urt-arrowhead {
  fill: none;
  stroke: var(--uink-text3);
  stroke-width: 1.6;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.urt-legend {
  display: grid;
  gap: 8px;
  margin: 0;
  padding: 0;
  color: var(--uink-text2);
  font-size: 13px;
  line-height: 1.6;
  list-style: none;
}

.uink-fig .urt-legend li {
  display: flex;
  gap: 10px;
  align-items: flex-start;
  margin: 0;
}

/* 线型图例 */
.uink-fig .urt-key {
  flex: none;
  width: 28px;
  height: 12px;
  margin-top: 5px;
}
</style>
