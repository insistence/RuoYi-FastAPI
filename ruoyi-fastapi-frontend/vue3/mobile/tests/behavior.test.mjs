import assert from 'node:assert/strict'
import test from 'node:test'
import { testMobileBehavior } from '../../../../ruoyi-fastapi-test/frontend/mobile-behavior.mjs'
import {
  createMobileHarness,
  settle,
} from '../../../../ruoyi-fastapi-test/frontend/mobile-harness.mjs'
import { runUserInfoSessionTests } from '../../../../ruoyi-fastapi-test/frontend/logout-behavior.mjs'

const root = new URL('../', import.meta.url)
testMobileBehavior(root, 'vue3')
runUserInfoSessionTests(root, 'vue3-mobile')

test('late logout after a 401 keeps the newly signed-in account on its page', async () => {
  const logout = Promise.withResolvers()
  const app = await createMobileHarness(root, 'vue3', {
    token: 'expired-token',
    logoutResponse: logout.promise,
  })
  app.responses.push({ statusCode: 401, data: {} })
  await assert.rejects(
    app.request({ url: '/private' }),
    (error) => error.response.statusCode === 401
  )
  await settle()
  assert.deepEqual(app.calls.logout, ['expired-token'])

  await app.login({ username: 'next', password: 'password' })
  await app.getInfo()
  logout.resolve({ code: 200 })
  await settle()

  assert.equal(app.auth.getToken(), 'fresh-token')
  assert.equal(app.state.token, 'fresh-token')
  assert.deepEqual([...app.state.permissions], ['system:user:query'])
  assert.deepEqual(app.calls.navigations, [])
})
