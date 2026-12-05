import { expect, test } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import {
  createLocaleRuntime,
  createLocaleRegistry,
  normalizeLocale,
} from '../../src/i18n/runtime.ts'
import localeMetadata from '../../src/i18n/locale-meta.json'
const resources = Object.fromEntries(
  localeMetadata.locales.map(({ code }) => [
    code,
    Object.fromEntries(
      readdirSync(new URL(`../../src/i18n/locales/${code}/`, import.meta.url))
        .filter((file) => file.endsWith('.json'))
        .map((file) => [
          file.slice(0, -5),
          JSON.parse(
            readFileSync(new URL(`../../src/i18n/locales/${code}/${file}`, import.meta.url), 'utf8')
          ),
        ])
    ),
  ])
)
function setup(extra: Partial<Parameters<typeof createLocaleRuntime>[0]> = {}) {
  const data = new Map<string, string>()
  return createLocaleRuntime({
    meta: localeMetadata,
    resources,
    scope: 'test:api',
    storage: { get: (k) => data.get(k) ?? null, set: (k, v) => data.set(k, v) },
    ...extra,
  })
}
test('profile heading resolves to text without replacing nested profile messages', async () => {
  const profile = readFileSync(
    new URL('../../src/views/system/user/profile/index.vue', import.meta.url),
    'utf8'
  )
  const headingKey = profile.match(/<span>\{\{ \$t\('([^']+)'\) \}\}<\/span>/)?.[1]
  if (!headingKey) throw new Error('Profile card must have a translated heading')
  const runtime = setup()
  for (const [locale, title] of [
    ['zh-CN', '个人中心'],
    ['en-US', 'Profile'],
  ]) {
    await runtime.setPreference(locale)
    expect(runtime.t(headingKey)).toBe(title)
    expect(typeof resources[locale].system.profile.noPost).toBe('string')
    expect(typeof resources[locale].system.profile.noRole).toBe('string')
  }
})
test('canonical locales, explicit aliases, and precise region fallback', () => {
  const runtime = setup()
  expect(normalizeLocale('en_us')).toBe('en-US')
  expect(normalizeLocale('../en')).toBe(null)
  expect(normalizeLocale('x-acme')).toBe('x-acme')
  expect(runtime.registry.resolve('en')).toBe('en-US')
  expect(runtime.registry.resolve('zh-TW')).toBe('zh-CN')
  expect(runtime.registry.resolve('auto', ['ja-JP', 'en-US'])).toBe('en-US')
})
test('third language is configured, not a two-language branch', async () => {
  const expanded = {
    ...localeMetadata,
    locales: [
      ...localeMetadata.locales,
      {
        code: 'ja-JP',
        nativeName: '日本語',
        enabled: true,
        direction: 'ltr',
        aliases: ['ja'],
        fallback: ['en-US'],
      },
    ],
  }
  const runtime = setup({
    meta: expanded,
    resources: { ...resources, 'ja-JP': { common: { language: '言語' } } },
  })
  await runtime.setPreference('ja-JP')
  expect(runtime.locale).toBe('ja-JP')
  expect(runtime.t('common:language')).toBe('言語')
  expect(runtime.headers['Accept-Language']).toBe('ja-JP')
  expect(runtime.resolveText('原名', { 'en-US': 'Fallback name' })).toBe('Fallback name')
})
test('save failure leaves active language and preference intact', async () => {
  const runtime = setup()
  runtime.setAccount(1, 'zh-CN', '0')
  await expect(
    runtime.setPreference('en-US', {
      save: async () => {
        throw Error('network')
      },
    })
  ).rejects.toThrow()
  expect(runtime.locale).toBe('zh-CN')
  expect(runtime.preference).toBe('zh-CN')
})
test('an old save cannot overwrite a new account', async () => {
  const runtime = setup()
  runtime.setAccount(1, 'zh-CN', '0')
  const save = Promise.withResolvers<void>()
  const pending = runtime.setPreference('en-US', {
    save: () => save.promise,
  })
  await Promise.resolve()
  runtime.setAccount(2, 'zh-CN', '0')
  save.resolve()
  await expect(pending).rejects.toThrow()
  expect(runtime.accountId).toBe('2')
  expect(runtime.locale).toBe('zh-CN')
})
test('an explicit login choice survives reload and is consumed only by a matching login', async () => {
  const data = new Map<string, string>()
  const storage: Parameters<typeof createLocaleRuntime>[0]['storage'] = {
    get: (key) => data.get(key) ?? null,
    set: (key, value) => data.set(key, value),
  }
  const runtime = setup({ storage })
  await runtime.setPreference('en-US')
  const submitted = runtime.loginPreference
  await runtime.setPreference('auto')
  runtime.confirmLoginPreference(submitted)
  expect(runtime.loginPreference).toBe('auto')

  const reloaded = setup({ storage })
  reloaded.initialize(false)
  expect(reloaded.preference).toBe('auto')
  expect(reloaded.loginPreference).toBe('auto')
  reloaded.confirmLoginPreference('auto')
  reloaded.setAccount(1, 'auto', '1')
  expect(reloaded.loginPreference).toBe(null)
  await reloaded.setPreference('en-US', { save: async (locale) => ({ locale, revision: '2' }) })
  reloaded.setAccount(null)
  expect(reloaded.preference).toBe('en-US')
  expect(reloaded.loginPreference).toBe(null)

  const next = setup({ storage })
  next.initialize(false)
  expect(next.preference).toBe('en-US')
  expect(next.loginPreference).toBe(null)
  next.setAccount(2, 'fr-CA', '0')
  expect(next.preference).toBe('fr-CA')
  expect(next.locale).toBe('zh-CN')
})
test('auto follows changed device locale without changing the preference', async () => {
  let device = 'en-US'
  const runtime = setup({ deviceLocales: () => [device] })
  const languages: string[] = []
  const preferences: string[] = []
  runtime.engine.on('languageChanged', (code) => languages.push(code))
  runtime.engine.on('preferenceChanged', (value) => preferences.push(value))
  await runtime.setPreference('auto')
  const oldHeaders = runtime.headers
  device = 'en-GB'
  runtime.refreshDeviceLocale()
  device = 'zh-CN'
  runtime.refreshDeviceLocale()
  runtime.refreshDeviceLocale()
  expect(languages).toStrictEqual(['en-US', 'zh-CN'])
  expect(preferences).toStrictEqual(['auto'])
  expect(runtime.preference).toBe('auto')
  expect(runtime.locale).toBe('zh-CN')
  expect(oldHeaders['Accept-Language']).toBe('en-US')
})
test('preference switches are serialized and recover after failed requests', async () => {
  const runtime = setup()
  runtime.setAccount(1, 'zh-CN', '0')
  const seen: string[] = []
  const save = async (value: string) => {
    seen.push(value)
    return { locale: value, revision: String(seen.length) }
  }
  await Promise.all([
    runtime.setPreference('en-US', { save }),
    runtime.setPreference('zh-CN', { save }),
  ])
  expect(seen).toStrictEqual(['en-US', 'zh-CN'])
  expect(runtime.locale).toBe('zh-CN')
})
test('fallback cycles and missing resources fail at registration', () => {
  expect(() =>
    createLocaleRegistry(
      {
        ...localeMetadata,
        locales: localeMetadata.locales.map((item) => ({ ...item, fallback: [item.code] })),
      },
      resources
    )
  ).toThrow(/cycle/)
  expect(() => createLocaleRegistry(localeMetadata, {})).toThrow(/Missing/)
})
