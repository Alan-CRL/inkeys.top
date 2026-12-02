<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Locale } from '../../../../i18n/locales'
import { useLocale } from '../../../../i18n/useLocale'
import UInkFigure from '../UInkFigure.vue'
import { polylinePath, type Point } from '../geometry'

type ItemKey = 'P' | 'O' | 'R'
// 块的状态用英文 key，显示文字从 COPY.status 取
type Status = 'undone' | 'unmarked' | 'shown' | 'hidden'

interface Item {
  key: ItemKey
  block: 'Ink' | 'Shape'
  marked: boolean
  ink: 'blue' | 'red'
  undoId: number
}

// 内容流：已有笔迹（未标记）→ 手绘原稿（标记 true）→ 修正后的椭圆（未标记）
const STREAM: Item[] = [
  { key: 'P', block: 'Ink', marked: false, ink: 'blue', undoId: 0 },
  { key: 'O', block: 'Ink', marked: true, ink: 'red', undoId: 1 },
  { key: 'R', block: 'Shape', marked: false, ink: 'red', undoId: 2 },
]

interface Step {
  // 已写入的块数；undone：其中从尾部撤回的组数
  count: number
  undone: number
}

const STEPS: Step[] = [
  { count: 2, undone: 0 },
  { count: 3, undone: 0 },
  { count: 3, undone: 1 },
]

// steps 与 STEPS 按下标一一对应
const COPY: Record<Locale, {
  title: string
  desc: string
  stepsLabel: string
  steps: { title: string, text: string }[]
  names: Record<ItemKey, string>
  status: Record<Status, string>
  streamLabel: string
  notWritten: string
  canvasLabel: (shown: string[]) => string
  prev: string
  next: string
  legendLatest: string
  legendHidden: string
  legendUndone: string
}> = {
  'zh-CN': {
    title: '末尾最新组',
    desc: '形状修正时，原稿标记 renderOnlyWhenLatest，修正结果不标记：有修正结果时只显示修正结果，撤回它后原稿重新出现（INK-15）。',
    stepsLabel: '步骤',
    steps: [
      { title: '写下原稿', text: '手绘的圈保存为 Ink，标记 renderOnlyWhenLatest: true。从末尾向前扫描，它是最后一个块，进入末尾最新组，正常显示。' },
      { title: '保存修正结果', text: '软件把手绘圈修正成椭圆，作为未标记的 Shape 追加在后面。扫描遇到它就停止，末尾最新组为空，原稿隐藏，但仍保存在文件中。' },
      { title: '撤回修正结果', text: '撤回修正结果后，原稿重新成为最后一个有效块，回到末尾最新组，再次显示。' },
    ],
    names: { P: '已有笔迹', O: '手绘原稿', R: '修正结果' },
    status: {
      undone: '已撤回',
      unmarked: '未标记：正常显示',
      shown: '在末尾最新组：显示',
      hidden: '不在末尾最新组：隐藏',
    },
    streamLabel: 'Canvas 的内容流（从上到下为写入顺序）',
    notWritten: '不写 ',
    canvasLabel: shown => `当前画面：${shown.join('、')}`,
    prev: '上一步',
    next: '下一步',
    legendLatest: '末尾最新组',
    legendHidden: '隐藏，仍在文件中',
    legendUndone: '已撤回',
  },
  'zh-TW': {
    title: '末尾最新組',
    desc: '形狀修正時，原稿標記 renderOnlyWhenLatest，修正結果不標記：有修正結果時只顯示修正結果，復原它之後原稿重新出現（INK-15）。',
    stepsLabel: '步驟',
    steps: [
      { title: '寫下原稿', text: '手繪的圈儲存為 Ink，標記 renderOnlyWhenLatest: true。從末尾向前掃描，它是最後一個區塊，進入末尾最新組，正常顯示。' },
      { title: '儲存修正結果', text: '軟體把手繪圈修正成橢圓，作為未標記的 Shape 追加在後面。掃描遇到它就停止，末尾最新組為空，原稿隱藏，但仍保留在檔案中。' },
      { title: '復原修正結果', text: '復原修正結果後，原稿重新成為最後一個有效區塊，回到末尾最新組，再次顯示。' },
    ],
    names: { P: '既有筆跡', O: '手繪原稿', R: '修正結果' },
    status: {
      undone: '已復原',
      unmarked: '未標記：正常顯示',
      shown: '在末尾最新組：顯示',
      hidden: '不在末尾最新組：隱藏',
    },
    streamLabel: 'Canvas 的內容串流（由上到下為寫入順序）',
    notWritten: '不寫 ',
    canvasLabel: shown => `目前畫面：${shown.join('、')}`,
    prev: '上一步',
    next: '下一步',
    legendLatest: '末尾最新組',
    legendHidden: '隱藏，仍在檔案中',
    legendUndone: '已復原',
  },
  'en-US': {
    title: 'Trailing latest group',
    desc: 'For shape correction, the original is marked renderOnlyWhenLatest and the correction is not: while the correction exists only the correction is shown, and undoing it brings the original back (INK-15).',
    stepsLabel: 'Steps',
    steps: [
      { title: 'Draw the original', text: 'The hand-drawn circle is saved as Ink marked renderOnlyWhenLatest: true. Scanning backward from the end, it is the last block, so it joins the trailing latest group and is shown normally.' },
      { title: 'Save the correction', text: 'The app corrects the hand-drawn circle into an ellipse and appends it as an unmarked Shape. The scan stops there, so the trailing latest group is empty and the original is hidden, though it is still saved in the file.' },
      { title: 'Undo the correction', text: 'Once the correction is undone, the original is the last active block again; it rejoins the trailing latest group and is shown again.' },
    ],
    names: { P: 'Existing strokes', O: 'Hand-drawn original', R: 'Correction' },
    status: {
      undone: 'Undone',
      unmarked: 'Unmarked: shown normally',
      shown: 'In the trailing latest group: shown',
      hidden: 'Not in the trailing latest group: hidden',
    },
    streamLabel: 'Content stream of the Canvas (top to bottom in write order)',
    notWritten: 'No ',
    canvasLabel: shown => `Current view: ${shown.join(', ')}`,
    prev: 'Previous',
    next: 'Next',
    legendLatest: 'Trailing latest group',
    legendHidden: 'Hidden, still in the file',
    legendUndone: 'Undone',
  },
}

