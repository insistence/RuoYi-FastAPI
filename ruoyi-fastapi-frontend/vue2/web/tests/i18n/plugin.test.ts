import { expect, test } from 'vitest'
import { createLocaleRuntime } from '../../src/i18n/runtime.ts'
import { createPluginLocaleRuntime } from '../../src/i18n/plugin.ts'

const entry = (code: string, fallback: string[] = []) => ({
  code,
  nativeName: code,
  enabled: true,
  direction: 'ltr' as const,
  aliases: [],
  fallback,
})
const hostMeta = {
  sourceLocale: 'zh-CN',
  defaultLocale: 'zh-CN',
  locales: [entry('zh-CN'), entry('en-US'), entry('ja-JP')],
}
function hostRuntime() {
  return createLocaleRuntime({
    meta: hostMeta,
    resources: Object.fromEntries(
      hostMeta.locales.map(({ code }) => [code, { common: { hello: code } }])
    ),
    storage: { get: () => null, set() {} },
    scope: 'plugin-test',
  })
}
function plugin(host: ReturnType<typeof hostRuntime>, namespace = 'plugin.demo') {
  return createPluginLocaleRuntime({
    host,
    namespace,
    meta: {
      sourceLocale: 'zh-CN',
      defaultLocale: 'en-US',
      languageFallbacks: { en: 'en-US' },
      locales: [entry('zh-CN'), entry('en-US', ['zh-CN'])],
    },
    resources: {
      'zh-CN': { [namespace]: { hello: '你好', sourceOnly: '源语言' } },
      'en-US': { [namespace]: { hello: 'Hello' } },
    },
  })
}

test('source plugins resolve the host language using only their own defaults and fallback chain', async () => {
  const host = hostRuntime()
  const first = plugin(host)
  const second = plugin(host, 'plugin.other')
  expect(first.t('hello')).toBe('你好')
  await host.setPreference('en-US')
  expect(first.t('hello')).toBe('Hello')
  expect(first.t('sourceOnly')).toBe('源语言')
  await host.setPreference('ja-JP')
  expect(host.locale).toBe('ja-JP')
  expect(host.headers['Accept-Language']).toBe('ja-JP')
  expect(first.locale).toBe('en-US')
  expect(first.t('hello')).toBe('Hello')
  expect(host.engine.hasResourceBundle('en-US', 'plugin.demo')).toBe(false)
  expect(first.engine.hasResourceBundle('en-US', 'plugin.other')).toBe(false)
  expect(second.t('hello')).toBe('Hello')
})

test('unregistering and registering a plugin changes only its instance and preserves its catalogs', async () => {
  const host = hostRuntime()
  const first = plugin(host)
  const second = plugin(host, 'plugin.other')
  first.removePluginLocales()
  await host.setPreference('en-US')
  expect(first.locale).toBe('zh-CN')
  expect(first.engine.hasResourceBundle('en-US', 'plugin.demo')).toBe(false)
  expect(second.t('hello')).toBe('Hello')
  expect(host.t('common:hello')).toBe('en-US')
  first.registerPluginLocales()
  first.registerPluginLocales()
  expect(first.locale).toBe('en-US')
  expect(first.t('hello')).toBe('Hello')
  first.removePluginLocales()
  first.registerPluginLocales()
  expect(first.t('sourceOnly')).toBe('源语言')
})
