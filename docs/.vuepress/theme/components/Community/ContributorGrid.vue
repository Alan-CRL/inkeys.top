<script setup lang="ts">
import { AUTHOR, CONTRIBUTORS } from './data'
import { useCommunityCopy } from './copy'
import CommunityAvatar from './CommunityAvatar.vue'
import './community.css'

/** 作者横向大卡 + 其余贡献者网格（桌面 4 列，窄屏 2 列）；角色用文字，不用 emoji。 */
const t = useCommunityCopy()
</script>

<template>
  <div class="cm-contributors">
    <a
      class="cm-author no-icon"
      :href="`https://github.com/${AUTHOR.login}`"
      target="_blank"
      rel="noopener noreferrer"
    >
      <CommunityAvatar :login="AUTHOR.login" :name="AUTHOR.name" :alt="t.avatarAlt(AUTHOR.name)" :size="72" />
      <span class="cm-author-text">
        <span class="cm-author-name">
          {{ AUTHOR.name }}
          <span class="cm-badge">{{ t.author.badge }}</span>
        </span>
        <span class="cm-author-desc">{{ t.author.desc }}</span>
      </span>
      <span class="sr-only">{{ t.newTab }}</span>
    </a>
    <div class="cm-people">
      <a
        v-for="person in CONTRIBUTORS"
        :key="person.login"
        class="cm-person no-icon"
        :href="`https://github.com/${person.login}`"
        target="_blank"
        rel="noopener noreferrer"
      >
        <CommunityAvatar :login="person.login" :name="person.name" :alt="t.avatarAlt(person.name)" :size="40" />
        <span class="cm-person-name">{{ person.name }}</span>
        <span class="cm-person-roles">{{ person.roles.map(role => t.roles[role]).join(t.roleSeparator) }}</span>
        <span class="sr-only">{{ t.newTab }}</span>
      </a>
    </div>
  </div>
</template>
