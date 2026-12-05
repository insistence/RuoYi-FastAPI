import { readFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { createRequire, stripTypeScriptTypes } from 'node:module'
import { dirname, extname, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { createContext, SourceTextModule, SyntheticModule, type Module } from 'node:vm'

const copy = <T,>(value: T): T => (value === undefined ? value : JSON.parse(JSON.stringify(value)))

type Fields = Record<string, unknown>
type Credentials = { username: string; password: string; code?: string; uuid?: string }
type Action = () => Promise<unknown>
interface UserState {
  token: string
  id: number | string
  name: string
  avatar: string
  roles: string[]
  permissions: string[]
}
interface UserStore extends UserState {
  login(credentials: Credentials): Promise<unknown>
  getInfo: Action
  logOut: Action
}
interface NativeResponse {
  statusCode?: number
  data?: unknown
  failure?: unknown
}
interface DialogResponse {
  confirm?: boolean
  cancel?: boolean
  failure?: unknown
}
interface NativeCall<T> {
  success(value: T): void
  fail(error: unknown): void
}
type RequestCall = NativeCall<NativeResponse> & { url: string; header: Fields }
type Transport = (options: Fields & { url: string }) => Promise<{ code: number }>
type Destination = { url: string }
type MobileFramework = 'vue2' | 'vue3'
interface HarnessOptions {
  token?: string
  savedTimezone?: { appTimezone: string; timeZone: string }
  confirm?: boolean
  decryptResponse?: (response: NativeResponse) => Promise<NativeResponse>
  logoutError?: Error
  logoutResponse?: Promise<unknown>
  confirmResponses?: DialogResponse[]
}

// Execute the actual ESM sources in an isolated uni runtime. Only platform I/O,
// backend APIs and transport encryption are substituted; stores, auth, storage,
// request handling, route guards and timezone restoration remain production code.
export async function createMobileHarness(
  root: URL,
  framework: MobileFramework,
  {
    token = '',
    savedTimezone,
    confirm = true,
    decryptResponse,
    logoutError,
    logoutResponse,
    confirmResponses = [],
  }: HarnessOptions = {}
) {
  const project = fileURLToPath(root)
  const nativeRequire = createRequire(new URL('package.json', root))
  const values = new Map<string, unknown>([['device-theme', 'dark']])
  if (token) values.set('App-Token', token)
  if (savedTimezone) values.set('storage_data', { timezone: copy(savedTimezone) })
  const calls: {
    requests: RequestCall[]
    uploads: RequestCall[]
    modals: string[]
    toasts: { title: string; duration?: number }[]
    navigations: Destination[]
    login: unknown[][]
    logout: unknown[]
  } = {
    requests: [],
    uploads: [],
    modals: [],
    toasts: [],
    navigations: [],
    login: [],
    logout: [],
  }
  const responses: NativeResponse[] = []
  const uploadResponses: NativeResponse[] = []
  type Interceptor = { invoke(to: Destination): boolean }
  const interceptors = new Map<string, Interceptor>()
  const uni = {
    getStorageSync: (key: string) => copy(values.get(key)),
    setStorageSync: (key: string, value: unknown) => values.set(key, copy(value)),
    removeStorageSync: (key: string) => values.delete(key),
    addInterceptor: (method: string, handler: Interceptor) => interceptors.set(method, handler),
    reLaunch: (options: Destination) => calls.navigations.push(copy(options)),
    showToast: (options: { title: string; duration?: number }) => calls.toasts.push(copy(options)),
    showModal(options: NativeCall<DialogResponse> & { content: string }) {
      calls.modals.push(options.content)
      const result = confirmResponses.shift() || { confirm, cancel: !confirm }
      queueMicrotask(() =>
        result.failure ? options.fail(result.failure) : options.success(result)
      )
    },
    uploadFile(options: RequestCall) {
      calls.uploads.push(copy(options))
      const response = uploadResponses.shift() || {
        statusCode: 200,
        data: '{"code":200}',
      }
      queueMicrotask(() =>
        response.failure ? options.fail(response.failure) : options.success(response)
      )
    },
    request(options: RequestCall) {
      calls.requests.push(copy(options))
      const response = responses.shift() || {
        statusCode: 200,
        data: { code: 200, data: 'ok' },
      }
      queueMicrotask(() =>
        response.failure ? options.fail(response.failure) : options.success(response)
      )
    },
  }
  const context = createContext({
    uni,
    console,
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    URL,
  })
  const messages: Record<string, string> = {
    'common:network.error': '后端接口连接异常',
    'common:network.timeout': '系统接口请求超时',
  }
  const mocks: Record<string, Fields> = {
    '@/i18n': {
      i18n: {
        headers: { 'Accept-Language': 'zh-CN' },
        setAccount() {},
      },
      t: (key: string) => messages[key] || key,
    },
    '@/config': { default: { baseUrl: 'https://api.example.test' } },
    '@/static/images/profile.jpg': { default: '/static/profile.jpg' },
    '@/api/login': {
      login: async (...args: unknown[]) => {
        calls.login.push(args)
        return { token: 'fresh-token' }
      },
      logout: async (value: unknown) => {
        calls.logout.push(value)
        if (logoutError) throw logoutError
        return logoutResponse
      },
      getInfo: async () => ({
        appTimezone: 'Asia/Shanghai',
        user: {
          userId: 7,
          locale: 'en-US',
          localeRevision: '0',
          userName: 'tester',
          avatar: '',
          timeZone: 'America/New_York',
        },
        roles: ['operator'],
        permissions: ['system:user:query'],
      }),
    },
    '@/utils/transportCrypto': {
      encryptTransportRequest: async (config: unknown) => config,
      decryptTransportResponse: decryptResponse || (async (response: NativeResponse) => response),
      decryptTransportErrorResponse: async (error: unknown) => error,
      shouldRetryTransportWithFreshKey: () => false,
      invalidateTransportKeyMeta() {},
      resetTransportRequestConfig() {},
    },
  }
  const modules = new Map<string, Promise<Module> | Module>()
  function synthetic(key: string, namespace: Fields) {
    return new SyntheticModule(
      Object.keys(namespace),
      function () {
        for (const [name, value] of Object.entries(namespace)) this.setExport(name, value)
      },
      { context, identifier: key }
    )
  }
  async function getModule(
    specifier: string,
    parent = resolve(project, 'src', 'main.ts')
  ): Promise<Module> {
    if (Object.hasOwn(mocks, specifier)) {
      if (!modules.has(specifier)) modules.set(specifier, synthetic(specifier, mocks[specifier]))
      return modules.get(specifier)!
    }
    if (
      !specifier.startsWith('@/') &&
      !specifier.startsWith('.') &&
      !specifier.startsWith('/') &&
      !/^[A-Za-z]:[\\/]/.test(specifier)
    ) {
      if (!modules.has(specifier)) {
        modules.set(
          specifier,
          import(pathToFileURL(nativeRequire.resolve(specifier)).href).then((namespace) =>
            synthetic(specifier, namespace)
          )
        )
      }
      return modules.get(specifier)!
    }
    let filename = specifier.startsWith('@/')
      ? resolve(project, 'src', specifier.slice(2))
      : resolve(dirname(parent), specifier)
    if (!extname(filename)) {
      const candidate = [filename + '.ts', resolve(filename, 'index.ts')].find(existsSync)
      if (!candidate) throw new Error(`Cannot resolve ${specifier} from ${parent}`)
      filename = candidate
    }
    if (!modules.has(filename)) {
      modules.set(
        filename,
        readFile(filename, 'utf8').then((source) => {
          const code = filename.endsWith('.ts') ? stripTypeScriptTypes(source) : source
          return new SourceTextModule(code, { context, identifier: filename })
        })
      )
    }
    return modules.get(filename)!
  }
  async function load<T>(specifier: string): Promise<T> {
    const module = await getModule(specifier)
    if (module.status === 'unlinked')
      await module.link((dependency, parent) => getModule(dependency, parent.identifier))
    if (module.status === 'linked') await module.evaluate()
    return module.namespace as T
  }
  let state: UserState, login: UserStore['login'], getInfo: Action, logout: Action
  if (framework === 'vue2') {
    const { default: store } = await load<{
      default: {
        state: { user: UserState }
        dispatch(action: string, value?: Credentials): Promise<unknown>
      }
    }>('@/store')
    state = store.state.user
    login = (value) => store.dispatch('Login', value)
    getInfo = () => store.dispatch('GetInfo')
    logout = () => store.dispatch('LogOut')
  } else {
    const pinia = await load<{ setActivePinia(instance: unknown): void; createPinia(): unknown }>(
      'pinia'
    )
    pinia.setActivePinia(pinia.createPinia())
    const store = (await load<{ useUserStore(): UserStore }>('@/store/modules/user')).useUserStore()
    state = store
    login = (value) => store.login(value)
    getInfo = () => store.getInfo()
    logout = () => store.logOut()
  }
  const webview = await load<{ resolveWebviewUrl(value: string): string }>('@/utils/webview')
  const time = await load<{
    setUserTimezone(zone: string): void
    getUserTimezone(): string
    getDisplayTimezone(): string
    formatBusinessTime(value: string): string | null
  }>('@/utils/time')
  const auth = await load<{ getToken(): string | undefined; setToken(token: string): void }>(
    '@/utils/auth'
  )
  const request = (await load<{ default: Transport }>('@/utils/request')).default
  const upload = (await load<{ default: Transport }>('@/utils/upload')).default
  await load('@/permission')
  return {
    state,
    login,
    getInfo,
    logout,
    time,
    webview,
    auth,
    request,
    upload,
    uploadResponses,
    values,
    responses,
    calls,
    interceptors,
  }
}

export const settle = () => new Promise<void>((resolve) => setImmediate(resolve))
export const snapshot = copy
