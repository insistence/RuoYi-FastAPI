import type Vue from 'vue'
import type config from '@/config'
import type { t } from '@/i18n/adapter'
import type auth from '@/plugins/auth'
import type modal from '@/plugins/modal'
import type tab from '@/plugins/tab'
import type { getDicts } from '@/api/system/dict/data'

declare module 'vue/types/vue' {
  interface Vue {
    $t: typeof t
    $auth: typeof auth
    $modal: typeof modal
    $tab: typeof tab
    getDicts: typeof getDicts
  }
}

declare module 'vue/types/options' {
  interface ComponentOptions<V extends Vue> {
    mpType?: 'app' | 'page' | 'component'
    globalData?: { config: typeof config }
    onLaunch?: App.AppInstance['onLaunch']
    onShow?(): void
    onReady?(): void
    onLoad?(options: Record<string, string | undefined>): void
  }
}
