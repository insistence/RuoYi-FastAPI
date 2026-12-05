import { expect, test } from 'vitest'

import { resolvePluginViewPath } from '../../src/utils/pluginViewResolver.ts'
import { resolvePluginViewPath as legacyResolver } from '../../src/utils/pluginViewResolver.js'

test('resolves the current and legacy plugin view paths consistently', () => {
  expect(legacyResolver).toBe(resolvePluginViewPath)
  expect(resolvePluginViewPath('plugin/demo/index')).toBe('../../../plugins/demo/views/index.vue')
  expect(resolvePluginViewPath('/plugin/demo/detail/list')).toBe(
    '../../../plugins/demo/views/detail/list.vue'
  )
  expect(resolvePluginViewPath('system/user/index')).toBe('')
  expect(resolvePluginViewPath('plugin/demo')).toBe('')
  expect(resolvePluginViewPath('plugin/demo/../admin')).toBe('')
  expect(resolvePluginViewPath('plugin/demo//index')).toBe('')
  expect(resolvePluginViewPath('plugin/Demo/index')).toBe('')
  expect(resolvePluginViewPath('plugin/demo/index.vue')).toBe('')
  expect(resolvePluginViewPath('plugin/demo/detail\\list')).toBe('')
  expect(resolvePluginViewPath(null)).toBe('')
})
