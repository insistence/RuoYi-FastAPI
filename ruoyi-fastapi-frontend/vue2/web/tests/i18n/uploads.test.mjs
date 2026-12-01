import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'

const require = createRequire(import.meta.url)
const Vue = require('vue')
const { i18n, t } = require('./test-runtime.cjs')
const { loadModule, createLoader } = require('../support/load-module.cjs')

function component(name) {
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
    assert.equal(previousHeaders['Accept-Language'], 'zh-CN', name)
    await i18n.setPreference('en-US')
    await Vue.nextTick()
    assert.equal(vm.headers['Accept-Language'], 'en-US', name)
    assert.equal(previousHeaders['Accept-Language'], 'zh-CN', name)
    assert.equal(vm.headers.Authorization, 'Bearer test-token', name)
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
  assert.equal(vm.editorLocaleStyles['--editor-save'], '"保存"')
  await i18n.setPreference('en-US')
  await Vue.nextTick()
  assert.equal(vm.editorLocaleStyles['--editor-save'], '"Save"')
  assert.equal(vm.content, '<p>User content</p>')
  vm.$destroy()
  await i18n.setPreference('zh-CN')
})

test('import feedback is a text node and preserves literal markup and newlines', () => {
  const vm = new Vue()
  const text = 'Row 1: <b>example</b>\nRow 2'
  let message
  vm.$alert = (node) => {
    message = node
  }
  component('ExcelImportDialog').methods.handleSuccess.call(vm, { msg: text })
  assert.equal(message.children.length, 1)
  assert.equal(message.children[0].tag, undefined)
  assert.equal(message.children[0].text, text)
  vm.$destroy()
})

test('download errors retain server detail and have a translated string fallback', () => {
  const { getResponseMessage } = loadModule(
    fileURLToPath(new URL('../../src/utils/errorCode.ts', import.meta.url))
  )
  assert.equal(getResponseMessage({ code: 403, msg: 'Specific message' }), 'Specific message')
  assert.equal(typeof getResponseMessage({ code: 403 }), 'string')
  const fallback = getResponseMessage({ code: 999, msg: '  ' })
  assert.equal(typeof fallback, 'string')
  assert.ok(fallback.trim())
})
