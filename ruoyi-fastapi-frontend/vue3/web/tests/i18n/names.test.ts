import { expect, test } from 'vitest'
import { updateTranslationPatch, localizeDictionary } from '../../src/i18n/names.ts'
import { createLocaleRuntime } from '../../src/i18n/runtime.ts'

test('translation edits preserve unknown languages and distinguish removal from no edit', () => {
  const original = { 'en-US': 'Users', 'ja-JP': 'ユーザー' }
  let patch = updateTranslationPatch({}, original, 'en-US', 'Accounts')
  expect(patch).toStrictEqual({ 'en-US': 'Accounts' })
  patch = updateTranslationPatch(patch, original, 'en-US', '')
  expect(patch).toStrictEqual({ 'en-US': null })
  expect(original['ja-JP']).toBe('ユーザー')
  expect(updateTranslationPatch(patch, original, 'en-US', 'Users')).toStrictEqual({})
})

test('cached dictionaries switch through a third language without changing business values', async () => {
  const locale = createLocaleRuntime({
    meta: {
      sourceLocale: 'zh-CN',
      defaultLocale: 'zh-CN',
      locales: [
        { code: 'zh-CN', nativeName: 'zh-CN', direction: 'ltr', enabled: true, fallback: [] },
        {
          code: 'en-US',
          nativeName: 'en-US',
          direction: 'ltr',
          enabled: true,
          fallback: ['zh-CN'],
        },
        {
          code: 'ja-JP',
          nativeName: 'ja-JP',
          direction: 'ltr',
          enabled: true,
          fallback: ['en-US'],
        },
      ],
    },
    resources: { 'zh-CN': { common: {} }, 'en-US': { common: {} }, 'ja-JP': { common: {} } },
    scope: 'dictionary-test',
    storage: { get: () => null, set() {} },
  })
  const cache = [
    { originalLabel: '正常', value: '0', labelI18n: { 'en-US': 'Enabled', 'ja-JP': '有効' } },
    { originalLabel: '普通', value: 'basic' },
  ]
  await locale.setPreference('en-US')
  expect(localizeDictionary(cache, locale.resolveText).map((item) => item.label)).toStrictEqual([
    'Enabled',
    '普通',
  ])
  await locale.setPreference('ja-JP')
  expect(localizeDictionary(cache, locale.resolveText).map((item) => item.label)).toStrictEqual([
    '有効',
    '普通',
  ])
  expect(cache[0].originalLabel).toBe('正常')
  expect(localizeDictionary(cache, locale.resolveText).map((item) => item.value)).toStrictEqual([
    '0',
    'basic',
  ])
})
