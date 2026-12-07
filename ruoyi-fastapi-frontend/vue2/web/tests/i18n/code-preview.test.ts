import { expect, test } from 'vitest'
import hljs from 'highlight.js/lib/core'
import json from 'highlight.js/lib/languages/json'
import python from 'highlight.js/lib/languages/python'
import {
  highlightPreviewCode,
  initialPreviewFile,
  previewFileLabel,
} from '../../src/utils/codePreview.ts'

hljs.registerLanguage('json', json)
hljs.registerLanguage('py', python)

test('generated JSON locale files have distinct readable tabs and valid highlighted content', () => {
  const paths = [
    'clients/admin console/vue2/web/src/i18n/locales/zh-CN/demo.json',
    'clients/admin console/vue2/web/src/i18n/locales/en-US/demo.json',
  ]
  expect(previewFileLabel(paths[0])).not.toBe(previewFileLabel(paths[1]))
  expect(previewFileLabel(paths[0])).toBe(paths[0])
  const highlighted = highlightPreviewCode(
    '{"title":"<img src=x onerror=alert(1)>"}',
    paths[0],
    hljs
  )
  expect(highlighted).toMatch(/&lt;img/)
  expect(highlighted).not.toMatch(/<img/)
})

test('gettext catalog tabs show the language and file name', () => {
  for (const locale of ['zh-CN', 'en-US']) {
    expect(
      previewFileLabel(
        `applications/业务服务/i18n/catalogs/${locale}/LC_MESSAGES/core/generated.demo.item.po`
      )
    ).toBe(`${locale}/core/generated.demo.item.po`)
  }
})

test('Python template remains the initial tab with its actual unique key', () => {
  const files = {
    'clients/admin console/vue2/web/src/i18n/locales/en-US/demo.json': '{}',
    'python/do.py.jinja2': 'class Demo: pass',
  }
  expect(initialPreviewFile(files)).toBe('python/do.py.jinja2')
  expect(previewFileLabel('python/do.py.jinja2')).toBe('do.py')
  expect(highlightPreviewCode(files['python/do.py.jinja2'], 'python/do.py.jinja2', hljs)).toMatch(
    /class/
  )
  expect(initialPreviewFile({ 'new/README.md': 'text' })).toBe('new/README.md')
  expect(initialPreviewFile({})).toBe('')
})

test('unsupported preview formats render escaped text without throwing or injecting HTML', () => {
  for (const path of ['README.md', 'README.constructor', 'README.__proto__']) {
    expect(highlightPreviewCode('<script>&</script>', path, hljs)).toBe(
      '&lt;script&gt;&amp;&lt;/script&gt;'
    )
  }
})
