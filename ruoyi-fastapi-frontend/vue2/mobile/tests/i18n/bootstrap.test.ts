import { readFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'
import { expect, test } from 'vitest'
import { createInstance } from 'i18next'
import { localeRequestHeaders } from '../../src/utils/transportLocale.ts'

type TransportModules = {
  transportCrypto: typeof import('../../src/utils/transportCrypto')
  transportCryptoPolicy: typeof import('../../src/utils/transportCryptoPolicy')
}
function loadSource<M extends keyof TransportModules, K extends keyof TransportModules[M] & string>(
  name: M,
  bindings: Record<string, unknown>,
  names: K[]
): Pick<TransportModules[M], K> {
  const source = stripTypeScriptTypes(
    readFileSync(new URL(`../../src/utils/${name}.ts`, import.meta.url), 'utf8')
  )
    .replace(/^import[\s\S]*?from ['"][^'"]+['"]\r?\n/gm, '')
    .replace(/\bexport (?=(?:async )?function)/g, '')
  return new Function(...Object.keys(bindings), source + `\nreturn {${names.join(',')}}`)(
    ...Object.values(bindings)
  )
}

test('policy, public key and key retry keep the original language without forwarding credentials', async () => {
  const values = new Map<string, unknown>()
  interface BootstrapRequest {
    url: string
    header: Record<string, string>
    success(reply: { data: { code: number; data?: Record<string, unknown> } }): void
  }
  const calls: BootstrapRequest[] = []
  const platform = {
    getStorageSync: (key: string) => values.get(key),
    setStorageSync: (key: string, value: unknown) => values.set(key, value),
    removeStorageSync: (key: string) => values.delete(key),
    request(options: BootstrapRequest) {
      calls.push(options)
      if (!options.url.endsWith('/frontend-config'))
        queueMicrotask(() => options.success({ data: { code: 500 } }))
    },
  }
  const engine = createInstance()
  await engine.init({
    lng: 'en-US',
    resources: {
      'en-US': {
        utility: JSON.parse(
          readFileSync(
            new URL('../../src/i18n/locales/en-US/utility.json', import.meta.url),
            'utf8'
          )
        ),
      },
    },
  })
  const bindings = {
    localeRequestHeaders,
    uni: platform,
    Taro: platform,
    config: { baseUrl: 'https://api.example.test' },
    getStorage: platform.getStorageSync,
    setStorage: platform.setStorageSync,
    removeStorage: platform.removeStorageSync,
    translateMessage: (key: string, fallback: string, options: Record<string, unknown>) =>
      engine.t(key, { defaultValue: fallback, ...options }),
    forge: {},
    primeForgeRandomBytes() {},
  }
  const policy = loadSource('transportCryptoPolicy', bindings, [
    'ensureTransportCryptoPolicyLoaded',
    'getTransportCryptoPolicy',
    'getTransportRequestPath',
    'shouldEncryptQuery',
    'shouldEncryptRequest',
    'shouldEncryptResponse',
  ])
  const crypto = loadSource('transportCrypto', { ...bindings, ...policy }, [
    'encryptTransportRequest',
    'resetTransportRequestConfig',
    'invalidateTransportKeyMeta',
    'shouldRetryTransportWithFreshKey',
  ])
  const original = {
    'Accept-Language': 'en-US',
    Authorization: 'Bearer secret',
  }
  const config = {
    url: '/login',
    method: 'post' as const,
    data: { username: 'example' },
    header: { ...original },
  }
  const pending = crypto.encryptTransportRequest(config)
  // A concurrent UI switch must not change the headers of this request's remaining bootstrap work.
  original['Accept-Language'] = 'zh-CN'
  const policyRequest = calls.find(({ url }) => url.endsWith('/frontend-config'))
  if (!policyRequest) throw new Error('Expected the frontend policy request')
  policyRequest.success({
    data: {
      code: 200,
      data: {
        transportCryptoActive: true,
        configExpireAt: Math.floor(Date.now() / 1000) + 600,
      },
    },
  })
  await expect(pending).rejects.toThrow(/Could not retrieve the transport public key/)
  for (const msgKey of ['transport.decryptFailed', 'transport.keyExpired']) {
    expect(crypto.shouldRetryTransportWithFreshKey({ data: { msgKey } })).toBe(true)
    expect(crypto.shouldRetryTransportWithFreshKey({ response: { data: { msgKey } } })).toBe(true)
  }
  expect(crypto.shouldRetryTransportWithFreshKey({ data: { msg: 'Decryption failed' } })).toBe(
    false
  )
  crypto.invalidateTransportKeyMeta()
  crypto.resetTransportRequestConfig(config)
  await expect(crypto.encryptTransportRequest(config)).rejects.toThrow(
    /Could not retrieve the transport public key/
  )
  expect(calls.length).toBe(3)
  expect(calls[0].url.endsWith('/frontend-config')).toBeTruthy()
  expect(calls.slice(1).every((call) => call.url.endsWith('/public-key'))).toBeTruthy()
  for (const call of calls) expect(call.header).toStrictEqual({ 'Accept-Language': 'en-US' })
  expect(config.header.Authorization).toBe('Bearer secret')
  expect(localeRequestHeaders({ 'accept-language': 'zh-CN', Cookie: 'secret' })).toStrictEqual({
    'Accept-Language': 'zh-CN',
  })
})
