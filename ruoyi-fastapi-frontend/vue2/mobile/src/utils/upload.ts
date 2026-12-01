import type { RequestConfig } from '@/types/utils/transport/types'
import { i18n, t } from '@/i18n'
import { handleSessionExpired } from '@/utils/session'
import config from '@/config'
import { getToken } from '@/utils/auth'
import { getRequestErrorDetails, getResponseStatus } from '@/utils/response'
import { toast, tansParams } from '@/utils/common'

interface UploadConfig extends Pick<
  RequestConfig,
  'url' | 'timeout' | 'params' | 'header' | 'headers'
> {
  filePath: string
  name?: string
  formData?: Record<string, unknown>
}

const timeout = 10000
const baseUrl = config.baseUrl

export default function upload<T>(input: UploadConfig): Promise<T> {
  const config = { ...input }
  // 是否需要设置 token
  const isToken = (config.headers || {}).isToken === false
  config.header = { ...i18n.headers, ...config.header }
  const token = getToken()
  if (token && !isToken) {
    config.header['Authorization'] = 'Bearer ' + token
  }
  // get请求映射params参数
  if (config.params) {
    let url = config.url + '?' + tansParams(config.params)
    url = url.slice(0, -1)
    config.url = url
  }
  return new Promise<T>((resolve, reject) => {
    uni.uploadFile({
      timeout: config.timeout || timeout,
      url: baseUrl + config.url,
      filePath: config.filePath,
      name: config.name || 'file',
      header: config.header,
      formData: config.formData,
      success: (res) => {
        try {
          const result: unknown = typeof res.data === 'string' ? JSON.parse(res.data) : res.data
          if (!result || typeof result !== 'object') {
            throw new Error(t('file:upload.invalidResponse'))
          }
          const { code, msg } = getResponseStatus(res, result)
          if (code === 200) {
            resolve(result as T)
          } else if (code == 401) {
            handleSessionExpired(isToken ? null : token)
            reject(t('common:session.invalid'))
          } else if (code === 500) {
            toast(msg)
            reject('500')
          } else if (code !== 200) {
            toast(msg)
            reject(code)
          }
        } catch (error) {
          toast(t('file:upload.invalidResponse'))
          reject(error)
        }
      },
      fail: (error) => {
        let message =
          getRequestErrorDetails(error).message || error?.errMsg || t('file:upload.failed')
        if (message == 'Network Error') {
          message = t('common:network.error')
        } else if (message.includes('timeout')) {
          message = t('common:network.timeout')
        } else if (message.includes('Request failed with status code')) {
          message = t('utility:httpStatus', { status: message.substr(message.length - 3) })
        }
        toast(message)
        const uploadError = error instanceof Error ? error : new Error(message, { cause: error })
        reject(uploadError)
      },
    })
  })
}
