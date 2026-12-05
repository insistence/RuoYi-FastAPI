import { expect, test } from 'vitest'
import { readFileSync } from 'node:fs'
import { translationPatch, localizeOptions } from '../../src/i18n/entities.ts'
import { createLocaleRuntime } from '../../src/i18n/runtime.ts'
import { registerGeneratedResources } from '../../src/i18n/generated.ts'

const meta = JSON.parse(
  readFileSync(new URL('../../src/i18n/locale-meta.json', import.meta.url), 'utf8')
)

function runtimeFor(config: Parameters<typeof createLocaleRuntime>[0]['meta']) {
  const data = new Map()
  return createLocaleRuntime({
    meta: config,
    resources: Object.fromEntries(
      config.locales.map(({ code }) => [code, { common: { fixture: 'fixture' } }])
    ),
    storage: { get: (key) => data.get(key), set: (key, value) => data.set(key, value) },
    scope: 'entity-test',
    deviceLocales: () => [],
  })
}

test('translation patches preserve omitted languages and explicitly delete cleared fields', () => {
  const original = { 'en-US': 'Name', 'fr-FR': 'Nom', 'ja-JP': '名前' }
  expect(
    Reflect.apply(translationPatch, undefined, [
      { 'en-US': '  Renamed  ', 'fr-FR': '', 'ja-JP': undefined },
      original,
    ])
  ).toStrictEqual({ 'en-US': 'Renamed', 'fr-FR': null })
  expect(translationPatch({ 'en-US': 'Name' }, original)).toStrictEqual({})
  expect(original['fr-FR']).toBe('Nom')
})

test('dictionary and tree labels follow the locale without changing values or source records', async () => {
  const runtime = runtimeFor(meta)
  type Option = {
    label: string
    labelI18n?: Record<string, string>
    value: string | number
    children?: Option[]
  }
  const options: Option[] = [
    {
      label: '原名',
      labelI18n: { 'en-US': 'Translated name' },
      value: 'business-code',
      children: [{ label: '子菜单', value: 0 }],
    },
  ]
  await runtime.setPreference('en-US')
  const translated = localizeOptions(options, runtime.resolveText)
  expect(translated[0].label).toBe('Translated name')
  expect(translated[0].value).toBe('business-code')
  expect(translated[0].children?.[0].label).toBe('子菜单')
  expect(translated[0].children?.[0].value).toBe(0)
  await runtime.setPreference('zh-CN')
  expect(localizeOptions(options, runtime.resolveText)[0].label).toBe('原名')
  expect(options[0].label).toBe('原名')
})

test('copied generated catalogs register independent namespaces and support a configured third locale', async () => {
  const expanded = {
    ...meta,
    locales: [
      ...meta.locales,
      {
        code: 'fr-FR',
        nativeName: 'Français',
        enabled: true,
        direction: 'ltr',
        aliases: ['fr'],
        fallback: ['en-US'],
      },
    ],
  }
  const runtime = runtimeFor(expanded)
  registerGeneratedResources(runtime, {
    './i18n/locales/zh-CN/generated.system.example.json': { title: '示例管理' },
    './i18n/locales/en-US/generated.system.example.json': {
      title: 'Example management',
      create: 'Create example',
    },
    './i18n/locales/fr-FR/generated.system.example.json': { title: 'Gestion des exemples' },
    './i18n/locales/en-US/common.json': { injected: 'not a generated module' },
  })
  await runtime.setPreference('fr-FR')
  expect(runtime.t('generated.system.example:title')).toBe('Gestion des exemples')
  expect(runtime.t('generated.system.example:create')).toBe('Create example')
  expect(runtime.engine.exists('common:injected')).toBe(false)
})
