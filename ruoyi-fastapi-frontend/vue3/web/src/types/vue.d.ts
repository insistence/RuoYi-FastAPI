import type hasRole from '@/directive/permission/hasRole'
import type hasPermi from '@/directive/permission/hasPermi'
import type copyText from '@/directive/common/copyText'
import type { localeState, t } from '@/i18n/adapter'
import type auth from '@/plugins/auth'
import type cache from '@/plugins/cache'
import type downloadPlugin from '@/plugins/download'
import type modal from '@/plugins/modal'
import type tab from '@/plugins/tab'
import type { getConfigKey } from '@/api/system/config'
import type { useDict } from '@/utils/dict'
import type { download } from '@/utils/request'
import type {
  parseTime,
  resetForm,
  addDateRange,
  handleTree,
  selectDictLabel,
  selectDictLabels,
} from '@/utils/ruoyi'

import type DictTag from '@/components/DictTag/index.vue'
import type ManagementList from '@/components/ManagementList/index.vue'
import type Pagination from '@/components/Pagination/index.vue'
import type FileUpload from '@/components/FileUpload/index.vue'
import type BusinessFileUpload from '@/components/BusinessFileUpload/index.vue'
import type ImageUpload from '@/components/ImageUpload/index.vue'
import type ImagePreview from '@/components/ImagePreview/index.vue'
import type RightToolbar from '@/components/RightToolbar/index.vue'
import type Editor from '@/components/Editor/index.vue'
import type LanguageSelect from '@/components/LanguageSelect/index.vue'
import type SvgIcon from '@/components/SvgIcon/index.vue'

declare module 'vue' {
  interface ComponentCustomProperties {
    $t: typeof t
    $locale: typeof localeState
    $auth: typeof auth
    $cache: typeof cache
    $download: typeof downloadPlugin
    $modal: typeof modal
    $tab: typeof tab
    useDict: typeof useDict
    download: typeof download
    parseTime: typeof parseTime
    resetForm: typeof resetForm
    addDateRange: typeof addDateRange
    handleTree: typeof handleTree
    getConfigKey: typeof getConfigKey
    selectDictLabel: typeof selectDictLabel
    selectDictLabels: typeof selectDictLabels
  }

  interface GlobalDirectives {
    vHasRole: typeof hasRole
    vHasPermi: typeof hasPermi
    vCopyText: typeof copyText
  }

  interface GlobalComponents {
    DictTag: typeof DictTag
    ManagementList: typeof ManagementList
    Pagination: typeof Pagination
    FileUpload: typeof FileUpload
    BusinessFileUpload: typeof BusinessFileUpload
    ImageUpload: typeof ImageUpload
    ImagePreview: typeof ImagePreview
    RightToolbar: typeof RightToolbar
    Editor: typeof Editor
    LanguageSelect: typeof LanguageSelect
    SvgIcon: typeof SvgIcon
    'svg-icon': typeof SvgIcon
  }
}
