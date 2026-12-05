import { expect, test } from 'vitest'
import { readFileSync } from 'node:fs'
import locale from '../i18n/test-runtime.ts'
import { computed, effectScope, nextTick, reactive, ref, watch } from 'vue'
import { compileScript, parse } from 'vue/compiler-sfc'

// 使用 Vue 调度器执行组件的真实会话监听逻辑。
// 仅查询参数变化导致 router.meta 重建时，不应重新打开已有页面。
const source = readFileSync(
  new URL('../../src/components/PluginFrame/index.vue', import.meta.url),
  'utf8'
)
const descriptor = parse({ source, filename: 'PluginComponent.vue' })
const compiled = compileScript(descriptor, { id: 'plugin-frame-watch-test' })
const sessionWatch = compiled.scriptSetupAst!.find(
  (statement) =>
    statement.type === 'ExpressionStatement' &&
    statement.expression.type === 'CallExpression' &&
    statement.expression.callee.name === 'watch'
).expression
const installWatcher = new Function(
  't',
  'watch',
  'route',
  'userStore',
  'cleanup',
  'error',
  'active',
  'openPlugin',
  `return ${descriptor.scriptSetup!.content.slice(sessionWatch.start, sessionWatch.end)}`
)
test('reopens plugin sessions when the plugin or account changes', async () => {
  const routeState = reactive({ meta: { pluginId: 'demo' }, query: { pluginRoute: '/' } })
  const route = computed(() => routeState)
  const userStore = reactive({ token: 'host-session' })
  const error = ref('')
  const cleanupCalls: boolean[] = []
  let reopened = 0
  const scope = effectScope()
  scope.run(() =>
    installWatcher(
      locale.t,
      watch,
      route,
      userStore,
      (logout: boolean) => cleanupCalls.push(logout),
      error,
      true,
      () => {
        reopened += 1
      }
    )
  )

  routeState.meta = { pluginId: 'demo' }
  routeState.query = { pluginRoute: '/details' }
  await nextTick()
  expect(reopened, 'same plugin + same token must preserve the frame across query navigation').toBe(
    0
  )
  expect(cleanupCalls).toStrictEqual([])

  routeState.meta = { pluginId: 'another_demo' }
  await nextTick()
  expect(reopened, 'switching plugin must open a new session').toBe(1)
  userStore.token = 'new-host-session'
  await nextTick()
  expect(reopened, 'a changed host login must not reuse the previous plugin session').toBe(2)
  userStore.token = ''
  await nextTick()
  expect(cleanupCalls, 'logout must destroy the bridge and notify the frame').toStrictEqual([true])
  expect(error.value).toMatch(/登录状态已失效/)
  scope.stop()
})
