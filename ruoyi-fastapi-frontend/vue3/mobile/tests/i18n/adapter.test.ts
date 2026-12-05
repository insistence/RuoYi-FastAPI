import { expect, test } from 'vitest'
import plugin, { localeState, useI18n } from '../../src/i18n/adapter.ts'
import { computed, createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'

test('uni-app can change its app instance locale after the translation plugin is installed', async () => {
  const app = createSSRApp({
    created() {
      let locale = 'zh-CN'
      // uni-app 在应用实例上定义此属性，uni.setLocale 通过 Vue 代理写入。
      Object.defineProperty(this, '$locale', {
        get: () => locale,
        set: (value) => {
          locale = value
        },
      })
      this.$locale = 'en-US'
    },
    render() {
      return h('span', this.$locale)
    },
  })
  app.use(plugin)
  expect('$locale' in app.config.globalProperties).toBe(false)
  expect(await renderToString(app)).toBe('<span>en-US</span>')

  const language = computed(() => [localeState.locale, localeState.preference])
  expect(language.value).toStrictEqual(['zh-CN', 'zh-CN'])
  const { engine } = useI18n().i18n
  await engine.changeLanguage('en-US')
  engine.emit('preferenceChanged', 'auto')
  expect(language.value).toStrictEqual(['en-US', 'auto'])
})
