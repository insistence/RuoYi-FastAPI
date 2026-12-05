import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { stripTypeScriptTypes } from 'node:module'
import { createContext, SourceTextModule, SyntheticModule } from 'node:vm'
import type { test as registerTest } from 'vitest'

type Framework = 'vue2' | 'vue3' | 'react-web' | 'vue2-mobile' | 'vue3-mobile' | 'react-mobile'
interface SessionState {
  id: string | number
  token: string
  roles: string[]
  permissions: string[]
  timeZone: string
}
interface SessionStore extends SessionState {
  logOut(): Promise<unknown>
  getInfo(): Promise<unknown>
  login(credentials: { username: string; password: string }): Promise<unknown>
}

async function readStoreModule(root: URL, file: string) {
  return stripTypeScriptTypes(await readFile(new URL(`${file}.ts`, root), 'utf8'))
}

// 加载真实状态模块和状态库，仅隔离后端接口、浏览器资源及持久化存储。
async function createLogoutHarness(root: URL, framework: Framework) {
  const require = createRequire(new URL('package.json', root))
  let token = 'saved-token'
  let timezone = 'Asia/Tokyo'
  let localeAccount: string | number | null = '7'
  let localeSnapshot:
    { account: string | number | null; locale: string; revision: string } | undefined
  const profileRequests: {
    resolve(value: ReturnType<typeof profile>): void
    reject(error: Error): void
  }[] = []
  const {
    promise: remoteLogout,
    resolve: resolveLogout,
    reject: rejectLogout,
  } = Promise.withResolvers<{ code: number }>()
  let logoutCalls = 0
  let dictionaryCleared = false
  const saved = new Map<string, unknown>([
    ['id', 7],
    ['name', 'tester'],
    ['roles', ['operator']],
    ['permissions', ['system:user:list']],
  ])
  const lock = () => ({ unlockScreen() {} })
  lock.getState = lock
  const mocks: Record<string, object> = {
    '@/i18n': {
      i18n: {
        setAccount: (value: string | number | null, locale: string, revision: string) => {
          localeAccount = value
          localeSnapshot = { account: value, locale, revision }
        },
      },
      t: (key: string) => key,
    },
    '@/api/login': {
      login: async () => ({ token: 'new-token' }),
      getInfo: () => new Promise((resolve, reject) => profileRequests.push({ resolve, reject })),
      logout: () => {
        logoutCalls++
        return remoteLogout
      },
    },
    '@/utils/auth': {
      getToken: () => token,
      setToken: (value: string) => (token = value),
      removeToken: () => (token = ''),
    },
    '@/utils/time': {
      setBusinessTimezone() {},
      setUserTimezone: (value: string) => (timezone = value),
    },
    '@/utils/storage': {
      default: {
        get: (key: string) => saved.get(key),
        set: (key: string, value: unknown) => saved.set(key, value),
        remove: (key: string) => saved.delete(key),
        clean: () => saved.clear(),
      },
    },
    '@/utils/constant': {
      default: Object.fromEntries(
        ['id', 'name', 'avatar', 'roles', 'permissions', 'timezone'].map((key) => [key, key])
      ),
    },
    '@/utils/validate': {
      isHttp: () => false,
      isEmpty: (value: unknown) => value === null || value === undefined || value === '',
    },
    '@/plugins/cache': { default: { session: { set() {} } } },
    '@/router': { default: { push() {} } },
    '@/store': { default: { dispatch: async () => {} } },
    '@/config': { default: { baseUrl: 'https://api.example.test' } },
    '@/assets/images/profile.jpg': { default: '/default-avatar.jpg' },
    '@/static/images/profile.jpg': { default: '/default-avatar.jpg' },
    '@/store/modules/lock': { default: lock },
    '@/store/modules/dict': {
      default: () => ({
        cleanDict: () => {
          dictionaryCleared = true
        },
      }),
    },
    './lock': { default: lock },
    'element-plus': { ElMessageBox: {} },
    'element-ui': { MessageBox: {} },
  }
  const globals: { console: Console; defineStore?: unknown } = { console }
  if (framework.startsWith('vue3')) {
    const pinia = require('pinia')
    pinia.setActivePinia(pinia.createPinia())
    globals.defineStore = pinia.defineStore
  }
  const context = createContext(globals)
  const module = new SourceTextModule(await readStoreModule(root, 'src/store/modules/user'), {
    context,
  })
  await module.link((specifier) => {
    const namespace = mocks[specifier] || require(specifier)
    return new SyntheticModule(
      Object.keys(namespace),
      function () {
        for (const [name, value] of Object.entries(namespace)) this.setExport(name, value)
      },
      { context }
    )
  })
  await module.evaluate()
  let getState: () => SessionState,
    logout: () => Promise<unknown>,
    getInfo: () => Promise<unknown>,
    login: () => Promise<unknown>
  if (framework.startsWith('vue2')) {
    const Vue = require('vue')
    const Vuex = require('vuex')
    Vue.use(Vuex)
    const store = new Vuex.Store({
      modules: {
        user: (module.namespace as { default: object }).default,
        dict: {
          namespaced: true,
          mutations: {
            CLEAN_DICT: () => {
              dictionaryCleared = true
            },
          },
        },
      },
    })
    getState = () => store.state.user
    logout = () => store.dispatch('LogOut')
    getInfo = () => store.dispatch('GetInfo')
    login = () => store.dispatch('Login', { username: 'next', password: 'password' })
  } else if (framework.startsWith('vue3')) {
    const namespace = module.namespace as {
      default?: () => SessionStore
      useUserStore: () => SessionStore
    }
    const store = (namespace.default || namespace.useUserStore)()
    getState = () => store
    logout = () => store.logOut()
    getInfo = () => store.getInfo()
    login = () => store.login({ username: 'next', password: 'password' })
  } else {
    type Store = { getState(): SessionStore }
    const namespace = module.namespace as { default?: Store; useUserStore: Store }
    const store = namespace.default || namespace.useUserStore
    getState = () => store.getState()
    logout = () => store.getState().logOut()
    getInfo = () => store.getState().getInfo()
    login = () => store.getState().login({ username: 'next', password: 'password' })
  }
  Object.assign(getState(), {
    token,
    roles: ['operator'],
    permissions: ['system:user:list'],
    timeZone: timezone,
  })
  return {
    getState,
    logout,
    getInfo,
    login,
    profileRequests,
    resolveLogout,
    rejectLogout,
    saved,
    getToken: () => token,
    getTimezone: () => timezone,
    getLocaleAccount: () => localeAccount,
    getLocaleSnapshot: () => localeSnapshot,
    replaceStoredToken: (value: string) => (token = value),
    getLogoutCalls: () => logoutCalls,
    wasDictionaryCleared: () => dictionaryCleared,
  }
}

