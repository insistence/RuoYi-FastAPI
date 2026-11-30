import type { AxiosHeaderValue } from 'axios'

interface TransportContext {
  kid: string
  alg: string
  envelopeVersion: string
  aesKey: CryptoKey
  ek: string
}

declare module 'axios' {
  interface AxiosRequestConfig {
    skipErrorMessage?: boolean
    pluginBridge?: boolean
  }

  interface InternalAxiosRequestConfig {
    __locale?: string
    __requestFlags?: Record<string, AxiosHeaderValue | undefined>
    __transportRetried?: boolean
    __transportCryptoEnabledForRequest?: boolean
    __transportCryptoContext?: TransportContext
    __transportCryptoContextPromise?: Promise<TransportContext>
    __transportOriginalSnapshot?: {
      url?: string
      params: unknown
      data: unknown
      contentType: AxiosHeaderValue | undefined
    }
  }

  interface AxiosError {
    fieldErrors?: Record<string, string>
  }
}

export type { TransportContext }
