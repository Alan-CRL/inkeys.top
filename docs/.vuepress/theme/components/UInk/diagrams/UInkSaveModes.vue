<script setup lang="ts">
import { computed } from 'vue'
import type { Locale } from '../../../../i18n/locales'
import { useLocale } from '../../../../i18n/useLocale'
import UInkFigure from '../UInkFigure.vue'

// 标签用英文 key 驱动 is-old / is-new 样式，显示文字从 COPY.tags 取
type Tag = 'appended' | 'replaced' | 'unchanged' | 'recomputed'

interface Chip {
  name: string
  // block：内容块，画得小一些，跟在它所属的 Canvas 后面
  block?: boolean
  tag?: Tag
}

interface Mode {
  // 规则编号，显示时用各语言的列举分隔符连接
  rules: string[]
  chips: Chip[]
  // 完整保存：整个文件作为一个整体替换原文件
  whole?: boolean
}

const MODES: Mode[] = [
  {
    rules: ['SAVE-1', 'SAVE-2'],
    chips: [{ name: 'Header', tag: 'recomputed' }, { name: 'P1' }, { name: 'P2′' }, { name: 'P3' }],
    whole: true,
  },
  {
    rules: ['SAVE-6–SAVE-8'],
    chips: [
      { name: 'Header', tag: 'unchanged' },
      { name: 'P1' },
      { name: 'P2' },
      { name: 'P3 Canvas' },
      { name: 'Ink', block: true },
      { name: 'Ink', block: true, tag: 'appended' },
    ],
  },
  {
    rules: ['SAVE-10', 'SAVE-15'],
    chips: [
      { name: 'Header', tag: 'unchanged' },
      { name: 'P1' },
      { name: 'P2', tag: 'replaced' },
      { name: 'P3' },
      { name: 'P2′', tag: 'appended' },
    ],
  },
]

// modes 与 MODES 按下标一一对应
const COPY: Record<Locale, {
  title: string
  desc: string
  start: string
  end: string
  whole: string
  sep: string
  modes: { title: string, text: string }[]
  tags: Record<Tag, string>
  chipText: (name: string, tag?: string) => string
  chipsLabel: (chips: string[]) => string
  note: string
}> = {
  'zh-CN': {
    title: '三种保存方式',
    desc: '完整保存重写整个文件；两种增量写入都只在文件末尾追加完整的块，Header 保持上次完整保存时的样子。',
    start: '文件开头',
    end: '文件末尾',
    whole: '整个文件替换',
    sep: '、',
    modes: [
      { title: '完整保存', text: '先写一个临时文件，校验后整体替换原文件。新文件是紧凑的，Header 中的统计重新计算。' },
      { title: '向最后一个 Canvas 追加', text: '每抬一次笔，把这一笔作为完整的块追加到文件末尾，它属于最后一个 Canvas（第 3 页）。前面的内容一个字节都不动。' },
      { title: '按页追加', text: '第 2 页改动后，把它的完整新版本 P2′ 追加到末尾。旧的 P2 仍留在文件里，但不再显示，下次整理时移除。' },
    ],
    tags: { appended: '追加', replaced: '被替代', unchanged: '不修改', recomputed: '重新计算' },
    chipText: (name, tag) => `${name}${tag ? `（${tag}）` : ''}`,
    chipsLabel: chips => `保存后文件中的对象：${chips.join('、')}`,
    note: 'P1、P2、P3 各代表一页：一个 Canvas 及跟在它后面的内容块。',
  },
  'zh-TW': {
    title: '三種儲存方式',
    desc: '完整儲存重寫整個檔案；兩種增量寫入都只在檔案末尾追加完整的區塊，Header 維持上次完整儲存時的樣子。',
    start: '檔案開頭',
    end: '檔案末尾',
    whole: '整個檔案取代',
    sep: '、',
    modes: [
      { title: '完整儲存', text: '先寫入一個暫存檔，驗證後整體取代原檔案。新檔案是緊湊的，Header 中的統計重新計算。' },
      { title: '向最後一個 Canvas 追加', text: '每次抬筆，就把這一筆作為完整的區塊追加到檔案末尾，它屬於最後一個 Canvas（第 3 頁）。前面的內容一個位元組都不動。' },
      { title: '按頁追加', text: '第 2 頁改動後，把它完整的新版本 P2′ 追加到末尾。舊的 P2 仍留在檔案裡，但不再顯示，下次整理時移除。' },
    ],
    tags: { appended: '追加', replaced: '被取代', unchanged: '不修改', recomputed: '重新計算' },
    chipText: (name, tag) => `${name}${tag ? `（${tag}）` : ''}`,
    chipsLabel: chips => `儲存後檔案中的物件：${chips.join('、')}`,
    note: 'P1、P2、P3 各代表一頁：一個 Canvas 及跟在它後面的內容區塊。',
  },
  'en-US': {
    title: 'Three ways to save',
    desc: 'A full save rewrites the whole file. Both incremental writes only append complete blocks to the end of the file, and the Header stays as it was at the last full save.',
    start: 'Start of file',
    end: 'End of file',
    whole: 'Whole file replaced',
    sep: ', ',
    modes: [
      { title: 'Full save', text: 'Write a temporary file first, verify it, then replace the original file as a whole. The new file is compact, and the statistics in the Header are recomputed.' },
      { title: 'Append to the last Canvas', text: 'Each time the pen lifts, that stroke is appended to the end of the file as a complete block; it belongs to the last Canvas (page 3). Not a single earlier byte changes.' },
      { title: 'Page append', text: 'After page 2 changes, its complete new version P2′ is appended to the end. The old P2 stays in the file but is no longer shown, and is removed at the next compaction.' },
    ],
    tags: { appended: 'appended', replaced: 'superseded', unchanged: 'unchanged', recomputed: 'recomputed' },
    chipText: (name, tag) => `${name}${tag ? ` (${tag})` : ''}`,
    chipsLabel: chips => `Objects in the file after saving: ${chips.join(', ')}`,
    note: 'P1, P2 and P3 each stand for one page: a Canvas and the content blocks that follow it.',
  },
}

