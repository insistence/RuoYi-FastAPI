import { expect, test } from 'vitest'
import { checkAuthCenterAccess } from '../../src/utils/authCenterAccess.ts'

test('checks authentication center availability on each protected navigation', async () => {
  const route = {
    path: '/auth-center/login',
    meta: { requiresAuthCenter: true },
    query: { interaction: 'private-interaction' },
    hash: '#csrf=private-csrf',
  }
  let enabled = true
  let calls = 0
  const loadStatus = async () => {
    calls++
    return { data: { enabled } }
  }
  expect(await checkAuthCenterAccess(route, loadStatus)).toBe(undefined)
  enabled = false
  expect(await checkAuthCenterAccess(route, loadStatus)).toStrictEqual({
    path: '/auth-center/error',
    query: { reason: 'disabled' },
    replace: true,
  })
  enabled = true
  expect(await checkAuthCenterAccess(route, loadStatus)).toBe(undefined)
  expect(calls, '每次进入都检查开关，不沿用上次结果').toBe(3)

  for (const path of ['/auth-center/error', '/login', '/system/user']) {
    const publicRoute = { path, meta: {} }
    expect(await checkAuthCenterAccess(publicRoute, loadStatus)).toBe(undefined)
  }
  expect(calls, '错误说明页与普通页面不请求认证状态').toBe(3)

  const unavailable = {
    path: '/auth-center/error',
    query: { reason: 'unavailable' },
    replace: true,
  }
  for (const response of [{}, { data: {} }, { data: { enabled: 'false' } }, null]) {
    expect(
      await Reflect.apply(checkAuthCenterAccess, undefined, [route, async () => response])
    ).toStrictEqual(unavailable)
  }
  expect(
    await checkAuthCenterAccess(route, async () => {
      throw new Error('network unavailable')
    })
  ).toStrictEqual(unavailable)
})
