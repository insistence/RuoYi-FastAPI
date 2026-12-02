<template>
  <i
    v-if="glyph"
    :class="['menu-glyph', 'el-icon-' + glyph]"
    aria-hidden="true"
  />
  <svg-icon
    v-else
    :icon-class="name"
    aria-hidden="true"
  />
</template>
<script lang="ts">
import { defineComponent } from 'vue'

const glyphs: Record<string, string> = {
  dashboard: 'house',
  system: 'setting',
  monitor: 'monitor',
  tool: 'suitcase',
  guide: 'guide',
  user: 'user',
  peoples: 'user',
  'tree-table': 'tickets',
  tree: 'connection',
  post: 'suitcase',
  dict: 'notebook-2',
  edit: 'edit',
  message: 'bell',
  log: 'tickets',
  documentation: 'folder',
  component: 's-grid',
  oauth: 'lock',
  online: 'view',
  job: 'timer',
  druid: 'data-analysis',
  server: 'monitor',
  redis: 'coin',
  'redis-list': 'document-copy',
  chart: 'data-analysis',
  form: 'document',
  build: 'brush',
  code: 'set-up',
  swagger: 'link',
  logininfor: 'timer',
  client: 'monitor',
  resource: 'folder',
  scope: 'set-up',
  session: 'tickets',
  grant: 'key',
  key: 'key',
}

export default defineComponent({
  props: { name: { type: String, required: true } },
  computed: {
    glyph(): string | undefined {
      return Object.prototype.hasOwnProperty.call(glyphs, this.name) ? glyphs[this.name] : undefined
    },
  },
})
</script>