const locale = useLocale()
// 命名为 tr 而不是 t：下方生成 ROUGH 的循环用 t 表示参数角
const tr = computed(() => COPY[locale.value])

// 已有笔迹：一行手写字
const WORD = 'M96 80 C100 58 112 58 113 76 C114 92 126 92 130 72 C134 54 146 56 146 74 C146 90 160 92 166 72 C170 58 182 60 184 76 C186 90 198 90 206 72'

// 手绘原稿：在椭圆上加入起伏，起点与终点略有错开，像手画的圈
const ROUGH: Point[] = []
for (let i = 0; i <= 64; i++) {
  const t = -0.5 + (i / 64) * (2 * Math.PI + 0.75)
  const k = 1 + 0.06 * Math.sin(3 * t) + 0.035 * Math.cos(5 * t + 1)
  ROUGH.push({ x: 150 + 88 * k * Math.cos(t) + 4 * Math.sin(t / 2), y: 72 + 40 * k * Math.sin(t) - i * 0.06 })
}
const ROUGH_D = polylinePath(ROUGH)

const step = ref(0)
const current = computed(() => ({ ...STEPS[step.value], ...tr.value.steps[step.value] }))

const go = (i: number) => {
  step.value = Math.min(STEPS.length - 1, Math.max(0, i))
}

// INK-15：从最后一个有效块向前扫描，标记为 true 的进入末尾最新组，遇到第一个未标记的块停止
const state = computed(() => {
  const s = current.value
  const written = STREAM.slice(0, s.count)
  const activeCount = s.count - s.undone
  const latest = new Set<string>()
  for (let i = activeCount - 1; i >= 0; i--) {
    if (!written[i].marked) break
    latest.add(written[i].key)
  }
  return written.map((item, i) => {
    const undone = i >= activeCount
    const visible = !undone && (!item.marked || latest.has(item.key))
    let status: Status
    if (undone) status = 'undone'
    else if (!item.marked) status = 'unmarked'
    else if (visible) status = 'shown'
    else status = 'hidden'
    return { ...item, undone, visible, inLatest: latest.has(item.key), status }
  })
})

