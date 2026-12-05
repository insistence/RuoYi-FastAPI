import { createRequire } from 'node:module'
import { expect, test } from 'vitest'
const require = createRequire(import.meta.url)

const { resolvePluginViewPath } = require('../../src/utils/pluginViewResolver')

test('resolves plugin view paths and rejects invalid paths', () => {
  expect(resolvePluginViewPath('plugin/demo/index')).toBe('./demo/views/index.vue')
  expect(resolvePluginViewPath('/plugin/demo/detail/list')).toBe('./demo/views/detail/list.vue')
  expect(resolvePluginViewPath('system/user/index')).toBe('')
  expect(resolvePluginViewPath('plugin/demo')).toBe('')
  expect(resolvePluginViewPath('plugin/demo/../admin')).toBe('')
  expect(resolvePluginViewPath('plugin/demo//index')).toBe('')
  expect(resolvePluginViewPath('plugin/Demo/index')).toBe('')
  expect(resolvePluginViewPath('plugin/demo/index.vue')).toBe('')
  expect(resolvePluginViewPath('plugin/demo/detail\\list')).toBe('')
  expect(resolvePluginViewPath(null)).toBe('')
})
