import { expect, test } from 'vitest'
import { testLocale } from '../i18n/localeFixture.ts'
import { readFileSync } from 'node:fs'
import { componentSetup } from '../fixtures/componentSetup'
import { transformSync } from 'esbuild'
import { computed, effectScope, nextTick, reactive, ref, watch } from 'vue'

test('handles configuration loading, retry and stale responses when the panel closes', async () => {
  const source = readFileSync(
    new URL('../../src/views/system/plugin/components/PluginConfigStatus.vue', import.meta.url),
    'utf8'
  )
  const { statements, sourceOf } = componentSetup(source, 'config-status-test')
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
    'getPluginConfigStatus',
    `${transformSync(script, { loader: 'ts' }).code}\nreturn { data, loading, error, refresh, statusText }`
  )
  const props = reactive({ pluginId: 'first_plugin', refreshKey: 0 })
  const calls: (Pick<PromiseWithResolvers<unknown>, 'resolve' | 'reject'> & {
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
          calls.push({ pluginId, signal, resolve, reject })
        })
    )
  )
  expect(calls[0].pluginId).toBe('first_plugin')
  props.pluginId = 'second_plugin'
  await nextTick()
  expect(calls[0].signal.aborted).toBe(true)
  calls[1].resolve({ data: { state: 'restart_required', pendingWorkers: 2 } })
  await nextTick()
  calls[0].resolve({ data: { state: 'observed_match', matchedWorkers: 1 } })
  await nextTick()
  expect(state.statusText.value).toMatch(/2 个已观测进程.*待重启/)

  // 保存成功后主动重查，不用旧状态冒充最新保存版本。
  props.refreshKey++
  await nextTick()
  expect(state.data.value).toBe(null)
  calls[2].resolve({ data: { state: 'observed_match', matchedWorkers: 2 } })
  await nextTick()
  expect(state.statusText.value).toMatch(/已观测进程.*匹配/)
  expect(state.loading.value).toBe(false)
  const failed = state.refresh()
  calls[3].reject(new Error('unavailable'))
  await failed
  expect(state.data.value).toBe(null)
  expect(state.error.value).toMatch(/查询失败/)
  const retry = state.refresh()
  calls[4].resolve({ data: { state: 'unobserved' } })
  await retry
  expect(state.statusText.value).toMatch(/尚不能确认|尚未观测/)
  const closing = state.refresh()
  unmount()
  scope.stop()
  expect(calls[5].signal.aborted).toBe(true)
  calls[5].reject(new Error('cancelled'))
  await closing
  expect(state.error.value).toBe('')
})
