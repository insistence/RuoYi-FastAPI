import type { test as registerTest } from 'vitest'
import { createMobileHarness, settle, snapshot } from './mobile-harness.mts'

export function testMobileBehavior(
  root: URL,
  framework: 'vue2' | 'vue3',
  test: typeof registerTest
) {
  test('HTTP failures reject requests and uploads even without a business error code', async ({
    expect,
  }) => {
    const app = await createMobileHarness(root, framework, {
      token: 'active-token',
      confirm: false,
    })
    for (const [statusCode, uploadError] of [
      [401, expect.any(String)],
      [422, 422],
      [500, '500'],
    ] as const) {
      for (const data of [{ detail: [{ msg: '字段无效' }] }, { code: 200 }]) {
        app.responses.push({ statusCode, data })
        await expect(app.request({ url: '/failure' })).rejects.toMatchObject({
          response: { statusCode },
        })
        app.uploadResponses.push({ statusCode, data: JSON.stringify(data) })
        await expect(app.upload({ url: '/upload', filePath: '/tmp/example' })).rejects.toEqual(
          uploadError
        )
      }
    }
    app.responses.push({
      statusCode: 422,
      data: { detail: [{ msg: '字段无效' }] },
    })
    await expect(app.request({ url: '/validation' })).rejects.toThrow(/字段无效/)
    expect((await app.upload({ url: '/upload', filePath: '/tmp/example' })).code).toBe(200)
  })

  test('decrypted HTTP failures retain their status and reject', async ({ expect }) => {
    const app = await createMobileHarness(root, framework, {
      decryptResponse: async (response) => ({
        ...response,
        data: { detail: '解密后的错误' },
      }),
    })
    app.responses.push({ statusCode: 500, data: { encrypted: true } })
    await expect(app.request({ url: '/encrypted' })).rejects.toThrow(/解密后的错误/)
  })

  test('upload parse failures and platform errors always settle the promise', async ({
    expect,
  }) => {
    const app = await createMobileHarness(root, framework)
    for (const data of ['<html>bad gateway</html>', '', 'null']) {
      app.uploadResponses.push({ statusCode: 502, data })
      await expect(app.upload({ url: '/upload', filePath: '/tmp/example' })).rejects.toThrow()
    }
    for (const failure of [
      { errMsg: 'uploadFile:fail timeout' },
      { errMsg: 'uploadFile:fail network' },
      {},
    ]) {
      app.uploadResponses.push({ failure })
      await expect(app.upload({ url: '/upload', filePath: '/tmp/example' })).rejects.toMatchObject({
        message: expect.stringMatching(/.+/),
      })
    }
    expect(app.calls.toasts.some((entry) => entry.title === '系统接口请求超时')).toBe(true)
  })

  test('expired upload sessions navigate to the registered login page', async ({ expect }) => {
    const app = await createMobileHarness(root, framework, { token: 'expired-token' })
    app.uploadResponses.push({ statusCode: 200, data: '{"code":401}' })
    await expect(app.upload({ url: '/upload', filePath: '/tmp/example' })).rejects.toBeTypeOf(
      'string'
    )
    await settle()
    expect(app.calls.navigations).toStrictEqual([{ url: '/pages/login' }])
  })

  test('remote logout failures still clear all account state and allow login navigation', async ({
    expect,
  }) => {
    for (const message of ['server error', 'timeout', 'Network Error']) {
      const app = await createMobileHarness(root, framework, {
        token: 'expired-token',
        logoutError: new Error(message),
      })
      await app.getInfo()
      app.responses.push({ statusCode: 401, data: {} })
      await expect(app.request({ url: '/private' })).rejects.toThrow()
      await settle()
      expect(app.auth.getToken()).toBe(undefined)
      expect(app.state.token).toBe('')
      expect(app.state.id).toBe('')
      expect(app.state.name).toBe('')
      expect(app.state.avatar).toBe('')
      expect(snapshot(app.state.roles)).toStrictEqual([])
      expect(snapshot(app.state.permissions)).toStrictEqual([])
      expect(app.values.has('storage_data')).toBe(false)
      expect(app.calls.navigations).toStrictEqual([{ url: '/pages/login' }])
    }
  })

  test('concurrent request and upload failures share one session recovery', async ({ expect }) => {
    const app = await createMobileHarness(root, framework, { token: 'expired-token' })
    app.responses.push(...Array.from({ length: 3 }, () => ({ statusCode: 401, data: {} })))
    app.uploadResponses.push(...Array.from({ length: 3 }, () => ({ statusCode: 401, data: '{}' })))
    await Promise.all(
      Array.from({ length: 3 }, () => [
        expect(app.request({ url: '/private' })).rejects.toThrow(),
        expect(app.upload({ url: '/upload', filePath: '/tmp/example' })).rejects.toBeTypeOf(
          'string'
        ),
      ]).flat()
    )
    await settle()
    expect(app.calls.modals.length).toBe(1)
    expect(app.calls.logout).toStrictEqual(['expired-token'])
    expect(app.calls.navigations).toStrictEqual([{ url: '/pages/login' }])
  })

  test('cancelled or failed dialogs release session recovery for later requests', async ({
    expect,
  }) => {
    for (const first of [{ confirm: false }, { failure: new Error('modal unavailable') }]) {
      const app = await createMobileHarness(root, framework, {
        token: 'expired-token',
        confirmResponses: [first, { confirm: true }],
      })
      app.responses.push({ statusCode: 401, data: {} })
      await expect(app.request({ url: '/private' })).rejects.toThrow()
      await settle()
      expect(app.auth.getToken()).toBe('expired-token')
      app.uploadResponses.push({ statusCode: 401, data: '{}' })
      await expect(app.upload({ url: '/upload', filePath: '/tmp/example' })).rejects.toBeTypeOf(
        'string'
      )
      await settle()
      expect(app.calls.modals.length).toBe(2)
      expect(app.calls.logout).toStrictEqual(['expired-token'])
      expect(app.calls.navigations).toStrictEqual([{ url: '/pages/login' }])
    }
  })

  test('webview URLs allow HTTP(S) and decode only an encoded outer route value', async ({
    expect,
  }) => {
    const app = await createMobileHarness(root, framework)
    const resolve = app.webview.resolveWebviewUrl
    for (const url of [
      'https://example.com/中文?q=100%25&next=https%3A%2F%2Fother.example%2F%3Fa%3D1%26b%3D2',
      'http://other.example/path?a=1&b=2#intro',
    ]) {
      expect(resolve(url)).toBe(url)
      expect(resolve(encodeURIComponent(url))).toBe(url)
    }
    for (const url of [
      'javascript:alert(1)',
      'data:text/html,x',
      'file:///private',
      '//example.com',
      'https://',
      'https://example.com/\\bad',
      '%E4%B8',
    ]) {
      expect(resolve(url)).toBe('')
    }
  })

  test('requests use the current token and timezone while public requests omit credentials', async ({
    expect,
  }) => {
    const app = await createMobileHarness(root, framework, {
      token: 'active-token',
    })
    app.time.setUserTimezone('America/New_York')
    expect((await app.request({ url: '/private', params: { name: 'a b', page: 2 } })).code).toBe(
      200
    )
    const privateRequest = app.calls.requests[0]
    expect(privateRequest.header.Authorization).toBe('Bearer active-token')
    expect(privateRequest.header['X-Timezone']).toBe('America/New_York')
    expect(privateRequest.url).toBe('https://api.example.test/private?name=a%20b&page=2')
    app.auth.setToken('rotated-token')
    await app.request({ url: '/private' })
    expect(app.calls.requests[1].header.Authorization).toBe('Bearer rotated-token')
    await app.request({
      url: '/public',
      headers: { isToken: false },
      header: { 'X-Timezone': 'UTC' },
    })
    expect(app.calls.requests[2].header.Authorization).toBe(undefined)
    expect(app.calls.requests[2].header['X-Timezone']).toBe('UTC')
  })

  test('confirmed expired sessions reject the request, clear account state and relaunch login', async ({
    expect,
  }) => {
    const app = await createMobileHarness(root, framework, {
      token: 'expired-token',
    })
    await app.getInfo()
    app.responses.push({
      statusCode: 200,
      data: { code: 401, msg: 'expired' },
    })
    await expect(app.request({ url: '/private' })).rejects.toMatchObject({
      response: { data: { code: 401 } },
    })
    await settle()
    expect(app.calls.logout).toStrictEqual(['expired-token'])
    expect(app.auth.getToken()).toBe(undefined)
    expect(app.state.token).toBe('')
    expect(snapshot(app.state.roles)).toStrictEqual([])
    expect(snapshot(app.state.permissions)).toStrictEqual([])
    expect(app.time.getUserTimezone()).toBe('auto')
    expect(app.values.has('storage_data')).toBe(false)
    expect(app.calls.navigations).toStrictEqual([{ url: '/pages/login' }])
  })

  test('declining the expired-session dialog leaves the current account and page intact', async ({
    expect,
  }) => {
    const app = await createMobileHarness(root, framework, {
      token: 'expired-token',
      confirm: false,
    })
    app.responses.push({
      statusCode: 200,
      data: { code: 401, msg: 'expired' },
    })
    await expect(app.request({ url: '/private' })).rejects.toThrow()
    await settle()
    expect(app.auth.getToken()).toBe('expired-token')
    expect(app.calls.logout).toStrictEqual([])
    expect(app.calls.navigations).toStrictEqual([])
  })

  test('login persists the token, profile restores permissions, and logout clears only account data', async ({
    expect,
  }) => {
    const app = await createMobileHarness(root, framework)
    await app.login({
      username: ' tester ',
      password: 'password',
      code: '1234',
      uuid: 'captcha-id',
    })
    expect(snapshot(app.calls.login)).toStrictEqual([['tester', 'password', '1234', 'captcha-id']])
    expect(app.auth.getToken()).toBe('fresh-token')
    expect(app.state.token).toBe('fresh-token')
    await app.getInfo()
    expect(app.state.id).toBe(7)
    expect(snapshot(app.state.permissions)).toStrictEqual(['system:user:query'])
    expect(app.time.getDisplayTimezone()).toBe('America/New_York')
    expect(app.values.get('storage_data')).toHaveProperty('timezone', {
      appTimezone: 'Asia/Shanghai',
      timeZone: 'America/New_York',
    })
    await app.logout()
    expect(app.calls.logout).toStrictEqual(['fresh-token'])
    expect(app.values.has('App-Token')).toBe(false)
    expect(app.values.has('storage_data')).toBe(false)
    expect(app.values.get('device-theme')).toBe('dark')
  })

  test('every navigation API blocks private pages without a token and permits public query strings', async ({
    expect,
  }) => {
    const app = await createMobileHarness(root, framework)
    expect([...app.interceptors.keys()]).toStrictEqual([
      'navigateTo',
      'redirectTo',
      'reLaunch',
      'switchTab',
    ])
    for (const interceptor of app.interceptors.values()) {
      expect(interceptor.invoke({ url: '/pages/mine/index?tab=profile' })).toBe(false)
      expect(app.calls.navigations.at(-1)?.url).toBe('/pages/login')
      expect(interceptor.invoke({ url: '/pages/login?redirect=profile' })).toBe(true)
      expect(interceptor.invoke({ url: '/pages/common/privacy/index?source=login' })).toBe(true)
    }
    app.auth.setToken('active-token')
    for (const interceptor of app.interceptors.values()) {
      expect(interceptor.invoke({ url: '/pages/mine/index' })).toBe(true)
      for (const url of ['/pages/login', '/pages/login?redirect=profile']) {
        expect(interceptor.invoke({ url })).toBe(false)
        expect(app.calls.navigations.at(-1)?.url).toBe('/')
      }
    }
  })

  test('cold start restores only signed-in timezones and discards invalid preferences', async ({
    expect,
  }) => {
    const savedTimezone = {
      appTimezone: 'Asia/Shanghai',
      timeZone: 'America/New_York',
    }
    const signedIn = await createMobileHarness(root, framework, {
      token: 'active-token',
      savedTimezone,
    })
    expect(signedIn.time.getUserTimezone()).toBe('America/New_York')
    expect(signedIn.time.formatBusinessTime('2026-01-01T00:00:00Z')).toBe('2025-12-31 19:00:00')
    const signedOut = await createMobileHarness(root, framework, {
      savedTimezone,
    })
    expect(signedOut.time.getUserTimezone()).toBe('auto')
    const invalid = await createMobileHarness(root, framework, {
      token: 'active-token',
      savedTimezone: { appTimezone: 'Asia/Shanghai', timeZone: 'Invalid/Zone' },
    })
    expect(invalid.time.getUserTimezone()).toBe('auto')
    expect(invalid.values.get('storage_data')).not.toHaveProperty('timezone')
  })

  test('non-authentication failures stay rejected without clearing the account', async ({
    expect,
  }) => {
    const app = await createMobileHarness(root, framework, {
      token: 'active-token',
    })
    app.responses.push({
      statusCode: 429,
      data: { code: 429, msg: 'rate limited' },
    })
    await expect(app.request({ url: '/private' })).rejects.toMatchObject({
      response: { statusCode: 429 },
    })
    expect(app.calls.toasts.at(-1)?.duration).toBe(5000)
    expect(app.auth.getToken()).toBe('active-token')
    expect(app.calls.logout).toStrictEqual([])
    app.responses.push({ failure: new Error('Network Error') })
    await expect(app.request({ url: '/private' })).rejects.toThrow(/Network Error/)
    expect(app.calls.toasts.at(-1)?.title).toBe('后端接口连接异常')
  })

  test('late logout after a 401 keeps the newly signed-in account on its page', async ({
    expect,
  }) => {
    const logout = Promise.withResolvers()
    const app = await createMobileHarness(root, framework, {
      token: 'expired-token',
      logoutResponse: logout.promise,
    })
    app.responses.push({ statusCode: 401, data: {} })
    await expect(app.request({ url: '/private' })).rejects.toMatchObject({
      response: { statusCode: 401 },
    })
    await settle()
    expect(app.calls.logout).toStrictEqual(['expired-token'])

    await app.login({ username: 'next', password: 'password' })
    await app.getInfo()
    logout.resolve({ code: 200 })
    await settle()

    expect(app.auth.getToken()).toBe('fresh-token')
    expect(app.state.token).toBe('fresh-token')
    expect([...app.state.permissions]).toStrictEqual(['system:user:query'])
    expect(app.calls.navigations).toStrictEqual([])
  })
}
