import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { expect, test } from 'vitest'
import { withLocalePatch } from '../../src/utils/localePayload.ts'
import { restoreVisitedViews, serializeVisitedViews } from '../../src/utils/tagsView.ts'
import { createLocaleRuntime } from '../../src/i18n/runtime.ts'
import LocaleForms from '../../src/i18n/forms.ts'

const require = createRequire(import.meta.url)
const Vue = require('vue')
const VueRouter = require('vue-router')
Vue.use(VueRouter)
const meta = JSON.parse(
  readFileSync(new URL('../../src/i18n/locale-meta.json', import.meta.url), 'utf8')
)
const i18n = createLocaleRuntime({
  meta,
  resources: {
    'zh-CN': { common: { title: '首页' } },
    'en-US': { common: { title: 'Home' } },
  },
  storage: { get: () => null, set() {} },
  scope: 'test',
  deviceLocales: () => ['zh-CN'],
})
const { createLoader } = require('../support/load-module.cts')
const { fileURLToPath } = require('node:url')
const load = createLoader({ './index': { i18n } })
const adapter = load(fileURLToPath(new URL('../../src/i18n/adapter.ts', import.meta.url)))
Vue.use(adapter.default)

function router() {
  return new VueRouter({
    mode: 'abstract',
    routes: [
      {
        path: '/index',
        name: 'Index',
        component: {},
        meta: { title: '首页', titleKey: 'common:title', affix: true },
      },
      {
        path: '/menu/:id',
        name: 'Menu',
        component: {},
        meta: { title: '菜单', titleI18n: { 'en-US': '<b>Menu</b>' } },
      },
    ],
  })
}

test('route and dictionary labels react without changing the route, input or values', async () => {
  await i18n.setPreference('zh-CN')
  const route = router().resolve('/menu/7?tab=profile#details').route
  const DictData = createLoader({ '@/i18n/adapter': adapter })(
    fileURLToPath(new URL('../../src/utils/dict/DictData.ts', import.meta.url))
  ).default
  const option = new DictData('正常', '0', { dictLabelI18n: { 'en-US': 'Active' } })
  const vm = new Vue({
    data: { input: '未保存', option },
    computed: {
      title() {
        return adapter.resolveRouteTitle(route)
      },
      label(this: { option: { label: string } }) {
        return this.option.label
      },
    },
  })
  expect(vm.title).toBe('菜单')
  expect(vm.label).toBe('正常')
  await i18n.setPreference('en-US')
  await Vue.nextTick()
  expect(vm.title).toBe('<b>Menu</b>')
  expect(vm.label).toBe('Active')
  expect(option.value).toBe('0')
  expect(route.query.tab).toBe('profile')
  expect(vm.input).toBe('未保存')
  await i18n.setPreference('zh-CN')
  expect(vm.label).toBe('正常')
  vm.$destroy()
})

test('persisted tabs restore current metadata and explicit custom titles', () => {
  const instance = router()
  const original = instance.resolve('/menu/7?tab=profile#details').route
  const snapshot = serializeVisitedViews([
    instance.resolve('/index').route,
    { ...original, customTitle: 'User title' },
  ])
  expect(snapshot.views.length).toBe(1)
  expect(!('title' in snapshot.views[0]) && !('meta' in snapshot.views[0])).toBeTruthy()
  const restored = restoreVisitedViews(snapshot, (location) => instance.resolve(location).route)
  expect(restored[0].customTitle).toBe('User title')
  expect(restored[0].params.id).toBe('7')
  expect(restored[0].hash).toBe('#details')
})

test('locale patches preserve omitted languages and distinguish updates from deletion', () => {
  expect(
    withLocalePatch({ menuName: '菜单', menuNameI18n: { 'en-US': 'Old', ja: '旧' } })
  ).toStrictEqual({ menuName: '菜单' })
  expect(
    withLocalePatch({
      dictLabel: '正常',
      dictLabelI18n: { 'en-US': 'Active', ja: '有効' },
      dictLabelI18nPatch: { 'en-US': 'Enabled', ja: null },
    })
  ).toStrictEqual({ dictLabel: '正常', dictLabelI18n: { 'en-US': 'Enabled', ja: null } })
})

test('a locale change revalidates only fields already displaying errors', () => {
  type LocaleMixin = { watch: { '$locale.locale': (this: typeof form) => void } }
  let mixin!: LocaleMixin
  LocaleForms.install({
    mixin(value: LocaleMixin) {
      mixin = value
    },
  } as unknown as Parameters<typeof LocaleForms.install>[0])
  const calls: string[] = []
  const form = {
    $options: { name: 'ElForm' },
    $nextTick: (fn: () => void) => fn(),
    fields: [
      { validateState: 'error', validate: (trigger: string) => calls.push(trigger) },
      { validateState: '', validate: () => expect.fail('untouched field validated') },
      { validateState: 'success', validate: () => expect.fail('valid field validated') },
    ],
  }
  mixin.watch['$locale.locale'].call(form)
  expect(calls).toStrictEqual([''])
})

test('a plugin translator tracks Vue computed text without replacing its draft', async () => {
  const plugin = adapter.createPluginI18n(
    meta,
    {
      'zh-CN': { 'plugin.test': { title: '插件标题' } },
      'en-US': { 'plugin.test': { title: 'Plugin title' } },
    },
    'plugin.test'
  )
  const vm = new Vue({
    data: () => ({ draft: 'unsaved' }),
    computed: { title: () => plugin.t('title') },
  })
  await i18n.setPreference('zh-CN')
  await Vue.nextTick()
  expect(vm.title).toBe('插件标题')
  await i18n.setPreference('en-US')
  await Vue.nextTick()
  expect(vm.title).toBe('Plugin title')
  expect(vm.draft).toBe('unsaved')
  plugin.removePluginLocales()
  vm.$destroy()
})
