import { createRequire } from 'node:module'
import { expect, test } from 'vitest'
const require = createRequire(import.meta.url)
const path = require('node:path')
const { loadModule } = require('../support/load-module.cts')
const { checkAuthCenterAccess } = loadModule(
  path.resolve(import.meta.dirname, '../../src/utils/authCenterAccess.ts')
)

test('公共认证页面按最新开关准入，故障拒绝进入且错误页保持可访问', async () => {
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
    expect(await checkAuthCenterAccess({ path, meta: {} }, loadStatus)).toBe(undefined)
  }
  expect(calls, '错误说明页与普通页面不请求认证状态').toBe(3)

  const unavailable = {
    path: '/auth-center/error',
    query: { reason: 'unavailable' },
    replace: true,
  }
  for (const response of [{}, { data: {} }, { data: { enabled: 'false' } }, null]) {
    expect(await checkAuthCenterAccess(route, async () => response)).toStrictEqual(unavailable)
  }
  expect(
    await checkAuthCenterAccess(route, async () => {
      throw new Error('network unavailable')
    })
  ).toStrictEqual(unavailable)
})
