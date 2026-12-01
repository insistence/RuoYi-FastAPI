import assert from 'node:assert/strict'
import { resolvePluginViewPath } from '../../src/utils/pluginViewResolver.ts'
assert.equal(
  resolvePluginViewPath('plugin/ai/chat/index', '.tsx'),
  '../../plugins/ai/views/chat/index.tsx'
)
assert.equal(
  resolvePluginViewPath('/plugin/bundle_demo/nested/view'),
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
  assert.equal(resolvePluginViewPath(value), '')
