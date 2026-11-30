import assert from 'node:assert/strict'
import test from 'node:test'
import { testMobileBehavior } from '../../../../ruoyi-fastapi-test/frontend/mobile-behavior.mjs'
import { runUserInfoSessionTests } from '../../../../ruoyi-fastapi-test/frontend/logout-behavior.mjs'
import { createMobileHarness } from '../../../../ruoyi-fastapi-test/frontend/mobile-harness.mjs'

const root = new URL('../', import.meta.url)
testMobileBehavior(root, 'vue2')
runUserInfoSessionTests(root, 'vue2-mobile')

test('upload translates a platform failure with only a message field', async () => {
  const app = await createMobileHarness(root, 'vue2')
  app.uploadResponses.push({ failure: { message: 'Network Error' } })
  await assert.rejects(app.upload({ url: '/upload', filePath: '/tmp/example' }), {
    message: '后端接口连接异常',
  })
  assert.equal(app.calls.toasts.at(-1).title, '后端接口连接异常')
})
