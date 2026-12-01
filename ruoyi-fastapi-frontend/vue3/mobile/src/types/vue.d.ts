import type LanguageSelect from '@/components/LanguageSelect/index.vue'
import type { t } from '@/i18n/adapter'
import type auth from '@/plugins/auth'
import type modal from '@/plugins/modal'
import type tab from '@/plugins/tab'
import type { useDict } from '@/utils/dict'

declare module 'vue' {
  interface ComponentCustomProperties {
    $t: typeof t
    $auth: typeof auth
    $modal: typeof modal
    $tab: typeof tab
    useDict: typeof useDict
  }

  interface GlobalComponents {
    LanguageSelect: typeof LanguageSelect
  }
}
