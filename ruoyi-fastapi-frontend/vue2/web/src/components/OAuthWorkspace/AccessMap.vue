<template>
  <div class="access-map">
    <div class="access-node">
      <span class="node-label">{{ $t('common:apply') }}</span>
      <strong>{{ application || $t('oauth:workspace.unnamed') }}</strong>
      <small>{{ applicationType }}</small>
    </div>
    <div
      class="access-link"
      aria-hidden="true"
    >
      <span>{{ $t('oauth:workspace.requests') }}</span>
      <i
        class="el-icon el-icon-right"
        aria-hidden="true"
      ></i>
    </div>
    <div class="access-node">
      <span class="node-label">{{ $t('system:permission.title') }}</span>
      <strong>{{ permissionSummary }}</strong>
      <small>{{ permissionHint }}</small>
    </div>
    <div
      class="access-link"
      aria-hidden="true"
    >
      <span>{{ $t('oauth:workspace.access') }}</span>
      <i
        class="el-icon el-icon-right"
        aria-hidden="true"
      ></i>
    </div>
    <div class="access-node">
      <span class="node-label">{{ $t('common:service') }}</span>
      <strong>{{ resourceSummary }}</strong>
      <small>{{ resourceHint }}</small>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { t } from '@/i18n/adapter'

import { computed } from 'vue'
const props = defineProps({
  application: { type: String, default: '' },
  type: { type: String, default: 'confidential' },
  permissions: { type: Array, default: () => [] },
  resources: { type: Array, default: () => [] },
})

const applicationType = computed(() =>
  props.type === 'public'
    ? t('oauth:workspace.webOrMobileApplication')
    : t('oauth:workspace.backendServiceApplication')
)
const permissionSummary = computed(
  () => props.permissions.slice(0, 2).join('、') || t('oauth:workspace.notSelected')
)
const permissionHint = computed(() =>
  props.permissions.length > 2
    ? t('oauth:workspace.valueMorePermissions', { value0: props.permissions.length - 2 })
    : t('oauth:workspace.informationTheApplicationCanRequest')
)
const resourceSummary = computed(
  () => props.resources.slice(0, 2).join('、') || t('oauth:shared.identityInformationOnly')
)
const resourceHint = computed(() =>
  props.resources.length > 2
    ? t('oauth:workspace.valueMoreServices', { value0: props.resources.length - 2 })
    : t('oauth:workspace.resourcesTheTokenCanAccess')
)
</script>

<style scoped>
.access-map {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 84px minmax(0, 1fr) 84px minmax(0, 1fr);
  align-items: stretch;
}

.access-node {
  min-width: 0;
  padding: 14px 16px;
  background: var(--oauth-fill-color-lighter);
  border: 1px solid var(--oauth-border-color-lighter);
  border-radius: 8px;
}

.node-label {
  display: block;
  margin-bottom: 7px;
  color: var(--oauth-color-primary);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.1em;
}

.access-node strong,
.access-node small {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.access-node strong {
  color: var(--oauth-text-color-primary);
  font-size: 14px;
}

.access-node small {
  margin-top: 5px;
  color: var(--oauth-text-color-secondary);
  font-size: 12px;
}

.access-link {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  color: var(--oauth-text-color-secondary);
  font-size: 12px;
}

@media (max-width: 768px) {
  .access-map {
    grid-template-columns: 1fr;
  }

  .access-link {
    min-height: 34px;
    transform: rotate(90deg);
  }
}
</style>
