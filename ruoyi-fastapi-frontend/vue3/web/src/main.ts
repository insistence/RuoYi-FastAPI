import { setPluginBridgeTranslator } from '@/utils/pluginBridge'
import LocalePlugin, { localeState, t } from '@/i18n/adapter'
import { getComponentLocales } from '@/i18n/components'
import LanguageSelect from '@/components/LanguageSelect/index.vue'
import { i18n } from '@/i18n'
import { registerGeneratedResources } from '@/i18n/generated'
import { getToken } from '@/utils/auth'
import { createApp, watchEffect } from 'vue'

import useAppStore from '@/store/modules/app'

import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import 'element-plus/theme-chalk/dark/css-vars.css'

import '@/assets/styles/index.scss' // global css

import App from './App.vue'
import store from './store'
import router from './router'
import directive from './directive' // directive

// 注册指令
import plugins from './plugins' // plugins
import { download } from '@/utils/request'

// svg图标
import 'virtual:svg-icons-register'
import SvgIcon from '@/components/SvgIcon/index.vue'
import elementIcons from '@/components/SvgIcon/svgicon'

import './permission' // permission control

import { useDict } from '@/utils/dict'
import { getConfigKey } from '@/api/system/config'
import {
  parseTime,
  resetForm,
  addDateRange,
  handleTree,
  selectDictLabel,
  selectDictLabels,
} from '@/utils/ruoyi'

// 分页组件
import ManagementList from '@/components/ManagementList/index.vue'
import Pagination from '@/components/Pagination/index.vue'
// 自定义表格工具组件
import RightToolbar from '@/components/RightToolbar/index.vue'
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

registerGeneratedResources(
  i18n,
  import.meta.glob<Record<string, unknown>>('./i18n/locales/*/generated.*.json', {
    eager: true,
    import: 'default',
  })
)

const app = createApp(App)

// 全局方法挂载
app.config.globalProperties.useDict = useDict
app.config.globalProperties.download = download
app.config.globalProperties.parseTime = parseTime
app.config.globalProperties.resetForm = resetForm
app.config.globalProperties.handleTree = handleTree
app.config.globalProperties.addDateRange = addDateRange
app.config.globalProperties.getConfigKey = getConfigKey
app.config.globalProperties.selectDictLabel = selectDictLabel
app.config.globalProperties.selectDictLabels = selectDictLabels

// 全局组件挂载
app.component('DictTag', DictTag)
app.component('ManagementList', ManagementList)
app.component('Pagination', Pagination)
app.component('FileUpload', FileUpload)
app.component('BusinessFileUpload', BusinessFileUpload)
app.component('ImageUpload', ImageUpload)
app.component('ImagePreview', ImagePreview)
app.component('RightToolbar', RightToolbar)
app.component('Editor', Editor)

app.use(router)
app.use(store)
app.use(LocalePlugin)
setPluginBridgeTranslator(t)
app.component('LanguageSelect', LanguageSelect)
i18n.initialize(Boolean(getToken()))

app.use(plugins)
app.use(elementIcons)
app.component('svg-icon', SvgIcon)

directive(app)

const appStore = useAppStore(store)
watchEffect(() => {
  document.documentElement.dataset.uiSize = appStore.size
})

// 使用element-plus 并且设置全局的大小
app.use(ElementPlus, {
  // 命令式弹窗也从全局配置读取当前语言。
  get locale() {
    return getComponentLocales(localeState.locale).element
  },
  // 支持 large、default、small
  get size() {
    return appStore.size
  },
})

app.mount('#app')