const visibleOf = (key: string) => state.value.find(i => i.key === key)
const canvasLabel = computed(() => {
  const shown = state.value.filter(i => i.visible).map(i => tr.value.names[i.key])
  return tr.value.canvasLabel(shown)
})
</script>

<template>
  <UInkFigure
    :title="tr.title"
    :desc="tr.desc"
  >
    <div class="url">
      <ol class="url-steps" :aria-label="tr.stepsLabel">
        <li v-for="(s, i) in tr.steps" :key="i">
          <button
            type="button"
            class="url-step"
            :class="{ 'is-current': i === step, 'is-done': i < step }"
            :aria-current="i === step ? 'step' : undefined"
            @click="go(i)"
          >
            <span class="url-step__num">{{ i + 1 }}</span>{{ s.title }}
          </button>
        </li>
      </ol>

      <div class="url-main">
        <ol class="url-stream" :aria-label="tr.streamLabel">
          <li
            v-for="item in state"
            :key="item.key"
            class="url-chip"
            :class="{ 'is-undone': item.undone, 'is-hidden': !item.undone && !item.visible, 'is-latest': item.inLatest }"
            :data-ink="item.ink"
          >
            <span class="url-chip__name">{{ tr.names[item.key] }}<span class="url-chip__block">{{ item.block }}</span></span>
            <code v-if="item.marked" class="uf-code">renderOnlyWhenLatest: true</code>
            <!-- 未标记的块不写该字段（缺省 false），避免读者误以为必须写出 false -->
            <span v-else>{{ tr.notWritten }}<code class="uf-code">renderOnlyWhenLatest</code></span>
            <span class="url-chip__status">{{ tr.status[item.status] }}</span>
          </li>
        </ol>

        <svg class="url-canvas" viewBox="0 0 300 144" role="img" :aria-label="canvasLabel">
          <path :d="WORD" class="url-ink uf-stroke-blue" />
          <!-- 隐藏的原稿画成灰色虚线，提示它仍在文件中 -->
          <path
            v-if="visibleOf('O')"
            :d="ROUGH_D"
            class="url-ink"
            :class="visibleOf('O')?.visible ? 'uf-stroke-red' : 'url-ghost'"
          />
          <ellipse
            v-if="visibleOf('R') && !visibleOf('R')?.undone"
            cx="150"
            cy="70"
            rx="90"
            ry="42"
            class="url-ink url-shape uf-stroke-red"
          />
        </svg>
      </div>

      <p class="uf-readout url-readout" aria-live="polite">
        <strong>{{ step + 1 }}. {{ current.title }}</strong>{{ current.text }}
      </p>
    </div>

    <template #controls>
      <!-- 用 aria-disabled 而不是 disabled：到达尽头时按钮保持焦点 -->
      <button type="button" class="uf-btn" :aria-disabled="step === 0" @click="go(step - 1)">{{ tr.prev }}</button>
      <button type="button" class="uf-btn" :aria-disabled="step === STEPS.length - 1" @click="go(step + 1)">{{ tr.next }}</button>
      <span class="url-legend">
        <span class="url-key is-latest">{{ tr.legendLatest }}</span>
        <span class="url-key is-hidden">{{ tr.legendHidden }}</span>
        <span class="url-key is-undone">{{ tr.legendUndone }}</span>
      </span>
    </template>
  </UInkFigure>
</template>

<style scoped>
.url {
  display: grid;
  gap: 16px;
}