export function runLogoutTests(root: URL, framework: Framework, test: typeof registerTest) {
  for (const outcome of ['success', 'offline', 'timeout', 'unauthorized']) {
    test(`${framework}: logout clears local session after ${outcome}`, async ({ expect }) => {
      const app = await createLogoutHarness(root, framework)
      let navigated = false
      const completed = app.logout().then(() => {
        navigated = true
      })
      expect(app.getToken()).toBe('saved-token')
      if (outcome === 'success') app.resolveLogout({ code: 200 })
      else app.rejectLogout(new Error(outcome))
      await completed

      expect(app.getLogoutCalls()).toBe(1)
      expect(navigated).toBe(true)
      expect(app.getToken()).toBe('')
      expect(app.getState().token).toBe('')
      expect(app.getState().roles.length).toBe(0)
      expect(app.getState().permissions.length).toBe(0)
      expect(app.getState().timeZone).toBe('auto')
      expect(app.getTimezone()).toBe('auto')
      expect(app.getLocaleAccount()).toBe(null)
      if (['vue2', 'vue3'].includes(framework) && root.pathname.endsWith('/web/'))
        expect(app.wasDictionaryCleared()).toBe(true)
      if (framework === 'react-mobile') expect(app.saved.size).toBe(0)
    })
  }
}

function profile(userId: number, locale = 'en-US', revision = '9007199254740993') {
  return {
    user: {
      userId,
      userName: `user-${userId}`,
      nickName: `User ${userId}`,
      avatar: '',
      timeZone: 'auto',
      locale,
      localeRevision: revision,
    },
    roles: [`role-${userId}`],
    permissions: [`permission-${userId}`],
    appTimezone: 'UTC',
  }
}

