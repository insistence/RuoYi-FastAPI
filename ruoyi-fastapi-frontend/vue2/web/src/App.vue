<template>
  <div id="app">
    <a-config-provider :locale="componentLocale.ant"><router-view /></a-config-provider>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import { componentLocales } from '@/i18n/components'
import { localeState, resolveRouteTitle } from '@/i18n/adapter'
import { ConfigProvider as AConfigProvider } from 'ant-design-vue'

import { refreshDeviceTimezone } from '@/utils/time'
import { applyGlassAccent } from '@/utils/glassTheme'
import store from '@/store'

export default defineComponent({
  name: 'App',
  computed: {
    appearance() {
      return { dark: store.state.settings.isDark, seed: store.state.settings.theme }
    },
    pageTitle() {
      return resolveRouteTitle(this.$route)
    },
    componentLocale() {
      return componentLocales[localeState.locale] ?? componentLocales['zh-CN']
    },
  },
  watch: {
    appearance: {
      immediate: true,
      handler({ dark, seed }: { dark: boolean; seed: string }) {
        document.documentElement.classList.toggle('dark', dark)
        applyGlassAccent(seed, dark)
      },
    },
    pageTitle: {
      immediate: true,
      handler(title: string) {
        this.$store.dispatch('settings/setTitle', title)
      },
    },
  },
  components: { AConfigProvider },
  mounted() {
    window.addEventListener('storage', this.syncAppearance)
    window.addEventListener('focus', refreshDeviceTimezone)
    document.addEventListener('visibilitychange', this.refreshTimezoneOnVisible)
  },
  beforeDestroy() {
    window.removeEventListener('storage', this.syncAppearance)
    window.removeEventListener('focus', refreshDeviceTimezone)
    document.removeEventListener('visibilitychange', this.refreshTimezoneOnVisible)
  },
  methods: {
    syncAppearance(event: StorageEvent) {
      if (
        event.storageArea === localStorage &&
        (event.key === 'vueuse-color-scheme' || event.key === null)
      )
        store.commit('settings/CHANGE_SETTING', { key: 'isDark', value: event.newValue === 'dark' })
    },
    refreshTimezoneOnVisible() {
      if (document.visibilityState === 'visible') refreshDeviceTimezone()
    },
  },
})
</script>
