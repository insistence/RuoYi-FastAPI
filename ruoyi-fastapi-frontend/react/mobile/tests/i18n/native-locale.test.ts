import localeMetadata from '../../src/i18n/locale-meta.json'
import { stripTypeScriptTypes } from 'node:module'
import { readFileSync } from 'node:fs'
import { expect, test, vi } from 'vitest'
import { createLocaleRuntime } from '../../src/i18n/runtime.ts'

test('RN auto reads native language priority and rereads it after foregrounding', async () => {
  let nativeLocales: { languageTag: string }[] | Error = [
    { languageTag: 'ja-JP' },
    { languageTag: 'en-US' },
  ]
  const source = readFileSync(
    new URL('../../src/utils/deviceLocale.rn.ts', import.meta.url),
    'utf8'
  )
  const getDeviceLocales: () => string[] = new Function(
    'getLocales',
    stripTypeScriptTypes(source)
      .replace(/^import .*\n/gm, '')
      .replace('export function', 'function') + '\nreturn getDeviceLocales'
  )(() => {
    if (nativeLocales instanceof Error) throw nativeLocales
    return nativeLocales
  })
  const resources = Object.fromEntries(
    localeMetadata.locales.map(({ code }) => [code, { common: { ready: code } }])
  )
  const runtime = createLocaleRuntime({
    meta: localeMetadata,
    resources,
    scope: 'native-test',
    storage: { get: () => null, set() {} },
    deviceLocales: getDeviceLocales,
  })
  await runtime.setPreference('auto')
  expect(runtime.locale).toBe('en-US')
  nativeLocales = [{ languageTag: 'zh_CN' }]
  runtime.refreshDeviceLocale()
  expect(runtime.locale).toBe('zh-CN')
  expect(runtime.preference).toBe('auto')
  nativeLocales = new Error('native service unavailable')
  expect(() => runtime.refreshDeviceLocale()).not.toThrow()
  expect(runtime.locale).toBe('zh-CN')
})

test('login validation retains the key instead of capturing an old fixed translator', async () => {
  const source = readFileSync(new URL('../../src/pages/login.tsx', import.meta.url), 'utf8')
  const body = source.slice(
    source.indexOf('  async function submit('),
    source.indexOf('  return (')
  )
  const engine = createLocaleRuntime({
    meta: localeMetadata,
    resources: Object.fromEntries(
      ['zh-CN', 'en-US'].map((code) => [
        code,
        {
          auth: JSON.parse(
            readFileSync(
              new URL(`../../src/i18n/locales/${code}/auth.json`, import.meta.url),
              'utf8'
            )
          ),
          common: JSON.parse(
            readFileSync(
              new URL(`../../src/i18n/locales/${code}/common.json`, import.meta.url),
              'utf8'
            )
          ),
        },
      ])
    ),
    scope: 'validation-test',
    storage: { get: () => null, set() {} },
  }).engine
  type TranslateError = (t: ReturnType<typeof engine.getFixedT>) => string
  const setError = vi.fn<(error: TranslateError) => void>()
  const submit: () => Promise<void> = new Function(
    'lock',
    'form',
    'captcha',
    'setError',
    't',
    stripTypeScriptTypes(body) + '\nreturn submit'
  )(
    { current: false },
    { username: '', password: '', code: '' },
    { enabled: true },
    setError,
    engine.getFixedT('zh-CN', 'common')
  )
  await submit()
  expect(setError).toHaveBeenCalledOnce()
  const [[renderError]] = setError.mock.calls
  expect(renderError(engine.getFixedT('zh-CN', 'common'))).toBe('请输入您的账号')
  await engine.changeLanguage('en-US')
  expect(renderError(engine.getFixedT('en-US', 'common'))).toBe('Enter your username')
})
