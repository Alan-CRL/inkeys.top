<script setup lang="ts">
import { computed } from 'vue'
import type { LinkGroup } from './data'
import { LINKS } from './data'
import { useCommunityCopy } from './copy'
import { ICONS } from './icons'
import './community.css'

/** 分组列表面板：一行一项（单色图标、名称与说明、号码或域名、外链箭头），整行可点击。 */
const props = defineProps<{
  group: LinkGroup
}>()

const t = useCommunityCopy()
const items = computed(() => LINKS[props.group] ?? [])
</script>

<template>
  <div class="cm-panel">
    <a
      v-for="item in items"
      :key="item.key"
      class="cm-row no-icon"
      :href="item.href"
      target="_blank"
      rel="noopener noreferrer"
    >
      <svg class="cm-icon" :viewBox="ICONS[item.icon].viewBox" aria-hidden="true" v-html="ICONS[item.icon].body" />
      <span class="cm-text">
        <span class="cm-title">{{ t.links[item.key]?.title }}</span>
        <span v-if="t.links[item.key]?.desc" class="cm-desc">{{ t.links[item.key]?.desc }}</span>
      </span>
      <span class="cm-value">
        <span v-if="item.value" class="cm-value-text">{{ item.value }}</span>
        <svg class="cm-arrow" :viewBox="ICONS.arrow.viewBox" aria-hidden="true" v-html="ICONS.arrow.body" />
      </span>
      <span class="sr-only">{{ t.newTab }}</span>
    </a>
  </div>
</template>
