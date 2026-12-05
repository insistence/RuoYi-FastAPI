import { EventEmitter } from 'node:events'
import { expect, test, vi } from 'vitest'
import Vue from 'vue'

vi.mock('../../src/i18n/index', () => ({
  i18n: { locale: 'zh-CN', preference: 'zh-CN', engine: new EventEmitter() },
}))

test('the adapter tracks language changes without claiming the uni-app instance locale', async () => {
  const { i18n } = await import('../../src/i18n/index')
  const { default: plugin, localeState } = await import('../../src/i18n/adapter')
  const App = Vue.extend({
    computed: { language: () => [localeState.locale, localeState.preference] },
  })
  App.use(plugin)
  const vm = new App() as InstanceType<typeof App> & { $locale?: string }
  expect('$locale' in vm).toBe(false)
  Object.defineProperty(vm, '$locale', { value: 'zh-Hans', writable: true })
  expect(vm.language).toStrictEqual(['zh-CN', 'zh-CN'])

  vm.$locale = 'en'
  i18n.engine.emit('languageChanged', 'en-US')
  i18n.engine.emit('preferenceChanged', 'auto')
  expect(vm.language).toStrictEqual(['en-US', 'auto'])
  expect(vm.$locale).toBe('en')
})
