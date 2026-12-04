<script setup lang="ts">
import { onMounted, ref } from 'vue'

/** GitHub 头像；加载失败（国内网络常见）时显示名字首字的圆形占位，不出现破图。 */
const props = defineProps<{
  login: string
  name: string
  alt: string
  /** 实际显示尺寸（px），按 2 倍请求以适配高分屏 */
  size: number
}>()

const failed = ref(false)
const img = ref<HTMLImageElement | null>(null)

// 服务端渲染的 <img> 可能在水合前就已加载失败，此时 @error 不会再触发，挂载后补查一次。
onMounted(() => {
  if (img.value?.complete && img.value.naturalWidth === 0)
    failed.value = true
})
</script>

<template>
  <span class="cm-avatar">
    <span v-if="failed" class="cm-avatar-fallback" aria-hidden="true">{{ Array.from(props.name)[0]?.toUpperCase() }}</span>
    <img
      v-else
      ref="img"
      :src="`https://github.com/${props.login}.png?size=${props.size * 2}`"
      :alt="props.alt"
      :width="props.size"
      :height="props.size"
      loading="lazy"
      decoding="async"
      referrerpolicy="no-referrer"
      @error="failed = true"
    >
  </span>
</template>
