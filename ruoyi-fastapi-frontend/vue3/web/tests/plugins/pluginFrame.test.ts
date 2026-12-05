import { expect, test } from 'vitest'
import { testLocale } from '../i18n/localeFixture.ts'
import { readFileSync } from 'node:fs'
import { effectScope, nextTick, reactive, ref, watch } from 'vue'
import { componentSetup } from '../fixtures/componentSetup'

test('refreshes the embedded plugin session as its route changes', async () => {
  // 使用 Vue 调度器执行组件的真实会话监听逻辑。
  // 仅查询参数变化导致 router.meta 重建时，不应重新打开已有页面。
  const source = readFileSync(
    new URL('../../src/components/PluginFrame/index.vue', import.meta.url),
    'utf8'
  )
  const { statements, sourceOf } = componentSetup(source, 'plugin-frame-watch-test')
  const statement = statements.find(
    (statement) =>
      statement.type === 'ExpressionStatement' &&
      statement.expression.type === 'CallExpression' &&
      statement.expression.callee.type === 'Identifier' &&
      statement.expression.callee.name === 'watch'
  )
  if (statement?.type !== 'ExpressionStatement') throw new Error('Missing session watcher')
  const sessionWatch = statement.expression
  const installWatcher = new Function(
    't',
    'watch',
    'route',
    'userStore',
    'cleanup',
    'error',
    'active',
    'openPlugin',
    `return ${sourceOf(sessionWatch)}`
  )
  const route = reactive({ meta: { pluginId: 'demo' }, query: { pluginRoute: '/' } })
  const userStore = reactive({ token: 'host-session' })
  const error = ref('')
  const cleanupCalls: boolean[] = []
  let reopened = 0
  const scope = effectScope()
  scope.run(() =>
    installWatcher(
      testLocale.t,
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

  route.meta = { pluginId: 'demo' }
  route.query = { pluginRoute: '/details' }
  await nextTick()
  expect(reopened, 'same plugin + same token must preserve the frame across query navigation').toBe(
    0
  )
  expect(cleanupCalls).toStrictEqual([])

  route.meta = { pluginId: 'another_demo' }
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
