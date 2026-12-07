import { expect, test } from 'vitest'
import { inputComponents, selectComponents } from '../../src/utils/generator/config.ts'
import {
  cleanDrawingDefaultValue,
  drawingDefaultValue,
  initDrawingDefaultValue,
} from '../../src/utils/generator/drawingDefault.ts'
import { setMessageTranslator } from '../../src/i18n/message.ts'
import { normalizePluginOperationLogDetail } from '../../src/utils/pluginPlanFormatter.ts'
import { getPluginReleaseView } from '../../src/utils/pluginReleaseFormatter.ts'
import { testLocale } from './localeFixture.ts'
import { initialPreviewFile, previewFileLabel } from '../../src/views/tool/gen/preview.ts'

test('generated locale resources retain distinct preview labels and full file identities', () => {
  const files = {
    'vue/index.vue.jinja2': '<template />',
    'python/do.py.jinja2': 'class Demo: pass',
    'clients/admin console/vue3/web/src/i18n/locales/zh-CN/demo.json': '{}',
    'clients/admin console/vue3/web/src/i18n/locales/en-US/demo.json': '{}',
    'applications/业务服务/i18n/catalogs/en-US/LC_MESSAGES/core/generated.demo.item.po':
      'msgid "demo"',
    'applications/业务服务/i18n/catalogs/zh-CN/LC_MESSAGES/core/generated.demo.item.po':
      'msgid "demo"',
  }
  expect(initialPreviewFile(files)).toBe('python/do.py.jinja2')
  expect(previewFileLabel('vue/index.vue.jinja2')).toBe('index.vue')
  expect(previewFileLabel('do.py.jinja2')).toBe('do.py')
  const jsonKeys = Object.keys(files).filter((key) => key.endsWith('.json'))
  expect(jsonKeys.map(previewFileLabel)).toStrictEqual(jsonKeys)
  for (const locale of ['zh-CN', 'en-US']) {
    expect(
      previewFileLabel(
        `applications/业务服务/i18n/catalogs/${locale}/LC_MESSAGES/core/generated.demo.item.po`
      )
    ).toBe(`${locale}/core/generated.demo.item.po`)
  }
  expect(new Set(Object.keys(files).map(previewFileLabel)).size).toBe(Object.keys(files).length)
})

test('preview defaults to an available resource when no Python model template exists', () => {
  expect(
    initialPreviewFile({ 'clients/admin console/vue3/web/src/i18n/locales/en-US/demo.json': '{}' })
  ).toBe('clients/admin console/vue3/web/src/i18n/locales/en-US/demo.json')
  expect(initialPreviewFile({})).toBe('')
})

test('palette labels follow the locale while cloned form values remain unchanged', async () => {
  setMessageTranslator(testLocale.t)
  await testLocale.setPreference('zh-CN')
  expect(inputComponents[0].label).toBe('单行文本')
  const existing = JSON.parse(
    JSON.stringify(selectComponents[0])
  ) as (typeof selectComponents)[number]
  await testLocale.setPreference('en-US')
  expect(inputComponents[0].label).toBe('Single-line text')
  expect(existing.label).toBe('下拉选择')
  if (!selectComponents[0].options || !existing.options) throw new Error('Expected select options')
  expect(selectComponents[0].options.map((item) => item.value)).toStrictEqual(
    existing.options.map((item) => item.value)
  )
  cleanDrawingDefaultValue()
  initDrawingDefaultValue()
  expect(drawingDefaultValue[0].label).toBe('Phone number')
  expect(drawingDefaultValue[0].vModel).toBe('mobile')
  await testLocale.setPreference('zh-CN')
  expect(drawingDefaultValue[0].label).toBe('Phone number')
  cleanDrawingDefaultValue()
  setMessageTranslator(undefined)
})

test('translated release summaries retain the selected worker count', async () => {
  setMessageTranslator(testLocale.t)
  await testLocale.setPreference('en-US')
  const release = {
    status: 'ready',
    healthyWorkers: 2,
    disabledWorkers: 3,
    liveWorkers: 5,
    expectedWorkers: 6,
  }
  expect(getPluginReleaseView({ enabled: '0', release }).workerSummary).toMatch(
    /2.*Live 5.*Expected 6/
  )
  expect(getPluginReleaseView({ enabled: '1', release }).workerSummary).toMatch(
    /3.*Live 5.*Expected 6/
  )
  setMessageTranslator(undefined)
})

test('plugin validation groups retain their severity in each language', async () => {
  setMessageTranslator(testLocale.t)
  try {
    for (const locale of ['zh-CN', 'en-US']) {
      await testLocale.setPreference(locale)
      const detail = normalizePluginOperationLogDetail({
        result: { manifestIssues: [{}], manifestWarnings: [{}, { level: 'info' }] },
      })
      expect(detail.validationItems.map((item) => item.level)).toStrictEqual([
        'error',
        'warning',
        'info',
      ])
    }
  } finally {
    setMessageTranslator(undefined)
  }
})
