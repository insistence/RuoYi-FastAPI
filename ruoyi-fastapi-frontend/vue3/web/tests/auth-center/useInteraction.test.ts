import { nodeSource } from '../fixtures/componentSetup'
import { expect, test } from 'vitest'
import { readFileSync } from 'node:fs'
import { compileFunction } from 'node:vm'
import { computed, reactive } from 'vue'
import { transform } from 'esbuild'
import { babelParse } from 'vue/compiler-sfc'
import * as interactionSecurity from '../../src/views/auth-center/interactionSecurity.ts'

test('loads the OAuth interaction and propagates submission state', async () => {
  // 只隔离请求和浏览器资源，执行真实交互上下文；Vue 的响应式计算保持不变。
  const { code: source } = await transform(
    readFileSync(new URL('../../src/views/auth-center/useInteraction.ts', import.meta.url), 'utf8'),
    { loader: 'ts' }
  )
  const code = babelParse(source, { sourceType: 'module' })
    .program.body.filter((node) => node.type !== 'ImportDeclaration')
    .map((node) => {
      const declaration = node.type === 'ExportNamedDeclaration' ? node.declaration : node
      return nodeSource(source, declaration)
    })
    .join('\n')

  function createContext(
    completeInteraction: (interaction: string, csrf: string) => Promise<unknown>
  ) {
    const storage = new Map<string, string>()
    const navigations: { path: string; query: Record<string, string> }[] = []
    const redirects: string[] = []
    const route = reactive({ path: '/auth-center/consent', query: { interaction: 'pending-1' } })
    const bindings = {
      ...interactionSecurity,
      t: (key: string) => key,
      completeInteraction,
      computed,
      useRoute: () => route,
      useRouter: () => ({
        replace: async (location: (typeof navigations)[number]) => navigations.push(location),
      }),
      sessionStorage: {
        getItem: (key: string) => storage.get(key),
        setItem: (key: string, value: string) => storage.set(key, value),
        removeItem: (key: string) => storage.delete(key),
      },
      window: {
        location: {
          hash: '#csrf=csrf-1',
          origin: 'https://issuer.example',
          assign: (url: string) => redirects.push(url),
        },
        history: { state: {}, replaceState() {} },
      },
    }
    const context = compileFunction(
      `${code}\nreturn useInteractionContext();`,
      Object.keys(bindings)
    )(...Object.values(bindings))
    return { context, navigations, redirects }
  }

  const completed: [string, string][] = []
  const { context, navigations, redirects } = createContext(async (...args) => {
    completed.push(args)
    return { data: { redirectUrl: 'https://app.example/callback?code=opaque' } }
  })
  await context.goToAction('login')
  expect(navigations).toStrictEqual([
    { path: '/auth-center/login', query: { interaction: 'pending-1' } },
  ])
  await expect(context.followServerRedirect('/auth/interaction/another/complete')).rejects.toThrow()
  expect(completed.length).toBe(0)
  await context.goToAction('redirect')
  expect(completed).toStrictEqual([['pending-1', 'csrf-1']])
  expect(redirects).toStrictEqual(['https://app.example/callback?code=opaque'])
  expect(context.csrfToken()).toBe('')

  const failed = createContext(async () => {
    throw new Error('completion unavailable')
  })
  await expect(failed.context.goToAction('redirect')).rejects.toThrow(/completion unavailable/)
  expect(failed.context.csrfToken()).toBe('csrf-1')
  expect(failed.redirects).toStrictEqual([])
})
