<script setup lang="ts">
import { computed } from 'vue'
import type { Locale } from '../../../../i18n/locales'
import { useLocale } from '../../../../i18n/useLocale'
import UInkFigure from '../UInkFigure.vue'
import { sweepPath, type InkPoint, type Nib } from '../geometry'

// 荧光笔：1:8 竖直矩形笔尖，width = 24 → 3 × 24（common/nib.md）；opacity 取 ink.md 示例的 0.4
const NIB: Nib = { shape: 1, aspect: 0.125, orientation: 0 }
const OPACITY = 0.4
const W = 24

// 一笔写到右端后折返，再向右写一行：相邻两段的覆盖区域有重叠
const PTS: InkPoint[] = [
  { x: 24, y: 34, width: W },
  { x: 236, y: 34, width: W },
  { x: 44, y: 54, width: W },
  { x: 228, y: 76, width: W },
]

// 正确：整条覆盖区域作为一个 path（非零环绕取并集），只合成一次
const WHOLE = sweepPath(PTS, NIB)
// 错误：每段单独合成一次，重叠处叠了两层
const SEGMENTS = PTS.slice(1).map((p, i) => sweepPath([PTS[i], p], NIB))

// 被荧光笔覆盖的“文字”：灰色线稿，只为显示荧光笔是半透明的
const TEXT_LINES = 'M30 34 H226 M52 54 H210 M36 76 H220'

const PANELS = [{ key: 'whole' }, { key: 'segments' }] as const

type PanelText = { name: string, note: string, label: string }

const COPY: Record<Locale, {
  title: string
  desc: (opacity: number) => string
  panels: Record<typeof PANELS[number]['key'], PanelText>
}> = {
  'zh-CN': {
    title: '荧光笔整体合成',
    desc: opacity => `荧光笔（opacity ${opacity}）必须先算出整条笔迹覆盖的区域，再作为一个整体叠到画面上；逐段叠加会在笔迹折返处叠出深色（INK-10）。`,
    panels: {
      whole: {
        name: '正确：整条合成一次',
        note: '先求出整条笔迹的覆盖区域，再一次叠到画面上，重叠处颜色不变。',
        label: '整条合成的荧光笔：三段笔迹相互重叠，但颜色深浅一致',
      },
      segments: {
        name: '错误：逐段合成',
        note: '每段各叠一次，折返和拐点处叠了两层，颜色变深。',
        label: '逐段合成的荧光笔：相邻两段重叠的地方颜色更深，虚线圈标出折返处',
      },
    },
  },
  'zh-TW': {
    title: '螢光筆整體合成',
    desc: opacity => `螢光筆（opacity ${opacity}）必須先算出整條筆跡覆蓋的區域，再作為一個整體疊到畫面上；逐段疊加會在筆跡折返處疊出深色（INK-10）。`,
    panels: {
      whole: {
        name: '正確：整條合成一次',
        note: '先求出整條筆跡的覆蓋區域，再一次疊到畫面上，重疊處顏色不變。',
        label: '整條合成的螢光筆：三段筆跡相互重疊，但顏色深淺一致',
      },
      segments: {
        name: '錯誤：逐段合成',
        note: '每段各疊一次，折返和轉折處疊了兩層，顏色變深。',
        label: '逐段合成的螢光筆：相鄰兩段重疊的地方顏色更深，虛線圈標出折返處',
      },
    },
  },
  'en-US': {
    title: 'Compositing a highlighter as a whole',
    desc: opacity => `To render a highlighter stroke (opacity ${opacity}), the reader must first compute the area covered by the entire stroke, then composite that area onto the canvas once; compositing segment by segment darkens the places where the stroke doubles back (INK-10).`,
    panels: {
      whole: {
        name: 'Correct: composite the whole stroke once',
        note: 'The area covered by the whole stroke is computed first and composited once, so overlaps keep the same color.',
        label: 'Highlighter composited as a whole: the three segments overlap, but the color is even',
      },
      segments: {
        name: 'Wrong: composite each segment',
        note: 'Each segment is composited separately, so turns and corners get two layers and look darker.',
        label: 'Highlighter composited segment by segment: overlaps between adjacent segments are darker; the dashed circle marks a turn',
      },
    },
  },
}

const locale = useLocale()
const t = computed(() => COPY[locale.value])
</script>

<template>
  <UInkFigure :title="t.title" :desc="t.desc(OPACITY)">
    <div class="uhc">
      <figure v-for="p in PANELS" :key="p.key" class="uf-panel">
        <svg viewBox="0 0 260 104" role="img" :aria-label="t.panels[p.key].label">
          <path :d="TEXT_LINES" class="uf-art uhc-text" />
          <path
            v-if="p.key === 'whole'"
            :d="WHOLE"
            class="uf-fill-yellow"
            :fill-opacity="OPACITY"
            fill-rule="nonzero"
          />
          <template v-else>
            <path
              v-for="(d, i) in SEGMENTS"
              :key="i"
              :d="d"
              class="uf-fill-yellow"
              :fill-opacity="OPACITY"
              fill-rule="nonzero"
            />
            <!-- 标出第一次折返处的深色重叠 -->
            <circle cx="222" cy="40" r="24" class="uf-art uf-art--thin uf-art--dash" />
          </template>
        </svg>
        <figcaption class="uf-panel__cap">
          <span class="uf-panel__name">{{ t.panels[p.key].name }}</span>
          <span>{{ t.panels[p.key].note }}</span>
        </figcaption>
      </figure>
    </div>
  </UInkFigure>
</template>

<style scoped>
.uhc {
  display: grid;
  gap: 20px 24px;
}

@container (min-width: 560px) {
  .uhc {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.uhc svg {
  border: 1px solid var(--uink-line);
  border-radius: 10px;
  background: var(--uink-paper);
}

.uhc-text {
  stroke-width: 3;
}

/* 主题会给 figure 内的 figcaption 加居中与字号，这里还原 */
.uink-fig .uf-panel .uf-panel__cap {
  display: grid;
  gap: 3px;
  margin: 0;
  font-size: 13px;
  text-align: left;
}
</style>
