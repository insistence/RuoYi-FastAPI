import { expect, test, vi } from 'vitest'
import { createLocaleRuntime, createLocaleRegistry } from '../../src/i18n/runtime.ts'

import localeMetadata from '../../src/i18n/locale-meta.json'
const resources = {
  'zh-CN': { common: { sample: '中文' } },
  'en-US': { common: { sample: 'English' } },
}
function setup(
  storage: Parameters<typeof createLocaleRuntime>[0]['storage'] = {
    get: () => null,
    set: () => {},
  },
  extra: Partial<Parameters<typeof createLocaleRuntime>[0]> = {}
) {
  return createLocaleRuntime({
    meta: localeMetadata,
    resources,
    scope: 'contract:api',
    storage,
    ...extra,
  })
}
const key = 'contract:api:locale:v2:user:7'

test('declared language families preserve exact variants', () => {
  const registry = createLocaleRegistry(localeMetadata, resources)
  expect(registry.resolve('auto', ['en-GB'])).toBe('en-US')
  expect(registry.resolve('auto', ['en-AU'])).toBe('en-US')
  const expanded = {
    ...localeMetadata,
    defaultLocale: 'en-US',
    locales: [
      ...localeMetadata.locales,
      {
        code: 'en-GB',
        nativeName: 'British English',
        direction: 'ltr',
        enabled: true,
        aliases: [],
        fallback: ['en-US'],
      },
    ],
  }
  const precise = createLocaleRegistry(expanded, { ...resources, 'en-GB': {} })
  expect(precise.resolve('en-GB')).toBe('en-GB')
  expect(precise.resolve('zh-TW')).toBe('en-US')
  expect(() =>
    createLocaleRegistry({ ...localeMetadata, languageFallbacks: { en: 'missing' } }, resources)
  ).toThrow(/Invalid language fallback/)
})

test('source language supplies missing text independently of the negotiation default', async () => {
  const expanded = {
    ...localeMetadata,
    defaultLocale: 'en-US',
    locales: [
      ...localeMetadata.locales,
      {
        code: 'ja-JP',
        nativeName: '日本語',
        direction: 'ltr',
        enabled: true,
        aliases: [],
        fallback: [],
      },
    ],
  }
  const runtime = setup(undefined, {
    meta: expanded,
    resources: { ...resources, 'ja-JP': { common: {} } },
  })
  expect(runtime.registry.resolve('unknown')).toBe('en-US')
  await runtime.setPreference('ja-JP')
  expect(runtime.t('common:sample')).toBe('中文')
  expect(runtime.resolveText('原始名称', { 'en-US': 'English name' })).toBe('原始名称')
})

test('delayed save responses cannot overwrite a newer server revision from another tab', async () => {
  const data = new Map<string, string>()
  const events: Array<[string, string]> = []
  const storage: Parameters<typeof createLocaleRuntime>[0]['storage'] = {
    get: (k) => data.get(k) ?? null,
    set: (k, v) => {
      data.set(k, v)
      events.push([k, v])
    },
  }
  const a = setup(storage),
    b = setup(storage)
  a.setAccount(7, 'zh-CN', '0')
  b.setAccount(7, 'zh-CN', '0')
  const gate = Promise.withResolvers<void>()
  let server = { locale: 'zh-CN', revision: '0' }
  const delayed = a.setPreference('en-US', {
    save: async () => {
      server = { locale: 'en-US', revision: '1' }
      const response = { ...server }
      await gate.promise
      return response
    },
  })
  await Promise.resolve()
  await b.setPreference('auto', { save: async () => (server = { locale: 'auto', revision: '2' }) })
  a.acceptStorageEvent(key, data.get(key) ?? null)
  const writes = events.length
  gate.resolve()
  await delayed
  expect(server).toStrictEqual({ locale: 'auto', revision: '2' })
  expect(a.preference).toBe('auto')
  expect(b.preference).toBe('auto')
  expect(events.length).toBe(writes)
  expect(JSON.parse(data.get(key) ?? 'null')).toStrictEqual(server)
})

test('out-of-order storage and profile reads preserve the latest decimal revision', () => {
  const data = new Map<string, string>()
  const storage: Parameters<typeof createLocaleRuntime>[0]['storage'] = {
    get: (k) => data.get(k) ?? null,
    set: (k, v) => data.set(k, v),
  }
  const runtime = setup(storage)
  runtime.setAccount(7, 'en-US', '9007199254740993')
  const old = JSON.stringify({ locale: 'zh-CN', revision: '9007199254740992' })
  data.set(key, old)
  runtime.acceptStorageEvent(key, old)
  runtime.setAccount(7, 'zh-CN', '9007199254740992')
  expect(runtime.preference).toBe('en-US')
  expect(runtime.preferenceRevision).toBe('9007199254740993')
  expect(JSON.parse(data.get(key) ?? 'null')?.revision).toBe('9007199254740993')
  const restored = setup(storage)
  restored.initialize(true)
  expect(restored.preference).toBe('en-US')
  expect(restored.preferenceRevision).toBe('9007199254740993')
})

