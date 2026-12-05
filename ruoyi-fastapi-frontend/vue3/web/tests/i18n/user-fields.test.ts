import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { testLocale } from './localeFixture.ts'

const userPage = readFileSync(
  new URL('../../src/views/system/user/index.vue', import.meta.url),
  'utf8'
)
const passwordItem = userPage.match(/<el-form-item\b[^>]*\bprop="password"[^>]*>/)?.[0]
const labelExpression = passwordItem?.match(/:label="([^"]+)"/)?.[1]
if (!labelExpression) throw new Error('Missing password field label')
const passwordLabel = new Function('$t', `return ${labelExpression}`)

for (const [locale, expected] of [
  ['zh-CN', '用户密码'],
  ['en-US', 'Password'],
]) {
  test(`the actual user password field resolves to a string label in ${locale}`, async () => {
    await testLocale.setPreference(locale)
    expect(passwordLabel(testLocale.t)).toBe(expected)
    expect(typeof testLocale.t('system:password.prompt', { name: 'test-user' })).toBe('string')
    expect(testLocale.t('system:password.prompt', { name: 'test-user' })).toMatch(/test-user/)
  })
}
