<template>
  <component
    v-if="glyph"
    :is="glyph"
    class="svg-icon menu-glyph"
    aria-hidden="true"
  />
  <svg-icon
    v-else
    :icon-class="name"
  />
</template>

<script setup lang="ts">
import type { Component } from 'vue'
import {
  Bell,
  Briefcase,
  Brush,
  Coin,
  Connection,
  DataAnalysis,
  Document,
  EditPen,
  Folder,
  Grid,
  Guide,
  Key,
  Link,
  List,
  Lock,
  Memo,
  Monitor,
  Notebook,
  House,
  Operation,
  SetUp,
  Setting,
  Timer,
  Tickets,
  User,
  View,
} from '@element-plus/icons-vue'

const props = defineProps<{ name: string }>()
const icons: Record<string, Component> = {
  dashboard: House,
  system: Setting,
  monitor: Monitor,
  tool: Briefcase,
  guide: Guide,
  user: User,
  peoples: User,
  'tree-table': List,
  tree: Connection,
  post: Briefcase,
  dict: Notebook,
  edit: EditPen,
  message: Bell,
  log: Tickets,
  documentation: Folder,
  component: Grid,
  oauth: Lock,
  online: View,
  job: Timer,
  druid: DataAnalysis,
  server: Monitor,
  redis: Coin,
  'redis-list': Memo,
  chart: DataAnalysis,
  form: Document,
  build: Brush,
  code: SetUp,
  swagger: Link,
  logininfor: Timer,
  client: Monitor,
  resource: Folder,
  scope: Operation,
  session: Tickets,
  grant: Key,
  key: Key,
}
const glyph = computed(() => (Object.hasOwn(icons, props.name) ? icons[props.name] : undefined))
</script>