const locale = useLocale()
const t = computed(() => COPY[locale.value])

const chipText = (c: Chip) => t.value.chipText(c.name, c.tag && t.value.tags[c.tag])
</script>

<template>
  <UInkFigure
    :title="t.title"
    :desc="t.desc"
  >
    <div class="usm">
      <div class="usm-axis" aria-hidden="true">
        <span>{{ t.start }}</span>
        <svg viewBox="0 0 100 10" preserveAspectRatio="none"><path d="M0 5 H99" /></svg>
        <span>{{ t.end }}</span>
      </div>

      <ol class="usm-list">
        <li v-for="(m, i) in MODES" :key="i" class="usm-mode">
          <div class="usm-info">
            <span class="usm-title">{{ t.modes[i].title }}</span>
            <span class="usm-rule">{{ m.rules.join(t.sep) }}</span>
            <span class="usm-text">{{ t.modes[i].text }}</span>
          </div>

          <div class="usm-file" :class="{ 'is-whole': m.whole }">
            <span v-if="m.whole" class="usm-whole">{{ t.whole }}</span>
            <ol class="usm-chips" :aria-label="t.chipsLabel(m.chips.map(chipText))">
              <li
                v-for="(c, j) in m.chips"
                :key="j"
                class="usm-chip"
                :class="{
                  'is-block': c.block,
                  'is-header': c.name === 'Header',
                  'is-old': c.tag === 'replaced',
                  'is-new': c.tag === 'appended',
                }"
              >
                <span class="usm-chip__name">{{ c.name }}</span>
                <span v-if="c.tag" class="usm-chip__tag">{{ t.tags[c.tag] }}</span>
              </li>
            </ol>
          </div>
        </li>
      </ol>

      <p class="usm-note">{{ t.note }}</p>
    </div>
  </UInkFigure>
</template>

<style scoped>
.usm {
  display: grid;
  gap: 14px;
}

.usm-list,
.usm-chips {
  margin: 0;
  padding: 0;
  list-style: none;
}

/* 文件方向：左边是开头，右边是末尾 */
.usm-axis {
  display: none;
  gap: 8px;
  align-items: center;
  color: var(--uink-text3);
  font-size: 12px;
}

.usm-axis svg {
  flex: 1;
  height: 10px;
}

.usm-axis path {
  fill: none;
  stroke: var(--uink-stroke);
  stroke-width: 1;
  stroke-dasharray: 3 3;
  vector-effect: non-scaling-stroke;
}

.uink-fig .usm-mode {
  display: grid;
  gap: 10px;
  margin: 0;
  padding: 14px 0;
  border-top: 1px solid var(--uink-line);
}

.uink-fig .usm-mode:first-child {
  border-top: 0;
  padding-top: 0;
}

.usm-info {
  display: grid;
  gap: 2px;
}

.usm-title {
  color: var(--uink-text);
  font-size: 14px;
  font-weight: 600;
}

.usm-rule {
  color: var(--uink-text3);
  font-size: 12px;
}

.usm-text {
  color: var(--uink-text2);
  font-size: 13px;
  line-height: 1.6;
}

.usm-file {
  display: grid;
  gap: 6px;
  justify-items: start;
}

/* 完整保存：整个新文件框在一起 */
.usm-file.is-whole {
  justify-self: start;
  padding: 8px 10px 10px;
  border: 1.5px solid var(--uink-accent);
  border-radius: 12px;
}

.usm-whole {
  color: var(--uink-accent);
  font-size: 12px;
  font-weight: 600;
}

.usm-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  align-items: stretch;
}

.uink-fig .usm-chip {
  display: grid;
  gap: 2px;
  align-content: center;
  justify-items: start;
  min-width: 52px;
  margin: 0;
  padding: 6px 10px;
  border: 1.5px solid var(--uink-stroke);
  border-radius: 10px;
  background: var(--uink-paper);
}

.uink-fig .usm-chip.is-header {
  border-color: var(--uink-line);
  background: var(--uink-surface);
}

/* 内容块：比页面小一号 */
.uink-fig .usm-chip.is-block {
  min-width: 0;
  padding: 4px 8px;
  border-width: 1px;
  border-color: var(--uink-line);
}

.uink-fig .usm-chip.is-old {
  border-style: dashed;
  opacity: 0.5;
}

.usm-chip.is-old .usm-chip__name {
  text-decoration: line-through;
}

.uink-fig .usm-chip.is-new {
  border: 1.5px solid var(--uink-accent);
}

.usm-chip__name {
  color: var(--uink-text);
  font-size: 13.5px;
  font-weight: 600;
  white-space: nowrap;
}

.usm-chip.is-block .usm-chip__name {
  font-size: 13px;
  font-weight: 400;
}

.usm-chip__tag {
  color: var(--uink-text2);
  font-size: 12px;
  white-space: nowrap;
}

.usm-chip.is-new .usm-chip__tag {
  color: var(--uink-accent);
  font-weight: 600;
}

.usm-note {
  margin: 0;
  color: var(--uink-text2);
  font-size: 13px;
  line-height: 1.6;
}

/* 宽栏：左边说明，右边是保存后的文件 */
@container (min-width: 640px) {
  .usm-axis {
    display: flex;
    margin-left: calc(210px + 18px);
  }

  .uink-fig .usm-mode {
    grid-template-columns: 210px minmax(0, 1fr);
    gap: 18px;
    align-items: center;
  }
}
</style>
