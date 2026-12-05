import LocaleForms from '@/i18n/forms'
import LocaleTextFields from '@/components/LocaleTextFields/index.vue'
import { componentLocales } from '@/i18n/components'
import { localeState } from '@/i18n/adapter'
import LocalePlugin from '@/i18n/adapter'
import LanguageSelect from '@/components/LanguageSelect/index.vue'
import { i18n } from '@/i18n'
import { getToken } from '@/utils/auth'
import Vue from 'vue'

import Element from 'element-ui'
import { registerLayoutSelect } from '@/components/LayoutSelect'
import './assets/styles/element-variables.scss'

import MarkdownRender from 'markstream-vue2'
import 'markstream-vue2/index.css'
import 'katex/dist/katex.min.css'

import '@/assets/styles/glass-tokens.css'
import '@/assets/styles/layout-previews.css'
import '@/assets/styles/index.scss' // global css
import '@/assets/styles/ruoyi.scss' // ruoyi css
import '@/assets/styles/oauth.scss' // 认证中心主题
import '@/assets/styles/element-glass.scss'
import '@/assets/styles/component-sizes.scss'
import '@/assets/styles/management-actions.scss'
import App from './App.vue'
import store from './store'
import router from './router'
import directive from './directive' // directive
import plugins from './plugins' // plugins
import { download } from '@/utils/request'

import './assets/icons' // icon
import './permission' // permission control
import { getDicts } from '@/api/system/dict/data'
import { getConfigKey } from '@/api/system/config'
import {
  parseTime,
  resetForm,
  addDateRange,
  selectDictLabel,
  selectDictLabels,
  handleTree,
} from '@/utils/ruoyi'
// 分页组件
import Pagination from '@/components/Pagination/index.vue'
// 自定义表格工具组件
import RightToolbar from '@/components/RightToolbar/index.vue'
import ManagementList from '@/components/ManagementList/index.vue'
// 富文本组件
import Editor from '@/components/Editor/index.vue'
// 文件上传组件
import FileUpload from '@/components/FileUpload/index.vue'
// 业务附件上传组件
import BusinessFileUpload from '@/components/BusinessFileUpload/index.vue'
// 图片上传组件
import ImageUpload from '@/components/ImageUpload/index.vue'
// 图片预览组件
import ImagePreview from '@/components/ImagePreview/index.vue'
// 字典标签组件
import DictTag from '@/components/DictTag/index.vue'
// 字典数据组件
import DictData from '@/components/DictData'

// 全局方法挂载
Vue.prototype.getDicts = getDicts
Vue.prototype.getConfigKey = getConfigKey
Vue.prototype.parseTime = parseTime
Vue.prototype.resetForm = resetForm
Vue.prototype.addDateRange = addDateRange
Vue.prototype.selectDictLabel = selectDictLabel
Vue.prototype.selectDictLabels = selectDictLabels
Vue.prototype.download = download
Vue.prototype.handleTree = handleTree

// 全局组件挂载
Vue.component('DictTag', DictTag)
Vue.component('LocaleTextFields', LocaleTextFields)
Vue.component('Pagination', Pagination)
Vue.component('RightToolbar', RightToolbar)
Vue.component('ManagementList', ManagementList)
Vue.component('Editor', Editor)
Vue.component('FileUpload', FileUpload)
Vue.component('BusinessFileUpload', BusinessFileUpload)
Vue.component('ImageUpload', ImageUpload)
Vue.component('ImagePreview', ImagePreview)

Vue.use(directive)
Vue.use(plugins)
DictData.install()

/**
 * If you don't want to use mock-server
 * you want to use MockJs for mock api
 * you can execute: mockXHR()
 *
 * Currently MockJs will be used in the production environment,
 * please remove it before going online! ! !
 */

Vue.use(Element, {
  i18n: (key: string, options: Record<string, unknown> = {}) => {
    const message = key.split('.').reduce<unknown>(
      (value, part) => {
        if (value && typeof value === 'object' && Object.hasOwn(value, part)) {
          return (value as Record<string, unknown>)[part]
        }
        return undefined
      },
      (componentLocales[localeState.locale] ?? componentLocales['zh-CN']).element
    )
    return typeof message === 'string'
      ? message.replace(/\{(\w+)\}/g, (_, name: string) => String(options[name] ?? ''))
      : message
  },
})

const elementOptions = Vue.observable(Vue.prototype.$ELEMENT)
registerLayoutSelect()
store.watch(
  (state) => state.app.size,
  (size) => {
    elementOptions.size = size === 'default' ? '' : size
    document.documentElement.dataset.uiSize = size
  },
  { immediate: true }
)

Vue.component('MarkdownRender', MarkdownRender)

// 认证中心自定义区域与后台主题色保持一致，弹层也可继承该颜色。
store.watch(
  (state) => state.settings.theme,
  (theme) =>
    document.documentElement.style.setProperty('--oauth-color-primary', theme || '#409EFF'),
  { immediate: true }
)

Vue.use(LocalePlugin)
Vue.use(LocaleForms)
Vue.component('LanguageSelect', LanguageSelect)
i18n.initialize(Boolean(getToken()))

Vue.config.productionTip = false

new Vue({
  el: '#app',
  router,
  store,
  render: (h) => h(App),
})
