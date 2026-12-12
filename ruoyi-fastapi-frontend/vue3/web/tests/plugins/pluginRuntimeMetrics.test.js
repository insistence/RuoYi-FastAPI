import assert from 'node:assert/strict'
import { readComponentOptions, createOptionsInstance } from '../component-options.js'
import { nextTick, reactive, toRefs } from 'vue'

// 执行组件的真实监听与请求逻辑，只替换网络边界和卸载钩子。
const props = reactive({ pluginId: 'first_plugin' })
const requests = []
const options = readComponentOptions(
  new URL('../../src/views/system/plugin/components/PluginRuntimeMetrics.vue', import.meta.url),
  {
    getPluginRuntimeMetrics: (pluginId, signal) =>
      new Promise((resolve, reject) => requests.push({ pluginId, signal, resolve, reject })),
  }
)
const { instance, unmount } = createOptionsInstance(options, props)
const state = { ...toRefs(instance), refresh: instance.refresh }
assert.equal(state.loading.value, true)
assert.equal(requests[0].pluginId, 'first_plugin')

props.pluginId = 'second_plugin'
await nextTick()
assert.equal(requests[0].signal.aborted, true)
requests[1].resolve({ data: { series: [{ version: 'second' }] } })
await nextTick()
requests[0].resolve({ data: { series: [{ version: 'stale' }] } })
await nextTick()
assert.equal(
  state.data.value.series[0].version,
  'second',
  'late response must not replace the selected plugin'
)
assert.equal(state.loading.value, false)

const failed = state.refresh()
requests[2].reject(new Error('network unavailable'))
await failed
assert.match(state.error.value, /查询失败/)
assert.equal(state.loading.value, false)
const retry = state.refresh()
assert.equal(state.error.value, '')
requests[3].resolve({ data: { supported: false, series: [] } })
await retry
assert.equal(state.data.value.supported, false)

const closing = state.refresh()
unmount()
assert.equal(requests[4].signal.aborted, true)
requests[4].reject(new Error('cancelled'))
await closing
assert.equal(state.error.value, '', 'closing the dialog must not report a failed query')
