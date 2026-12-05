import { readFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'
import { expect, test } from 'vitest'

const source = stripTypeScriptTypes(
  readFileSync(new URL('../../src/i18n/navigation.ts', import.meta.url), 'utf8')
)

test('native titles and tab labels follow the active page and language', () => {
  let locale = 'zh-CN'
  let route = 'pages/mine/setting/index'
  let options = {}
  const calls: Array<['title', string] | ['tab', number, string]> = []
  const events: Record<string, () => void> = {}
  const uni = {
    setNavigationBarTitle(value: { title: string }) {
      calls.push(['title', value.title])
    },
    setTabBarItem(value: { index: number; text: string }) {
      calls.push(['tab', value.index, value.text])
    },
  }
  const module = new Function(
    't',
    'i18n',
    'uni',
    'getCurrentPages',
    source
      .replace(/^import .*\n/gm, '')
      .replace('export function', 'function')
      .replace('export default', 'const plugin =') + '\nreturn { refreshNavigation, plugin }'
  )(
    (key: string) => `${locale}:${key}`,
    {
      engine: {
        on(event: string, handler: () => void) {
          events[event] = handler
        },
      },
    },
    uni,
    () => [{ route, options }]
  )
  module.plugin.install({ nextTick: (fn: () => void) => fn(), mixin() {} })
  module.refreshNavigation()
  expect(calls[0][1]).toBe('zh-CN:mobile:settings.title')
  expect(calls.filter((item) => item[0] === 'tab').length).toBe(3)
  calls.length = 0
  locale = 'en-US'
  events.languageChanged()
  expect(calls[0][1]).toBe('en-US:mobile:settings.title')
  expect(calls[1][2]).toBe('en-US:mobile:nav.home')
  calls.length = 0
  route = 'pages/common/textview/index'
  module.refreshNavigation()
  expect(
    calls.every((item) => item[0] === 'tab'),
    'custom content titles are preserved'
  ).toBeTruthy()
  route = 'pages/common/webview/index'
  options = { title: 'External report' }
  calls.length = 0
  module.refreshNavigation()
  expect(
    calls.every((item) => item[0] === 'tab'),
    'external titles survive onShow'
  ).toBeTruthy()
  events.languageChanged()
  expect(
    calls.every((item) => item[0] === 'tab'),
    'external titles survive language changes'
  ).toBeTruthy()
})
