<script setup lang="ts">
import { computed } from 'vue'
import type { Locale } from '../../../../i18n/locales'
import { useLocale } from '../../../../i18n/useLocale'
import UInkFigure from '../UInkFigure.vue'

type Col = 'main' | 'pack' | 'temp'

// kind / ver 是稳定的 key，显示文字从 COPY 取
interface Temp {
  kind: 'pack' | 'main'
  pack?: string[]
  ver?: 'new'
}

interface Step {
  rules: string
  main: { ver: 'old' | 'new', refs: string[] }
  pack: string[]
  removed?: string[]
  temp: Temp[]
  changed: Col[]
}

// 旧主文件引用 A、B，新主文件改为引用 B、C；每一步磁盘上的主文件都能找到自己引用的资源（EXTRA-12–EXTRA-16）
const OLD = { ver: 'old' as const, refs: ['A', 'B'] }
const NEW = { ver: 'new' as const, refs: ['B', 'C'] }

const STEPS: Step[] = [
  {
    rules: 'EXTRA-12',
    main: OLD,
    pack: ['A', 'B'],
    temp: [],
    changed: [],
  },
  {
    rules: 'EXTRA-13',
    main: OLD,
    pack: ['A', 'B'],
    temp: [{ kind: 'pack', pack: ['A', 'B', 'C'] }],
    changed: ['temp'],
  },
  {
    rules: 'EXTRA-14',
    main: OLD,
    pack: ['A', 'B'],
    temp: [{ kind: 'pack', pack: ['A', 'B', 'C'] }, { kind: 'main', ver: 'new' }],
    changed: ['temp'],
  },
  {
    rules: 'EXTRA-15',
    main: OLD,
    pack: ['A', 'B', 'C'],
    temp: [{ kind: 'main', ver: 'new' }],
    changed: ['pack', 'temp'],
  },
  {
    rules: 'EXTRA-15',
    main: NEW,
    pack: ['A', 'B', 'C'],
    temp: [],
    changed: ['main', 'temp'],
  },
  {
    rules: 'EXTRA-16',
    main: NEW,
    pack: ['B', 'C'],
    removed: ['A'],
    temp: [],
    changed: ['pack'],
  },
]

const COLS: { key: Col, file?: string }[] = [
  { key: 'main', file: 'lesson.uink' },
  { key: 'pack', file: 'lesson.uink.extra' },
  { key: 'temp' },
]

