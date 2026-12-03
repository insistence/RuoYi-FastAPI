<template>
  <el-dropdown
    trigger="click"
    @command="appStore.setSize"
  >
    <button
      class="size-trigger"
      type="button"
      :aria-label="$t('layout:navbar.size')"
    >
      <FontSizeOutlined aria-hidden="true" />
    </button>
    <template #dropdown>
      <el-dropdown-menu>
        <el-dropdown-item
          v-for="item of sizeOptions"
          :key="item.value"
          :disabled="size === item.value"
          :command="item.value"
        >
          {{ item.label }}
        </el-dropdown-item>
      </el-dropdown-menu>
    </template>
  </el-dropdown>
</template>

<script lang="ts" setup>
import { FontSizeOutlined } from '@ant-design/icons-vue'
import { t } from '@/i18n/adapter'
import useAppStore from '@/store/modules/app'

const appStore = useAppStore()
const size = computed(() => appStore.size)
const sizeOptions = computed(
  () =>
    [
      { label: t('layout:size.large'), value: 'large' },
      { label: t('layout:size.default'), value: 'default' },
      { label: t('layout:size.small'), value: 'small' },
    ] as const
)
</script>
