import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { expect, test } from 'vitest'

const require = createRequire(import.meta.url)
const Vue = require('vue')
const { i18n, t } = require('./test-runtime.ts')
const { loadModule, createLoader } = require('../support/load-module.cts')

function component(name: string) {
  const load = createLoader({
    '@/utils/auth': { getToken: () => 'test-token' },
    quill: {},
    'quill/dist/quill.core.css': {},
    'quill/dist/quill.snow.css': {},
    'quill/dist/quill.bubble.css': {},
  })
  return load(fileURLToPath(new URL(`../../src/components/${name}/index.vue`, import.meta.url)))
    .default
}

test('direct uploads use the selected locale without mutating an earlier request snapshot', async () => {
  for (const name of ['Editor', 'FileUpload', 'ImageUpload', 'ExcelImportDialog']) {
    await i18n.setPreference('zh-CN')
    const definition = component(name)
    const vm = new Vue({ computed: { headers: definition.computed.headers } })
    const previousHeaders = vm.headers
    expect(previousHeaders['Accept-Language'], name).toBe('zh-CN')
    await i18n.setPreference('en-US')
    await Vue.nextTick()
    expect(vm.headers['Accept-Language'], name).toBe('en-US')
    expect(previousHeaders['Accept-Language'], name).toBe('zh-CN')
    expect(vm.headers.Authorization, name).toBe('Bearer test-token')
    vm.$destroy()
  }
  await i18n.setPreference('zh-CN')
})

test('editor tooltips and picker text react without recreating editor content', async () => {
  await i18n.setPreference('zh-CN')
  const definition = component('Editor')
  const vm = new Vue({
    data: { content: '<p>User content</p>' },
    computed: { editorLocaleStyles: definition.computed.editorLocaleStyles },
  })
  expect(vm.editorLocaleStyles['--editor-save']).toBe('"保存"')
  await i18n.setPreference('en-US')
  await Vue.nextTick()
  expect(vm.editorLocaleStyles['--editor-save']).toBe('"Save"')
  expect(vm.content).toBe('<p>User content</p>')
  vm.$destroy()
  await i18n.setPreference('zh-CN')
})

test('import feedback is a text node and preserves literal markup and newlines', () => {
  const vm = new Vue()
  const text = 'Row 1: <b>example</b>\nRow 2'
  type AlertContent = { children: Array<{ tag?: string; text: string }> }
  let message!: AlertContent
  vm.$alert = (node: AlertContent) => {
    message = node
  }
  component('ExcelImportDialog').methods.handleSuccess.call(vm, { msg: text })
  expect(message.children.length).toBe(1)
  expect(message.children[0].tag).toBe(undefined)
  expect(message.children[0].text).toBe(text)
  vm.$destroy()
})

test('download errors retain server detail and have a translated string fallback', () => {
  const { getResponseMessage } = loadModule(
    fileURLToPath(new URL('../../src/utils/errorCode.ts', import.meta.url))
  )
  expect(getResponseMessage({ code: 403, msg: 'Specific message' })).toBe('Specific message')
  expect(typeof getResponseMessage({ code: 403 })).toBe('string')
  const fallback = getResponseMessage({ code: 999, msg: '  ' })
  expect(typeof fallback).toBe('string')
  expect(fallback.trim()).toBeTruthy()
})