// steps 按 STEPS 的顺序排列
const COPY: Record<Locale, {
  title: string
  desc: string
  stepHead: string
  cols: Record<Col, string>
  steps: { title: string, text: string }[]
  ver: Record<'old' | 'new', string>
  refs: (refs: string[]) => string
  none: string
  tempKinds: Record<Temp['kind'], string>
}> = {
  'zh-CN': {
    title: '资源包的提交顺序',
    desc: '完整保存时先换资源包、最后换主文件。A、B、C 代表资源包里的图片：无论在哪一步中断，磁盘上的主文件都能找到它引用的资源。',
    stepHead: '步骤',
    cols: { main: '主文件', pack: '资源包', temp: '临时文件' },
    steps: [
      { title: '开始保存', text: '旧主文件引用 A、B；这次保存后改为引用 B、C。' },
      { title: '准备临时资源包', text: '内容是新旧两版引用的并集 A、B、C，写完后校验。' },
      { title: '生成临时主文件', text: '生成并校验新主文件，但先不替换。' },
      { title: '替换资源包', text: '资源包先换成并集；旧主文件需要的 A、B 仍然都在。' },
      { title: '原子替换主文件', text: '最后一步替换主文件；新主文件需要的 B、C 已经在包里。' },
      { title: '清理', text: '主文件替换成功后，才删除不再被引用的 A；这一步可以以后再做。' },
    ],
    ver: { old: '旧版', new: '新版' },
    refs: refs => `引用 ${refs.join('、')}`,
    none: '无',
    tempKinds: { pack: '资源包', main: '主文件' },
  },
  'zh-TW': {
    title: '資源包的提交順序',
    desc: '完整儲存時先換資源包、最後換主檔案。A、B、C 代表資源包裡的圖片：無論在哪一步中斷，磁碟上的主檔案都能找到它參照的資源。',
    stepHead: '步驟',
    cols: { main: '主檔案', pack: '資源包', temp: '暫存檔案' },
    steps: [
      { title: '開始儲存', text: '舊主檔案參照 A、B；這次儲存後改為參照 B、C。' },
      { title: '準備暫存資源包', text: '內容是新舊兩版參照的聯集 A、B、C，寫完後驗證。' },
      { title: '產生暫存主檔案', text: '產生並驗證新主檔案，但先不取代。' },
      { title: '取代資源包', text: '資源包先換成聯集；舊主檔案需要的 A、B 仍然都在。' },
      { title: '以原子操作取代主檔案', text: '最後一步取代主檔案；新主檔案需要的 B、C 已經在包裡。' },
      { title: '清理', text: '主檔案取代成功後，才刪除不再被參照的 A；這一步可以之後再做。' },
    ],
    ver: { old: '舊版', new: '新版' },
    refs: refs => `參照 ${refs.join('、')}`,
    none: '無',
    tempKinds: { pack: '資源包', main: '主檔案' },
  },
  'en-US': {
    title: 'Resource package commit order',
    desc: 'A full save replaces the resource package first and the main file last. A, B and C stand for images in the package: wherever the save is interrupted, the main file on disk can still find every resource it references.',
    stepHead: 'Step',
    cols: { main: 'Main file', pack: 'Resource package', temp: 'Temp files' },
    steps: [
      { title: 'Start saving', text: 'The old main file references A and B; after this save it references B and C.' },
      { title: 'Prepare a temporary package', text: 'It holds the union of both versions\' references, A, B and C, and is verified once written.' },
      { title: 'Write a temporary main file', text: 'Write and verify the new main file, but do not replace the old one yet.' },
      { title: 'Replace the package', text: 'The package is replaced with the union first; A and B, needed by the old main file, are all still there.' },
      { title: 'Atomically replace the main file', text: 'The main file is replaced last; B and C, needed by the new main file, are already in the package.' },
      { title: 'Clean up', text: 'Only after the main file is replaced is the no-longer-referenced A deleted; this can be done later.' },
    ],
    ver: { old: 'Old', new: 'New' },
    refs: refs => `References ${refs.join(', ')}`,
    none: 'None',
    tempKinds: { pack: 'Package', main: 'Main file' },
  },
}

const locale = useLocale()
const t = computed(() => COPY[locale.value])
</script>

<template>
  <UInkFigure :title="t.title" :desc="t.desc">
    <div class="uec">
      <div class="uec-row uec-row--head" aria-hidden="true">
        <span>{{ t.stepHead }}</span>
        <span class="uec-cols">
          <span v-for="c in COLS" :key="c.key">{{ t.cols[c.key] }}<code v-if="c.file" class="uf-code">{{ c.file }}</code></span>
        </span>
      </div>

      <ol class="uec-list">
        <li v-for="(s, i) in STEPS" :key="i" class="uec-row">
          <div class="uec-step">
            <span class="uec-num" aria-hidden="true">{{ i }}</span>
            <div class="uec-step__body">
              <span class="uec-title">{{ t.steps[i].title }}</span>
              <span class="uec-rule">{{ s.rules }}</span>
              <span class="uec-text">{{ t.steps[i].text }}</span>
            </div>
          </div>

          <dl class="uec-cols">
            <div v-for="c in COLS" :key="c.key" class="uec-cell" :class="{ 'is-changed': s.changed.includes(c.key) }">
              <dt>{{ t.cols[c.key] }}</dt>
              <dd v-if="c.key === 'main'">
                <span class="uec-file" :class="{ 'is-new': s.main.ver === 'new' }">{{ t.ver[s.main.ver] }}</span>
                <span class="uec-refs">{{ t.refs(s.main.refs) }}</span>
              </dd>
              <dd v-else-if="c.key === 'pack'">
                <del v-for="r in s.removed" :key="`x${r}`" class="uec-res is-removed">{{ r }}</del>
                <span v-for="r in s.pack" :key="r" class="uec-res">{{ r }}</span>
              </dd>
              <dd v-else>
                <span v-if="!s.temp.length" class="uec-none">{{ t.none }}</span>
                <span v-for="tmp in s.temp" :key="tmp.kind" class="uec-temp">
                  <span class="uec-temp__kind">{{ t.tempKinds[tmp.kind] }}</span>
                  <template v-if="tmp.pack">
                    <span v-for="r in tmp.pack" :key="r" class="uec-res">{{ r }}</span>
                  </template>
                  <span v-else-if="tmp.ver" class="uec-file is-new">{{ t.ver[tmp.ver] }}</span>
                </span>
              </dd>
            </div>
          </dl>
        </li>
      </ol>
    </div>
  </UInkFigure>
