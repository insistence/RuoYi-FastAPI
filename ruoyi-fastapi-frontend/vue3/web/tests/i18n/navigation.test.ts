import { registerGeneratedResources } from '../../src/i18n/generated.ts'
import { expect, afterAll, test } from 'vitest'
import { mkdtemp, mkdir, rm, writeFile, readdir, readFile } from 'node:fs/promises'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { join } from 'node:path'
import { build } from 'esbuild'
import { computed, effectScope, nextTick, reactive, shallowRef, watch } from 'vue'
import { createMemoryHistory, createRouter } from 'vue-router'
import { restoreVisitedViews, serializeVisitedViews } from '../../src/utils/tagsView.ts'

const root = fileURLToPath(new URL('../../', import.meta.url))
const cache = join(root, 'node_modules/.cache')
await mkdir(cache, { recursive: true })
const temporary = await mkdtemp(join(cache, 'i18n-tests-'))
afterAll(() => rm(temporary, { recursive: true, force: true }))
const inject = join(temporary, 'auto-imports.mjs')
await writeFile(inject, "export { ref, computed } from 'vue'\n")
const output = join(temporary, 'application.mjs')
await build({
  stdin: {
    contents: `
      export { t, useI18n, resolveRouteTitle } from './src/i18n/adapter.ts'
      export { pluginI18n } from './plugins/ai/i18n.js'
      export { useLocaleForm } from './src/composables/useLocaleForm.ts'
      export { usePasswordRule } from './src/utils/passwordRule.ts'
    `,
    resolveDir: root,
  },
  outfile: output,
  bundle: true,
  platform: 'node',
  format: 'esm',
  packages: 'external',
  alias: { '@': join(root, 'src') },
  inject: [inject],
  define: { 'import.meta.env': JSON.stringify({ VITE_APP_BASE_API: '/test-api' }) },
})

const previousStorage = globalThis.sessionStorage
Object.defineProperty(globalThis, 'sessionStorage', {
  configurable: true,
  writable: true,
  value: { getItem: () => null },
})
const { t, useI18n, resolveRouteTitle, useLocaleForm, usePasswordRule, pluginI18n } = await import(
  pathToFileURL(output).href
)
if (previousStorage === undefined) Reflect.deleteProperty(globalThis, 'sessionStorage')
else globalThis.sessionStorage = previousStorage
const { i18n } = useI18n()
const generatedResources: Parameters<typeof registerGeneratedResources>[1] = {}
for (const entry of i18n.registry.entries) {
  const directory = join(root, 'src/i18n/locales', entry.code)
  for (const file of (await readdir(directory)).filter((name) =>
    /^generated\..+\.json$/.test(name)
  )) {
    generatedResources[`./i18n/locales/${entry.code}/${file}`] = JSON.parse(
      await readFile(join(directory, file), 'utf8')
    )
  }
}
registerGeneratedResources(i18n, generatedResources)

function createTestRouter() {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      {
        path: '/index',
        name: 'Index',
        component: {},
        meta: { title: '首页', titleKey: 'layout:routes.home', affix: true },
      },
      {
        path: '/user/:id',
        name: 'User',
        component: {},
        meta: { title: '个人中心', titleKey: 'layout:routes.profile' },
      },
      {
        path: '/custom',
        name: 'Custom',
        component: {},
        meta: { title: '原始名称', titleI18n: { 'en-US': '<b>Custom menu</b>' } },
      },
      {
        path: '/:pathMatch(.*)*',
        component: {},
        meta: { title: '找不到网页', titleKey: 'layout:routes.notFound' },
      },
    ],
  })
}

test('route titles react to language changes without replacing route or form state', async () => {
  const router = createTestRouter()
  await router.push('/user/42?tab=profile#details')
  const route = router.currentRoute.value
  const input = reactive({ nickname: '未保存的输入' })
  const title = computed(() => resolveRouteTitle(router.currentRoute.value))
  await i18n.setPreference('zh-CN')
  expect(title.value).toBe('个人中心')
  await i18n.setPreference('en-US')
  expect(title.value).toBe('Profile')
  expect(router.currentRoute.value).toBe(route)
  expect(input.nickname).toBe('未保存的输入')
  expect(route.meta.title).toBe('个人中心')
  expect(resolveRouteTitle(router.resolve('/custom'))).toBe('<b>Custom menu</b>')
  await i18n.setPreference('zh-CN')
  expect(resolveRouteTitle(router.resolve('/custom'))).toBe('原始名称')
})

