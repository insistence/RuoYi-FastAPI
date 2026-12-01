// Android 原生对象导入 Java 类后暴露的方法。
export interface AndroidSecureRandom extends PlusAndroidInstanceObject {
  nextInt(bound: number): number
}

export type HeaderMap = Record<string, string | boolean | number | undefined>
type UniMethod = NonNullable<UniNamespace.RequestOptions['method']>

export interface RequestConfig {
  url: string
  method?: UniMethod | Lowercase<UniMethod>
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
