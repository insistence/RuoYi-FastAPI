import assert from 'node:assert/strict'
import { nextTick, reactive } from 'vue'
import { createOptionsInstance, readComponentOptions } from '../component-options.js'
import { splitRegisteredUris } from '../../src/utils/oauthUri.js'

// 具名 v-model 转换后仍需要分别通知查询参数与日期范围的更新。
const events = []
const searchProps = reactive({ queryParams: { originalName: '' }, dateRange: ['2026-12-01'] })
const searchOptions = readComponentOptions(
  new URL('../../src/views/system/file/components/FileSearchForm.vue', import.meta.url)
)
const search = createOptionsInstance(searchOptions, searchProps, {
  $emit: (...args) => events.push(args),
})
search.instance.dateRangeModel = []
search.instance.queryParamsModel = { originalName: 'report' }
assert.deepEqual(events, [
  ['update:dateRange', []],
  ['update:queryParams', { originalName: 'report' }],
])
assert.deepEqual(searchProps.dateRange, ['2026-12-01'])
search.unmount()

// data 初始化时创建的表单闭包必须继续读取之后对 form 的更新。
const validationChecks = []
const resets = []
const clientOptions = readComponentOptions(
  new URL('../../src/views/system/oauth/client/index.vue', import.meta.url),
  {
    splitRegisteredUris,
    validateRegisteredUriList: (_value, _type, required) => validationChecks.push(required),
    resetFormFields(refName) {
      resets.push(refName)
    },
  }
)
const client = createOptionsInstance({
  data: clientOptions.data,
  methods: clientOptions.methods,
  computed: clientOptions.computed,
})
const rule = client.instance.rules.redirectUris[0]
client.instance.form.grantTypes = ['client_credentials']
rule.validator({}, [], () => {})
client.instance.form.grantTypes = ['authorization_code']
rule.validator({}, [], () => {})
assert.deepEqual(validationChecks, [false, true])
client.instance.resetForm()
assert.deepEqual(resets, ['formRef'])
client.unmount()

// 多数据源监听应忽略值未变化的路由对象重建，随后正常处理插件切换。
const frameOptions = readComponentOptions(
  new URL('../../src/components/PluginFrame/index.vue', import.meta.url)
)
const route = reactive({ meta: { pluginId: 'first' } })
let opens = 0
const watcherName = Object.keys(frameOptions.watch)[0]
const frame = createOptionsInstance(
  {
    computed: { [watcherName]: frameOptions.computed[watcherName] },
    watch: { [watcherName]: frameOptions.watch[watcherName] },
  },
  reactive({}),
  {
    $route: route,
    userStore: reactive({ token: 'session' }),
    runtimeState: { active: true },
    openPlugin: () => {
      opens += 1
    },
  }
)
route.meta = { pluginId: 'first' }
await nextTick()
assert.equal(opens, 0)
route.meta = { pluginId: 'second' }
await nextTick()
assert.equal(opens, 1)
frame.unmount()