.url-steps,
.url-stream {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.uink-fig .url-steps li,
.uink-fig .url-stream li {
  margin: 0;
}

.url-step {
  display: inline-flex;
  gap: 6px;
  align-items: center;
  height: 32px;
  padding: 0 12px 0 6px;
  border: 1px solid transparent;
  border-radius: 999px;
  background: transparent;
  color: var(--uink-text2);
  font: inherit;
  font-size: 13.5px;
  cursor: pointer;
}

.url-step:hover {
  color: var(--uink-text);
}

.url-step:focus-visible {
  outline: 2px solid var(--uink-accent);
  outline-offset: 2px;
}

.url-step__num {
  display: inline-grid;
  place-items: center;
  width: 22px;
  height: 22px;
  border: 1px solid var(--uink-stroke);
  border-radius: 50%;
  font-size: 12px;
}

.url-step.is-done .url-step__num {
  border-color: var(--uink-text3);
  background: var(--uink-surface);
}

.url-step.is-current {
  border-color: var(--uink-line);
  background: var(--uink-surface);
  color: var(--uink-text);
  font-weight: 600;
}

.url-step.is-current .url-step__num {
  border-color: var(--uink-accent);
  background: var(--uink-accent);
  color: var(--uink-paper);
}

.url-main {
  display: grid;
  gap: 14px;
}

/* 宽屏：内容流在左、画面在右 */
@container (min-width: 620px) {
  .url-main {
    grid-template-columns: minmax(0, 16.5rem) minmax(0, 1fr);
    align-items: start;
  }

  .url-stream {
    flex-direction: column;
  }
}

.url-chip {
  display: grid;
  gap: 2px;
  justify-items: start;
  padding: 7px 11px 7px 14px;
  border: 1px solid var(--uink-line);
  border-radius: 10px;
  background:
    linear-gradient(var(--url-ink, transparent), var(--url-ink, transparent)) left / 4px 100% no-repeat,
    var(--uink-paper);
  transition: opacity 160ms var(--uink-ease), border-color 160ms var(--uink-ease);
}

.url-chip[data-ink='blue'] { --url-ink: var(--uink-ink-blue); }
.url-chip[data-ink='red'] { --url-ink: var(--uink-ink-red); }

.url-chip.is-latest {
  border-color: var(--uink-accent);
}

/* 隐藏：仍在文件中，色条变灰 */
.url-chip.is-hidden {
  --url-ink: var(--uink-stroke);
}

.url-chip.is-undone {
  border-style: dashed;
  border-color: var(--uink-stroke);
  background: transparent;
  opacity: 0.55;
}

.url-chip__name {
  display: inline-flex;
  gap: 8px;
  align-items: baseline;
  color: var(--uink-text);
  font-size: 14px;
  font-weight: 600;
}

.url-chip.is-undone .url-chip__name {
  text-decoration: line-through;
}

.url-chip__block {
  color: var(--uink-text3);
  font-size: 12px;
  font-weight: 400;
}

.url-chip__status {
  color: var(--uink-text2);
  font-size: 12px;
}

.url-chip.is-latest .url-chip__status {
  color: var(--uink-accent);
  font-weight: 600;
}

.url-canvas {
  border: 1px solid var(--uink-line);
  border-radius: 10px;
  background: var(--uink-paper);
}

.url-ink {
  fill: none;
  stroke-width: 4;
  stroke-linecap: round;
  stroke-linejoin: round;
  transition: stroke 160ms var(--uink-ease), opacity 160ms var(--uink-ease);
}

.url-shape {
  stroke-width: 4.5;
}

.url-ghost {
  stroke: var(--uink-stroke);
  stroke-width: 2;
  stroke-dasharray: 5 5;
  opacity: 0.8;
}

.url-readout {
  min-height: 3.4em;
}

.url-readout strong {
  margin-right: 0.5em;
}

.url-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 14px;
  color: var(--uink-text2);
  font-size: 12.5px;
}

.url-key {
  display: inline-flex;
  gap: 6px;
  align-items: center;
}

.url-key::before {
  content: '';
  width: 14px;
  height: 10px;
  border: 1px solid var(--uink-accent);
  border-left: 4px solid var(--uink-ink-red);
  border-radius: 3px;
}

.url-key.is-hidden::before {
  border-color: var(--uink-line);
  border-left-color: var(--uink-stroke);
}

.url-key.is-undone::before {
  border: 1px dashed var(--uink-stroke);
}
</style>
