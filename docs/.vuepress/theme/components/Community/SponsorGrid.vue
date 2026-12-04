<script setup lang="ts">
import { SPONSORS } from './data'
import './community.css'

/** 赞助者名单：名字与金额原样显示，顺序同 data.ts。 */
</script>

<template>
  <ul class="cm-sponsors">
    <li v-for="(sponsor, index) in SPONSORS" :key="index" class="cm-sponsor">
      <span class="cm-sponsor-name">{{ sponsor.name }}</span>
      <span class="cm-sponsor-amount">{{ sponsor.amount }}</span>
    </li>
  </ul>
</template>