async function loadPermissionGuard(
  root: URL,
  framework: Framework,
  app: Awaited<ReturnType<typeof createLogoutHarness>>
) {
  type Guard = (
    to: { path: string; fullPath: string },
    from: object,
    next?: (value: unknown) => void
  ) => unknown
  let guard: Guard,
    logoutCalls = 0,
    errors = 0
  const user = {
    get roles() {
      return app.getState().roles
    },
    getInfo: app.getInfo,
    logOut: async () => {
      logoutCalls++
    },
  }
  const store = {
    getters: {
      get roles() {
        return user.roles
      },
      isLock: false,
    },
    dispatch: (name: string) =>
      name === 'GetInfo' ? app.getInfo() : name === 'LogOut' ? user.logOut() : Promise.resolve([]),
  }
  const router = {
    beforeEach: (handler: Guard) => {
      guard = handler
    },
    afterEach() {},
    addRoute() {},
    addRoutes() {},
  }
  const mocks: Record<string, object> = {
    './router': { default: router },
    './store': { default: store },
    '@/api/authCenter': { getAuthCenterStatus: async () => ({}) },
    '@/utils/authCenterAccess': { checkAuthCenterAccess: async () => null },
    '@/utils/auth': { getToken: app.getToken },
    '@/utils/validate': { isHttp: () => false, isPathMatch: () => false },
    '@/utils/request': { isRelogin: { show: false } },
    '@/store/modules/user': { default: () => user },
    '@/store/modules/lock': { default: () => ({ isLock: false }) },
    '@/store/modules/permission': {
      default: () => ({ generateRoutes: async () => [] }),
    },
    'element-plus': {
      ElMessage: {
        error: () => {
          errors++
        },
      },
    },
    'element-ui': {
      Message: {
        error: () => {
          errors++
        },
      },
    },
    nprogress: { default: { configure() {}, start() {}, done() {} } },
    'nprogress/nprogress.css': {},
  }
  const context = createContext({ console })
  const module = new SourceTextModule(await readStoreModule(root, 'src/permission'), { context })
  await module.link((specifier) => {
    const namespace = mocks[specifier]
    if (!namespace) throw new Error(`Unmocked permission import: ${specifier}`)
    return new SyntheticModule(
      Object.keys(namespace),
      function () {
        for (const [key, value] of Object.entries(namespace)) this.setExport(key, value)
      },
      { context }
    )
  })
  await module.evaluate()
  return {
    navigate: () =>
      framework === 'vue2'
        ? new Promise((resolve, reject) => {
            Promise.resolve(guard({ path: '/index', fullPath: '/index' }, {}, resolve)).catch(
              reject
            )
          })
        : guard({ path: '/index', fullPath: '/index' }, {}),
    getLogoutCalls: () => logoutCalls,
    getErrors: () => errors,
  }
}

export function runUserInfoSessionTests(
  root: URL,
  framework: Framework,
  test: typeof registerTest
) {
  test(`${framework}: delayed getInfo cannot restore an account after logout`, async ({
    expect,
  }) => {
    const app = await createLogoutHarness(root, framework)
    const pending = expect(app.getInfo()).rejects.toMatchObject({
      code: 'USER_SESSION_CHANGED',
    })
    const logout = app.logout()
    app.resolveLogout({ code: 200 })
    await logout
    app.profileRequests[0].resolve(profile(7))
    await pending
    expect(app.getLocaleAccount()).toBe(null)
    expect(app.getState().roles.length).toBe(0)
    expect(app.getState().token).toBe('')
  })

  for (const outcome of ['success', 'failure']) {
    test(`${framework}: old getInfo ${outcome} cannot replace the next account`, async ({
      expect,
    }) => {
      const app = await createLogoutHarness(root, framework)
      const pending = expect(app.getInfo()).rejects.toMatchObject({
        code: 'USER_SESSION_CHANGED',
      })
      await app.login()
      const next = app.getInfo()
      app.profileRequests[1].resolve(profile(8, 'zh-CN', '2'))
      await next
      if (outcome === 'success') app.profileRequests[0].resolve(profile(7))
      else app.profileRequests[0].reject(new Error('old request failed'))
      await pending
      expect(app.getToken()).toBe('new-token')
      expect(app.getState().id).toBe(8)
      expect(app.getLocaleAccount()).toBe(8)
      expect([...app.getState().roles]).toStrictEqual(['role-8'])
      expect(app.getLocaleSnapshot()).toStrictEqual({
        account: 8,
        locale: 'zh-CN',
        revision: '2',
      })
    })
  }

  test(`${framework}: getInfo honors external token replacement and preserves revision strings`, async ({
    expect,
  }) => {
    const app = await createLogoutHarness(root, framework)
    const current = app.getInfo()
    app.profileRequests[0].resolve(profile(7))
    await current
    expect(app.getLocaleSnapshot()?.revision).toBe('9007199254740993')
    const pending = expect(app.getInfo()).rejects.toMatchObject({
      code: 'USER_SESSION_CHANGED',
    })
    app.replaceStoredToken('other-tab-token')
    app.profileRequests[1].resolve(profile(8, 'zh-CN', '2'))
    await pending
    expect(app.getLocaleAccount()).toBe(7)
  })

  if (['vue2', 'vue3'].includes(framework) && root.pathname.endsWith('/web/')) {
    test(`${framework}: cancelled profile navigation does not log out the new session`, async ({
      expect,
    }) => {
      const app = await createLogoutHarness(root, framework)
      app.getState().roles = []
      const guard = await loadPermissionGuard(root, framework, app)
      const navigation = guard.navigate()
      for (let attempt = 0; attempt < 10 && app.profileRequests.length === 0; attempt++)
        await Promise.resolve()
      expect(app.profileRequests.length).toBe(1)
      await app.login()
      const next = app.getInfo()
      app.profileRequests[1].resolve(profile(8, 'zh-CN', '2'))
      await next
      app.profileRequests[0].resolve(profile(7))
      expect(await navigation).toBe(false)
      expect(guard.getLogoutCalls()).toBe(0)
      expect(guard.getErrors()).toBe(0)
      expect(app.getToken()).toBe('new-token')
      expect(app.getLocaleAccount()).toBe(8)
    })
  }
}