</template>

<style scoped>
.uec {
  display: grid;
}

.uec-list {
  margin: 0;
  padding: 0;
  list-style: none;
}

/* 窄栏：每一步是一张卡片，三个文件状态逐行列出 */
.uink-fig .uec-row {
  display: grid;
  gap: 10px;
  margin: 0;
  padding: 12px 0;
  border-top: 1px solid var(--uink-line);
}

.uink-fig .uec-list .uec-row:first-child {
  border-top: 0;
}

.uec-row--head {
  display: none;
}

.uec-step {
  display: grid;
  grid-template-columns: 24px minmax(0, 1fr);
  gap: 10px;
  align-items: start;
}

.uec-num {
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  border: 1px solid var(--uink-stroke);
  border-radius: 50%;
  color: var(--uink-text2);
  font-size: 12px;
}

.uec-step__body {
  display: grid;
  gap: 2px;
}

.uec-title {
  color: var(--uink-text);
  font-size: 14px;
  font-weight: 600;
}

.uec-rule {
  color: var(--uink-text3);
  font-size: 12px;
}

.uec-text {
  color: var(--uink-text2);
  font-size: 13px;
  line-height: 1.6;
}

.uec-cols {
  display: grid;
  gap: 6px;
  margin: 0;
  padding-left: 34px;
}

.uec-cell {
  display: grid;
  grid-template-columns: 4.5em minmax(0, 1fr);
  gap: 8px;
  align-items: center;
  min-height: 34px;
  padding: 4px 8px;
  border: 1px solid transparent;
  border-radius: 8px;
}

/* 这一步发生变化的文件 */
.uec-cell.is-changed {
  border-color: var(--uink-accent);
}

.uec-cell dt {
  color: var(--uink-text2);
  font-size: 13px;
}

.uec-cell dd {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 6px;
  align-items: center;
  margin: 0;
}

.uec-file {
  padding: 2px 10px;
  border: 1.5px solid var(--uink-stroke);
  border-radius: 999px;
  color: var(--uink-text);
  font-size: 13px;
  font-weight: 600;
}

.uec-file.is-new {
  border-color: var(--uink-text3);
  background: var(--uink-surface);
}

.uec-refs {
  color: var(--uink-text2);
  font-size: 12.5px;
}

.uec-res {
  display: inline-grid;
  place-items: center;
  width: 24px;
  height: 24px;
  border: 1.5px solid var(--uink-stroke);
  border-radius: 5px;
  background: var(--uink-paper);
  color: var(--uink-text);
  font-family: var(--vp-font-family-mono, ui-monospace, 'Cascadia Code', Consolas, monospace);
  font-size: 13px;
}

.uec-res.is-removed {
  border-style: dashed;
  color: var(--uink-text3);
  text-decoration: line-through;
  opacity: 0.6;
}

.uec-temp {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 4px;
  align-items: center;
  margin-right: 6px;
}

.uec-temp__kind {
  color: var(--uink-text2);
  font-size: 12.5px;
}

.uec-none {
  color: var(--uink-text3);
  font-size: 13px;
}

/* 宽栏：表格式时间线，左边是步骤，右边三列是此刻磁盘上的文件 */
@container (min-width: 640px) {
  .uink-fig .uec-row {
    grid-template-columns: minmax(0, 1.25fr) minmax(0, 3fr);
    gap: 14px;
    align-items: center;
  }

  .uec-row--head {
    display: grid;
    padding: 0 0 8px;
    border-top: 0;
    border-bottom: 1px solid var(--uink-line);
    color: var(--uink-text2);
    font-size: 13px;
  }

  .uec-row--head .uec-cols span {
    display: grid;
    gap: 2px;
    justify-items: start;
  }

  .uec-cols {
    grid-template-columns: minmax(0, 0.9fr) minmax(0, 1fr) minmax(0, 1.2fr);
    gap: 8px;
    padding-left: 0;
  }

  .uec-cell {
    position: relative;
    display: block;
  }

  /* 宽栏时列名已在表头，dt 只留给读屏软件 */
  .uec-cell dt {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
  }
}
</style>
