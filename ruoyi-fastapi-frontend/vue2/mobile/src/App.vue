<script lang="ts">
import type Vue from 'vue'
import type { ComponentOptions } from 'vue'
import { i18n, refreshDeviceLocale } from '@/i18n'
import { refreshDeviceTimezone } from '@/utils/time'
import config from './config'
import { getToken } from '@/utils/auth'

export default {
  globalData: { config },
  onLaunch(this: Vue) {
    i18n.initialize(Boolean(getToken()))
    //#ifdef H5
    if (!getToken()) this.$tab.reLaunch('/pages/login')
    //#endif
  },
  onShow() {
    refreshDeviceTimezone()
    refreshDeviceLocale()
  },
} satisfies ComponentOptions<Vue>
</script>

<style>
/* Global Reset for UniApp/Mobile */
page,
body {
  height: 100%;
  min-height: 100%;
  overflow-x: hidden;
}

/* Global box-sizing for consistency with Tailwind preflight */
page,
view,
scroll-view,
image,
text,
button,
input,
textarea,
label,
navigator {
  box-sizing: border-box;
}

/* Hide scrollbar for Chrome/Safari/Webkit */
::-webkit-scrollbar {
  display: none;
  width: 0 !important;
  height: 0 !important;
  -webkit-appearance: none;
  background: transparent;
}
</style>
