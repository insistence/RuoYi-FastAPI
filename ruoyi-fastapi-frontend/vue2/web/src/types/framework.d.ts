import type Vue from 'vue'
import type Dict from '@/utils/dict/Dict'
import 'vuex'
import 'vue-router'
import 'element-ui'

declare module 'vue/types/options' {
  interface ComponentOptions<V extends Vue> {
    dicts?: string[]
  }
}

declare module 'vue/types/vue' {
  interface Vue {
    dict: Dict
    $locale: typeof import('@/i18n/adapter').localeState
    $t: typeof import('@/i18n/adapter').t
    $resolveText: typeof import('@/i18n/adapter').resolveText
    $routeTitle: typeof import('@/i18n/adapter').resolveRouteTitle
    getDicts: typeof import('@/api/system/dict/data').getDicts
    getConfigKey: typeof import('@/api/system/config').getConfigKey
    download: typeof import('@/utils/request').download
    $auth: typeof import('@/plugins/auth').default
    $cache: typeof import('@/plugins/cache').default
    $download: typeof import('@/plugins/download').default
    $modal: typeof import('@/plugins/modal').default
    $tab: typeof import('@/plugins/tab').default
    parseTime: typeof import('@/utils/ruoyi').parseTime
    resetForm: typeof import('@/utils/ruoyi').resetForm
    addDateRange: typeof import('@/utils/ruoyi').addDateRange
    selectDictLabel: typeof import('@/utils/ruoyi').selectDictLabel
    selectDictLabels: typeof import('@/utils/ruoyi').selectDictLabels
    handleTree: typeof import('@/utils/ruoyi').handleTree
  }
}

type ElementComponents = {
  [
    K in keyof typeof import('element-ui') as (typeof import('element-ui'))[K] extends new (
      ...args: never[]
    ) => Vue
      ? `El${K}`
      : never
  ]: (typeof import('element-ui'))[K]
}

declare module 'vue' {
  interface GlobalComponents extends ElementComponents {
    ElScrollbar: import('vue').VueConstructor
    VChart: import('vue').VueConstructor
    VTooltip: import('vue').VueConstructor
    VAxis: import('vue').VueConstructor
    VLegend: import('vue').VueConstructor
    VCoord: import('vue').VueConstructor
    VLine: import('vue').VueConstructor
    VPoint: import('vue').VueConstructor
    RouterLink: typeof import('vue-router').RouterLink
    RouterView: typeof import('vue-router').RouterView
    SvgIcon: typeof import('@/components/SvgIcon/index.vue').default
    DictTag: typeof import('@/components/DictTag/index.vue').default
    LocaleTextFields: typeof import('@/components/LocaleTextFields/index.vue').default
    Pagination: typeof import('@/components/Pagination/index.vue').default
    RightToolbar: typeof import('@/components/RightToolbar/index.vue').default
    ManagementList: typeof import('@/components/ManagementList/index.vue').default
    Editor: typeof import('@/components/Editor/index.vue').default
    FileUpload: typeof import('@/components/FileUpload/index.vue').default
    BusinessFileUpload: typeof import('@/components/BusinessFileUpload/index.vue').default
    ImageUpload: typeof import('@/components/ImageUpload/index.vue').default
    ImagePreview: typeof import('@/components/ImagePreview/index.vue').default
    LanguageSelect: typeof import('@/components/LanguageSelect/index.vue').default
    MarkdownRender: typeof import('markstream-vue2').default
  }
  interface GlobalDirectives {
    vPopover: import('vue').DirectiveOptions
    vClipboard: import('vue').DirectiveOptions
    vLoading: import('vue').DirectiveOptions
    vHasPermi: typeof import('@/directive/permission/hasPermi').default
    vHasRole: typeof import('@/directive/permission/hasRole').default
  }
}
