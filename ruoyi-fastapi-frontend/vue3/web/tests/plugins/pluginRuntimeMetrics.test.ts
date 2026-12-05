import { expect, test } from 'vitest'
import { testLocale } from '../i18n/localeFixture.ts'
import { readFileSync } from 'node:fs'
import { componentSetup } from '../fixtures/componentSetup'
import { transformSync } from 'esbuild'
import { computed, effectScope, nextTick, reactive, ref, watch } from 'vue'

test('loads, retries, and releases runtime metrics when the panel closes', async () => {
  // 执行组件的真实监听与请求逻辑，只替换网络边界和卸载钩子。
  const source = readFileSync(
    new URL('../../src/views/system/plugin/components/PluginRuntimeMetrics.vue', import.meta.url),
    'utf8'
  )
  const { statements, sourceOf } = componentSetup(source, 'plugin-runtime-metrics-test')
  const script = statements
    .filter((statement) => statement.type !== 'ImportDeclaration')
    .map(sourceOf)
    .join('\n')
  const setup = new Function(
    't',
    'computed',
    'ref',
    'watch',
    'onBeforeUnmount',
    'defineProps',
    'getPluginRuntimeMetrics',
    `${transformSync(script, { loader: 'ts' }).code}\nreturn { data, loading, error, refresh }`
  )
  const props = reactive({ pluginId: 'first_plugin' })
  const requests: (Pick<PromiseWithResolvers<unknown>, 'resolve' | 'reject'> & {
    pluginId: string
    signal: AbortSignal
  })[] = []
  let unmount: () => void = () => {
    throw new Error('Missing unmount hook')
  }
  const scope = effectScope()
  const state = scope.run(() =>
    setup(
      testLocale.t,
      computed,
      ref,
      watch,
      (callback: () => void) => {
        unmount = callback
      },
      () => props,
      (pluginId: string, signal: AbortSignal) =>
        new Promise((resolve, reject) => {
          requests.push({ pluginId, signal, resolve, reject })
        })
    )
  )
  expect(state.loading.value).toBe(true)
  expect(requests[0].pluginId).toBe('first_plugin')

  props.pluginId = 'second_plugin'
  await nextTick()
  expect(requests[0].signal.aborted).toBe(true)
  requests[1].resolve({ data: { series: [{ version: 'second' }] } })
  await nextTick()
  requests[0].resolve({ data: { series: [{ version: 'stale' }] } })
  await nextTick()
  expect(
    state.data.value.series[0].version,
    'late response must not replace the selected plugin'
  ).toBe('second')
  expect(state.loading.value).toBe(false)

  const failed = state.refresh()
  requests[2].reject(new Error('network unavailable'))
  await failed
  expect(state.error.value).toMatch(/查询失败/)
  expect(state.loading.value).toBe(false)
  const retry = state.refresh()
  expect(state.error.value).toBe('')
  requests[3].resolve({ data: { supported: false, series: [] } })
  await retry
  expect(state.data.value.supported).toBe(false)

  const closing = state.refresh()
  unmount()
  scope.stop()
  expect(requests[4].signal.aborted).toBe(true)
  requests[4].reject(new Error('cancelled'))
  await closing
  expect(state.error.value, 'closing the dialog must not report a failed query').toBe('')
})