test('timeout recovery uses the authoritative snapshot and rejects malformed snapshots', async () => {
  const runtime = setup()
  runtime.setAccount(7, 'zh-CN', '1')
  await runtime.setPreference('en-US', {
    save: async () => {
      throw Error('timeout')
    },
    readBack: async () => ({ locale: 'en-US', revision: '2' }),
  })
  expect(runtime.preferenceRevision).toBe('2')
  await expect(
    runtime.setPreference('zh-CN', { save: async () => ({ locale: 'zh-CN' }) })
  ).rejects.toThrow(/Invalid locale snapshot/)
  expect(runtime.preference).toBe('en-US')
})

test('offline account snapshots and API instances are isolated', async () => {
  const data = new Map<string, string>()
  const storage: Parameters<typeof createLocaleRuntime>[0]['storage'] = {
    get: (k) => data.get(k) ?? null,
    set: (k, v) => data.set(k, v),
  }
  const runtime = setup(storage)
  runtime.setAccount(7, 'en-US', '1')
  const restored = setup(storage)
  restored.initialize(true)
  expect(restored.preference).toBe('en-US')
  expect(restored.preferenceRevision).toBe('1')
  restored.setAccount(8, 'zh-CN', '0')
  restored.acceptStorageEvent(key, JSON.stringify({ locale: 'auto', revision: '9' }))
  expect(restored.preference).toBe('zh-CN')
  restored.setAccount(null)
  expect(restored.preference).toBe('zh-CN')
  expect(restored.loginPreference).toBe(null)
  const other = setup(storage, { scope: 'other:api' })
  other.initialize(true)
  expect(other.accountId).toBe(null)
  expect(other.preference).toBe('zh-CN')
})

test('refreshing the same account does not cancel a pending save', async () => {
  const runtime = setup()
  runtime.setAccount(7, 'zh-CN', '0')
  const save = Promise.withResolvers<{ locale: string; revision: string }>()
  const pending = runtime.setPreference('en-US', {
    save: () => save.promise,
  })
  await Promise.resolve()
  runtime.setAccount(7, 'zh-CN', '0')
  save.resolve({ locale: 'en-US', revision: '1' })
  await pending
  expect(runtime.preference).toBe('en-US')
  expect(runtime.preferenceRevision).toBe('1')
})

test('timeout read-back adopts a newer remote preference even when the requested change lost', async () => {
  const runtime = setup()
  runtime.setAccount(7, 'zh-CN', '1')
  await expect(
    runtime.setPreference('en-US', {
      save: async () => {
        throw Error('timeout')
      },
      readBack: async () => ({ locale: 'auto', revision: '3' }),
    })
  ).rejects.toThrow(/timeout/)
  expect(runtime.preference).toBe('auto')
  expect(runtime.preferenceRevision).toBe('3')
})

test('invalid profile snapshots leave the current account and its revision intact', () => {
  const runtime = setup()
  runtime.setAccount(7, 'en-US', '4')
  expect(() => Reflect.apply(runtime.setAccount, runtime, [undefined, 'zh-CN', '4'])).toThrow(
    /Missing locale account/
  )
  expect(() => Reflect.apply(runtime.setAccount, runtime, [8, 'zh-CN', 4])).toThrow(
    /Invalid locale snapshot/
  )
  expect(() => runtime.setAccount(8, 'zh-CN')).toThrow(/Invalid locale snapshot/)
  expect(runtime.accountId).toBe('7')
  expect(runtime.preferenceRevision).toBe('4')
  expect(runtime.preference).toBe('en-US')
})

test('dynamic names keep the database source when an application uses English source catalogs', async () => {
  const expanded = {
    ...localeMetadata,
    sourceLocale: 'en-US',
    locales: [
      ...localeMetadata.locales,
      { code: 'ja-JP', nativeName: '日本語', direction: 'ltr', enabled: true, fallback: [] },
    ],
  }
  const runtime = setup(undefined, {
    meta: expanded,
    resources: { ...resources, 'ja-JP': { common: {} } },
  })
  const translations = { 'en-US': 'Users' }
  await runtime.setPreference('en-US')
  expect(runtime.resolveText('用户管理', translations)).toBe('Users')
  await runtime.setPreference('ja-JP')
  expect(runtime.t('common:sample')).toBe('English')
  expect(runtime.resolveText('用户管理', translations)).toBe('用户管理')
})

test('a missing key keeps explicit fallback text or uses a safe label and reports only once', ({
  onTestFinished,
}) => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  onTestFinished(() => warn.mockRestore())
  const runtime = setup(undefined, {
    appVersion: '2.0.0',
    resources: {
      ...resources,
      'en-US': { common: { translationUnavailable: 'Text unavailable' } },
    },
  })
  const t = runtime.engine.getFixedT('en-US', 'layout')
  const options = { name: 'Private name' }
  expect(t('missing', { ...options, defaultValue: 'Hello {{name}}' })).toBe('Hello Private name')
  expect(t('missing', options)).toBe('Text unavailable')
  expect(warn.mock.calls.length).toBe(1)
  expect(warn.mock.calls[0]).toStrictEqual([
    'Missing translation',
    { namespace: 'layout', key: 'missing', locale: 'en-US', version: '2.0.0' },
  ])
})
