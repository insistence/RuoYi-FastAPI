import { expect, test } from 'vitest'
import { testMobileBehavior } from '../../../../ruoyi-fastapi-test/frontend/mobile-behavior.mts'
import { runUserInfoSessionTests } from '../../../../ruoyi-fastapi-test/frontend/logout-behavior.mts'
import { createMobileHarness } from '../../../../ruoyi-fastapi-test/frontend/mobile-harness.mts'

const root = new URL('../', import.meta.url)
testMobileBehavior(root, 'vue2', test)
runUserInfoSessionTests(root, 'vue2-mobile', test)

test('upload translates a platform failure with only a message field', async () => {
  const app = await createMobileHarness(root, 'vue2')
  app.uploadResponses.push({ failure: { message: 'Network Error' } })
  await expect(app.upload({ url: '/upload', filePath: '/tmp/example' })).rejects.toMatchObject({
    message: '后端接口连接异常',
  })
  expect(app.calls.toasts.at(-1)?.title).toBe('后端接口连接异常')
})
