<script setup lang="ts">
import { withBase } from 'vuepress/client'
import { useCommunityCopy } from './copy'
import './community.css'

/** 赞助我们：说明文字来自页面 Markdown（默认插槽，便于翻译），收款码图片缩到约半栏宽放在面板右侧。 */
const t = useCommunityCopy()
</script>

<template>
  <div class="cm-donate">
    <div class="cm-donate-text">
      <slot />
    </div>
    <div class="cm-donate-image">
      <!-- 写明原图尺寸（1300×920），图片加载前也按比例占位，面板高度不跳动 -->
      <img :src="withBase('/SettingSponsor.png')" :alt="t.sponsorImageAlt" width="1300" height="920" loading="lazy" decoding="async">
    </div>
  </div>
</template>
