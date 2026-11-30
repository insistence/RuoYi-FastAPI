import type Taro from '@tarojs/taro'

export type HeaderMap = Record<string, string | boolean | number | undefined>
type HttpMethod = NonNullable<Taro.request.Option['method']>

export interface RequestConfig {
  url: string
  method?: HttpMethod | Lowercase<HttpMethod>
  baseUrl?: string
  timeout?: number
  params?: object
  data?: string | object | ArrayBuffer
  header?: HeaderMap
  headers?: HeaderMap
}

export interface TransportContext {
  kid: string
  alg: string
  envelopeVersion: string
  aesKey: string
  ek: string
}

export interface TransportConfig extends RequestConfig {
  __locale?: string
  __transportRetried?: boolean
  __transportCryptoEnabledForRequest?: boolean
  __transportCryptoContext?: TransportContext
  __transportCryptoContextPromise?: Promise<TransportContext>
  __transportOriginalSnapshot?: Pick<RequestConfig, 'url' | 'params' | 'data'> & {
    contentType?: HeaderMap[string]
  }
}

export interface TransportResponse {
  data: unknown
  header?: unknown
  headers?: unknown
  statusCode?: unknown
  status?: unknown
}
