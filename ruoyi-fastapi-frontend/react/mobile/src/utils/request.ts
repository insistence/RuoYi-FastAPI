import type { ApiResponse } from '@/types/api/contracts'
import type { RequestConfig, TransportConfig } from '@/types/utils/transport/types'
import { getErrorMessage } from './error'
import { i18n, t } from '@/i18n'
import Taro from '@tarojs/taro'
import appConfig from '@/config'
import { getToken } from '@/utils/auth'
import { getDisplayTimezone } from '@/utils/time'
import errorCode from '@/utils/errorCode'
import { useUserStore } from '@/store/modules/user'
import { toast, tansParams } from '@/utils/common'
import {
  decryptTransportErrorResponse,
  decryptTransportResponse,
  encryptTransportRequest,
  invalidateTransportKeyMeta,
  resetTransportRequestConfig,
  shouldRetryTransportWithFreshKey,
} from '@/utils/transportCrypto'
let expiryPrompt: Promise<void> | null = null
export function handleSessionExpired() {
  if (!expiryPrompt)
    expiryPrompt = Taro.showModal({
      title: t('common:notice'),
      content: t('common:session.expired'),
      confirmText: t('common:session.signIn'),
      cancelText: t('common:session.stay'),
    })
      .then(async (result) => {
        if (result.confirm) {
          useUserStore.getState().clear()
          await Taro.reLaunch({ url: '/pages/login' })
        }
      })
      .finally(() => {
        expiryPrompt = null
      })
}
export default function request<T>(options: RequestConfig): Promise<T> {
  return send<T>({ ...options })
}

async function send<T>(config: TransportConfig): Promise<T> {
  config.__locale ??= i18n.locale
  const t = i18n.engine.getFixedT(config.__locale)
  config.header = { ...i18n.headers, 'X-Timezone': getDisplayTimezone(), ...config.header }
  config.headers = { ...config.headers }
  if (getToken() && config.headers.isToken !== false)
    config.header.Authorization = `Bearer ${getToken()}`
  try {
    config = await encryptTransportRequest(config)
    // Preserve the original URL/params for the one-time key-rotation retry.
    const query = config.params ? tansParams(config.params).replace(/&$/, '') : ''
    let url = (config.baseUrl ?? appConfig.baseUrl) + config.url
    if (query) url += (url.includes('?') ? '&' : '?') + query
    const response = await Taro.request<unknown>({
      url,
      method: (config.method || 'GET').toUpperCase() as keyof Taro.request.Method,
      timeout: config.timeout || 10000,
      data: config.data,
      header: config.header,
      dataType: 'json',
    })
    const result = await decryptTransportResponse(response, config)
    if (shouldRetryTransportWithFreshKey(result) && !config.__transportRetried)
      return retry<T>(config)
    const data = (result.data ?? {}) as Partial<ApiResponse>
    const code = data.code ?? response.statusCode
    if (code !== 200 || response.statusCode >= 400) {
      const error = new Error(
        data.msg ||
          errorCode(t)[code] ||
          t('common:network.httpStatus', { statusCode: response.statusCode })
      )
      Object.assign(error, { response: result })
      if (code === 401 || response.statusCode === 401) handleSessionExpired()
      throw error
    }
    return result.data as T
  } catch (caught) {
    const error = await decryptTransportErrorResponse(caught, config)
    if (shouldRetryTransportWithFreshKey(error) && !config.__transportRetried)
      return retry<T>(config)
    const message = getResponseMessage(error) || getErrorMessage(error) || t('common:network.error')
    toast(message.includes('timeout') ? t('common:network.timeout') : message)
    throw error
  }
}
function getResponseMessage(error: unknown): string {
  if (!error || typeof error !== 'object' || !('response' in error)) return ''
  const response = error.response
  if (!response || typeof response !== 'object' || !('data' in response)) return ''
  const data = response.data
  return data && typeof data === 'object' && 'msg' in data && typeof data.msg === 'string'
    ? data.msg
    : ''
}

function retry<T>(config: TransportConfig): Promise<T> {
  invalidateTransportKeyMeta()
  config.__transportRetried = true
  resetTransportRequestConfig(config)
  return send<T>(config)
}
