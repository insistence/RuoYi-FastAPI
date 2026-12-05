<template>
  <div class="dashboard-home">
    <nav
      v-if="canReadLogs"
      class="home-views"
      :aria-label="$t('analytics:views')"
    >
      <router-link
        v-slot="{ href, navigate }"
        custom
        :to="destination('workspace')"
      >
        <a
          :href="href"
          :aria-current="analytics ? undefined : 'page'"
          @click="navigate"
        >
          <AppstoreOutlined />{{ $t('analytics:workspace') }}
        </a>
      </router-link>
      <router-link
        v-slot="{ href, navigate }"
        custom
        :to="destination('analytics')"
      >
        <a
          :href="href"
          :aria-current="analytics ? 'page' : undefined"
          @click="navigate"
        >
          <AreaChartOutlined />{{ $t('analytics:overview') }}
        </a>
      </router-link>
    </nav>
    <Analytics v-if="canReadLogs && analytics" />
    <Workspace v-else />
  </div>
</template>

<script setup lang="ts">
import { computed, defineAsyncComponent, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { AppstoreOutlined, AreaChartOutlined } from '@ant-design/icons-vue'
import { checkPermi } from '@/utils/permission'
import Workspace from './index.vue'

defineOptions({ name: 'Index' })
defineProps<{ analytics: boolean }>()
const Analytics = defineAsyncComponent(() => import('./Analytics.vue'))
const route = useRoute()
const router = useRouter()
const canReadLogs = computed(() => checkPermi(['monitor:logininfor:list']))

function destination(view: 'workspace' | 'analytics') {
  const query = { ...route.query }
  if (view === 'analytics') query.view = view
  else delete query.view
  return { path: '/index', query, hash: route.hash }
}

watch(
  () => !canReadLogs.value && route.name === 'Index' && route.query.view === 'analytics',
  (denied) => {
    if (denied) void router.replace(destination('workspace'))
  },
  { immediate: true }
)
</script>

<style scoped>
.dashboard-home {
  --home-gap: var(--workspace-inset, 16px);
  container-type: inline-size;
}
.home-views {
  display: flex;
  align-items: center;
  gap: 4px;
  margin: var(--home-gap) var(--home-gap) 0;
}
.home-views a {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  min-height: 33px;
  padding: 4px 13px;
  border: 1px solid transparent;
  border-radius: 8px;
  color: var(--ui-text-muted);
  font-size: 14px;
  font-weight: 520;
  line-height: 1.5;
  text-decoration: none;
}
.home-views a:hover {
  color: var(--ui-accent-hover);
}
.home-views a[aria-current='page'] {
  color: var(--ui-accent);
  background: var(--ui-surface-raised);
  border-color: var(--ui-glass-edge);
  box-shadow: var(--ui-glass-shadow);
}
.home-views a:focus-visible {
  outline: 2px solid var(--ui-focus-ring);
  outline-offset: 2px;
}
</style>