test('persisted tabs retain route parameters and explicit titles, not translated metadata', () => {
  const router = createTestRouter()
  const profile = router.resolve('/user/42?tab=profile#details')
  const snapshot = serializeVisitedViews([
    router.resolve('/index'),
    { ...profile, title: 'Stale translated title' },
    { ...router.resolve('/custom'), customTitle: 'layout:routes.home' },
  ])
  expect(snapshot.version).toBe(1)
  expect(snapshot.views.length).toBe(2)
  expect(snapshot.views.every((view) => !('title' in view) && !('meta' in view))).toBeTruthy()
  const restored = restoreVisitedViews(JSON.parse(JSON.stringify(snapshot)), (view) =>
    router.resolve(view)
  )
  expect(restored[0].params?.id).toBe('42')
  expect(restored[0].query?.tab).toBe('profile')
  expect(restored[0].hash).toBe('#details')
  expect(restored[0].meta.titleKey).toBe('layout:routes.profile')
  expect(restored[1].customTitle).toBe('layout:routes.home')
})

test('malformed saved tabs are ignored', () => {
  const router = createTestRouter()
  expect(restoreVisitedViews({ version: 99, views: [] }, router.resolve)).toStrictEqual([])
  expect(restoreVisitedViews({ version: 1, views: 'invalid' }, router.resolve)).toStrictEqual([])
})

test('language changes revalidate visible errors only and stop when the form is disposed', async () => {
  await i18n.setPreference('zh-CN')
  const input = { username: 'retained', password: '' }
  const message = shallowRef(t('auth:login.passwordRequired'))
  let validations = 0
  const form = shallowRef({
    fields: [
      {
        validateState: 'error',
        validate: async () => {
          validations++
          message.value = t('auth:login.passwordRequired')
          throw new Error(message.value)
        },
      },
      { validateState: '', validate: () => expect.fail('untouched field was validated') },
      { validateState: 'success', validate: () => expect.fail('valid field was validated') },
    ],
  })
  const scope = effectScope()
  scope.run(() => useLocaleForm(form))
  try {
    await i18n.setPreference('en-US')
    await nextTick()
    expect(message.value).toBe('Enter your password')
    expect(validations).toBe(1)
    expect(input).toStrictEqual({ username: 'retained', password: '' })
  } finally {
    scope.stop()
  }
  await i18n.setPreference('zh-CN')
  await nextTick()
  expect(validations).toBe(1)
})

test('password rules translate at validation time while retaining the rule instances', async () => {
  await i18n.setPreference('zh-CN')
  const { registerPwdValidator, pwdPromptValidator } = usePasswordRule()
  const rules = registerPwdValidator.value
  expect(rules[0].message()).toBe('请输入您的密码')
  await i18n.setPreference('en-US')
  expect(registerPwdValidator.value).toBe(rules)
  expect(rules[0].message()).toBe('Enter your password')
  expect(pwdPromptValidator('short')).toBe('Password must be between 6 and 20 characters')
  expect(rules[2].pattern.test('safePassword1')).toBe(true)
  expect(rules[2].pattern.test('<unsafe>')).toBe(false)
  expect(rules[2].message().includes('Password must not contain')).toBeTruthy()
})

test('registered namespaces provide English plurals and complete interpolated messages', async () => {
  await i18n.setPreference('en-US')
  expect(t('layout:search.results', { count: 1 })).toBe('Found 1 result')
  expect(t('layout:search.results', { count: 2 })).toBe('Found 2 results')
  expect(t('auth:register.success', { username: 'Ada' })).toBe(
    'Your account Ada has been created successfully!'
  )
  await i18n.setPreference('zh-CN')
  expect(t('layout:search.results', { count: 1 })).toBe('找到 1 个结果')
})

test('application and plugin namespaces are registered in their own runtime', async () => {
  for (const entry of i18n.registry.entries) {
    const files = await readdir(join(root, 'src/i18n/locales', entry.code))
    for (const file of files.filter((name) => name.endsWith('.json'))) {
      expect(
        i18n.engine.hasResourceBundle(entry.code, file.slice(0, -5)),
        entry.code + ':' + file
      ).toBe(true)
    }
    expect(i18n.engine.hasResourceBundle(entry.code, 'plugin.ai')).toBe(false)
  }
})

test('the actual plugin translator follows reactive locale changes without replacing draft state', async () => {
  for (const entry of pluginI18n.registry.entries)
    expect(pluginI18n.engine.hasResourceBundle(entry.code, 'plugin.ai')).toBe(true)
  const draft = reactive({ value: 'unsaved' })
  const label = computed(() => pluginI18n.t('plugin.ai:modelCode'))
  await i18n.setPreference('zh-CN')
  const chinese = label.value
  const observed: string[] = []
  const stop = watch(label, (value) => observed.push(value), { flush: 'sync' })
  await i18n.setPreference('en-US')
  expect(label.value).not.toBe(chinese)
  expect(label.value).toBe('Model code')
  expect(observed).toStrictEqual(['Model code'])
  stop()
  expect(draft.value).toBe('unsaved')
})
