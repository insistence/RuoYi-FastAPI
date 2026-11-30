import type { RequestConfig, TransportConfig } from '@/types/utils/transport/types'
import { i18n, t } from '@/i18n'
import { handleSessionExpired } from '@/utils/session'
import config from '@/config'
import { getToken } from '@/utils/auth'
import { getDisplayTimezone } from '@/utils/time'
import { getRequestErrorDetails, getResponseStatus } from '@/utils/response'
import { toast, tansParams } from '@/utils/common'
import {
  decryptTransportErrorResponse,
  decryptTransportResponse,
  encryptTransportRequest,
  invalidateTransportKeyMeta,
  resetTransportRequestConfig,
  shouldRetryTransportWithFreshKey,
} from '@/utils/transportCrypto'

const timeout = 10000
const baseUrl = config.baseUrl

async function request<T>(input: RequestConfig): Promise<T> {
  let config: TransportConfig = { ...input, headers: { ...input.headers } }
  // 是否需要设置 token
  const isToken = (config.headers || {}).isToken === false
  config.header = { ...i18n.headers, ...config.header }
  config.header['X-Timezone'] = config.header['X-Timezone'] || getDisplayTimezone()
  const token = getToken()
  if (token && !isToken) {
    config.header['Authorization'] = 'Bearer ' + token
  }

  try {
    config = await encryptTransportRequest(config)

    // get请求映射params参数
    if (config.params) {
      let url = config.url + '?' + tansParams(config.params)
      url = url.slice(0, -1)
      config.url = url
    }

    return await new Promise<T>((resolve, reject) => {
      uni.request({
        method: (config.method || 'GET').toUpperCase() as NonNullable<
          UniNamespace.RequestOptions['method']
        >,
        timeout: config.timeout || timeout,
        url: config.baseUrl || baseUrl + config.url,
        data: config.data,
        header: config.header,
        dataType: 'json',
        success: async (response) => {
          try {
            const res = await decryptTransportResponse(response, config)

            if (shouldRetryTransportWithFreshKey(res) && !config.__transportRetried) {
              invalidateTransportKeyMeta()
              config.__transportRetried = true
              config.headers = { ...config.headers, repeatSubmit: false }
              resetTransportRequestConfig(config)
              resolve(await request<T>(config))
              return
            }

            const { code, msg } = getResponseStatus(res, res.data)
            if (code === 401) {
              handleSessionExpired(isToken ? null : token)
              const error = Object.assign(new Error(t('mobile:errors.sessionInvalid')), {
                response: res,
              })
              reject(error)
            } else if (code !== 200) {
              reject(Object.assign(new Error(msg), { response: res }))
            } else {
              resolve(res.data as T)
            }
          } catch (error) {
            reject(error)
          }
        },
        fail: reject,
      })
    })
  } catch (cause) {
    const error = await decryptTransportErrorResponse(cause, config)
    if (shouldRetryTransportWithFreshKey(error) && !config.__transportRetried) {
      invalidateTransportKeyMeta()
      config.__transportRetried = true
      config.headers = { ...config.headers, repeatSubmit: false }
      resetTransportRequestConfig(config)
      return request<T>(config)
    }

    const details = getRequestErrorDetails(error)
    const { responseMsg, responseStatus, responseCode } = details
    if (responseMsg) {
      uni.showToast({
        title: responseMsg,
        icon: 'none',
        duration: responseStatus === 429 || responseCode === 429 ? 5000 : 3000,
      })
      throw error
    }

    let { message } = details
    if (message === 'Network Error') {
      message = t('common:network.error')
    } else if (message && message.includes('timeout')) {
      message = t('common:network.timeout')
    } else if (message && message.includes('Request failed with status code')) {
      message = t('mobile:errors.httpStatus', { status: message.substr(message.length - 3) })
    }
    if (message) {
      toast(message)
    }
    throw error
  }
}

export default request
