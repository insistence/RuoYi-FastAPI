<template>
  <a-config-provider
    :component-size="appStore.size === 'default' ? 'middle' : appStore.size"
    :locale="componentLocale.ant"
    :theme="antTheme"
  >
    <el-config-provider :locale="componentLocale.element">
      <router-view />
    </el-config-provider>
  </a-config-provider>
</template>

<script lang="ts" setup>
import { getComponentLocales } from '@/i18n/components'
import { localeState, resolveRouteTitle } from '@/i18n/adapter'
import { ConfigProvider as AConfigProvider, theme as ant } from 'ant-design-vue'
import { computed, shallowRef } from 'vue'
import useSettingsStore from '@/store/modules/settings'
import useAppStore from '@/store/modules/app'
import { handleThemeStyle } from '@/utils/theme'
import { readGlassAntTokens } from '@/utils/glassTheme'
import { refreshDeviceTimezone } from '@/utils/time'

const componentLocale = computed(() => getComponentLocales(localeState.locale))
const route = useRoute()
const appStore = useAppStore()
const settingsStore = useSettingsStore()
const antTokens = shallowRef<ReturnType<typeof readGlassAntTokens>>()
const glassDarkAlgorithm: typeof ant.darkAlgorithm = (seed) => ({
  ...ant.darkAlgorithm(seed),
  colorPrimary: seed.colorPrimary,
})
const antTheme = computed(() => ({
  algorithm: settingsStore.isDark ? glassDarkAlgorithm : ant.defaultAlgorithm,
  token: antTokens.value,
}))
watch(
  [() => settingsStore.isDark, () => settingsStore.theme],
  ([dark, theme]) => {
    document.documentElement.classList.toggle('dark', dark)
    handleThemeStyle(theme)
    antTokens.value = readGlassAntTokens()
  },
  { immediate: true, flush: 'sync' }
)
watch(
  [() => resolveRouteTitle(route), () => settingsStore.dynamicTitle],
  ([title]) => settingsStore.setTitle(title),
  { immediate: true }
)

/** 页面重新可见时同步设备时区。 */
function refreshTimezoneOnVisible() {
  if (document.visibilityState === 'visible') {
    refreshDeviceTimezone()
  }
}

onMounted(() => {
  window.addEventListener('focus', refreshDeviceTimezone)
  document.addEventListener('visibilitychange', refreshTimezoneOnVisible)
})
onUnmounted(() => {
  window.removeEventListener('focus', refreshDeviceTimezone)
  document.removeEventListener('visibilitychange', refreshTimezoneOnVisible)
})
</script>
