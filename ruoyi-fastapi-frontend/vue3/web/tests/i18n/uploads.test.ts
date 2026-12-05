import { stripTypeScriptTypes } from 'node:module'
import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { computed, h, reactive, nextTick } from 'vue'
import { parse, compileScript } from '@vue/compiler-sfc'
import { transformSync } from 'esbuild'
import { testLocale } from './localeFixture.ts'

const state = reactive({ locale: testLocale.locale })
testLocale.engine.on('languageChanged', (locale) => {
  state.locale = locale
})
const t = (...[key, params]: Parameters<typeof testLocale.t>) => {
  void state.locale
  return testLocale.t(key, params)
}
const source = readFileSync(new URL('../../src/utils/uploadHeaders.ts', import.meta.url), 'utf8')
const getUploadHeaders = new Function(
  'i18n',
  'localeState',
  'getToken',
  source.replace(/^import .*$/gm, '').replace('export function', 'function') +
    '; return getUploadHeaders'
)(testLocale, state, () => 'token')

test('native upload components obtain fresh headers and leave in-flight snapshots unchanged', async () => {
  for (const name of ['Editor', 'ExcelImportDialog', 'FileUpload', 'ImageUpload']) {
    const source = readFileSync(
      new URL(`../../src/components/${name}/index.vue`, import.meta.url),
      'utf8'
    )
    // Compile the actual component as well as evaluating its header expression.
    const { descriptor } = parse(source)
    compileScript(descriptor, { id: name, inlineTemplate: true })
    const declaration = source.match(/const headers = (computed\(getUploadHeaders\))/)?.[1]
    if (!declaration) throw new Error('Missing declaration in component source')
    const headers = new Function('computed', 'getUploadHeaders', `return ${declaration}`)(
      computed,
      getUploadHeaders
    )
    await testLocale.setPreference('zh-CN')
    const original = headers.value
    await testLocale.setPreference('en-US')
    await nextTick()
    expect(headers.value['Accept-Language'], name).toBe('en-US')
    expect(headers.value.Authorization, name).toBe('Bearer token')
    expect(original['Accept-Language'], name).toBe('zh-CN')
  }
})

test('editor CSS text changes language without changing the document', async () => {
  const source = readFileSync(
    new URL('../../src/components/Editor/index.vue', import.meta.url),
    'utf8'
  )
  const expression = source.match(/const editorLocaleStyles = (computed\([\s\S]*?\n\}\)\))/)?.[1]
  if (!expression) throw new Error('Missing expression in component source')
  const styles = new Function('computed', 't', `return ${expression}`)(computed, t)
  await testLocale.setPreference('zh-CN')
  expect(styles.value['--editor-save']).toBe('"保存"')
  await testLocale.setPreference('en-US')
  expect(styles.value['--editor-save']).toBe('"Save"')
  expect(styles.value['--editor-heading1']).toBe('"Heading 1"')
})

test('pasted editor images capture the language separately for each request', async () => {
  const source = readFileSync(
    new URL('../../src/components/Editor/index.vue', import.meta.url),
    'utf8'
  )
  const functionSource = source.slice(
    source.indexOf('function insertImage('),
    source.indexOf('</script>')
  )
  const sent: Record<string, string>[] = []
  const insertImage = new Function(
    'axios',
    'uploadUrl',
    'getUploadHeaders',
    'FormData',
    'handleUploadSuccess',
    `${transformSync(functionSource, { loader: 'ts' }).code}; return insertImage`
  )(
    {
      post: (_url: string, _data: FormData, options: { headers: Record<string, string> }) => {
        sent.push(options.headers)
        return { then() {} }
      },
    },
    { value: '/common/upload' },
    getUploadHeaders,
    class {
      append() {}
    },
    () => {}
  )
  await testLocale.setPreference('zh-CN')
  insertImage({ name: 'first.png' })
  await testLocale.setPreference('en-US')
  insertImage({ name: 'second.png' })
  expect(sent[0]['Accept-Language']).toBe('zh-CN')
  expect(sent[1]['Accept-Language']).toBe('en-US')
})

test('import feedback is a text node and preserves literal markup and newlines', () => {
  const source = readFileSync(
    new URL('../../src/components/ExcelImportDialog/index.vue', import.meta.url),
    'utf8'
  )
  const handler = source.slice(
    source.indexOf('function handleSuccess('),
    source.indexOf('function handleSubmit(')
  )
  const text = 'Row 1: <b>example</b>\nRow 2'
  const messages: import('vue').VNode[] = []
  const bindings = {
    ElMessageBox: {
      alert(node: import('vue').VNode) {
        messages.push(node)
      },
    },
    h,
    t,
    visible: {},
    isUploading: {},
    selectedFile: {},
    uploadRef: {},
    emit() {},
  }
  const { code } = transformSync(handler, { loader: 'ts' })
  const handleSuccess = new Function(...Object.keys(bindings), `${code}; return handleSuccess`)(
    ...Object.values(bindings)
  )
  handleSuccess({ msg: text })
  const message = messages[0]
  expect(message.type).toBe('div')
  expect(message.children).toBe(text)
  expect(message.props?.innerHTML).toBe(undefined)
})

test('download errors retain server detail and have a translated string fallback', () => {
  const source = stripTypeScriptTypes(
    readFileSync(new URL('../../src/utils/errorCode.ts', import.meta.url), 'utf8')
  )
    .replace(/^import .*$/gm, '')
    .replace('export default errorCode', '')
    .replace('export function getResponseMessage', 'return function getResponseMessage')
  const getResponseMessage = new Function('t', source)(t)
  expect(getResponseMessage({ code: 403, msg: 'Specific message' })).toBe('Specific message')
  expect(typeof getResponseMessage({ code: 403 })).toBe('string')
  const fallback = getResponseMessage({ code: 999, msg: '  ' })
  expect(typeof fallback).toBe('string')
  expect(fallback.trim()).toBeTruthy()
})
