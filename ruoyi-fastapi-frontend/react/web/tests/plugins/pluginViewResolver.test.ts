import { expect, test } from 'vitest'
import { resolvePluginViewPath } from '../../src/utils/pluginViewResolver.ts'
test('resolves only supported plugin view paths', () => {
  expect(resolvePluginViewPath('plugin/ai/chat/index', '.tsx')).toBe(
    '../../plugins/ai/views/chat/index.tsx'
  )
  expect(resolvePluginViewPath('/plugin/bundle_demo/nested/view')).toBe(
    '../../plugins/bundle_demo/views/nested/view.jsx'
  )
  for (const value of [
    null,
    '',
    'plugin/../login',
    'plugin/ai/../login',
    'plugin/ai/chat.jsx',
    'plugin/a/index',
    'plugin/ai//index',
  ])
    expect(resolvePluginViewPath(value)).toBe('')
})
