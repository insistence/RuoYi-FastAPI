import { i18n, t } from '@/i18n'
import axios from 'axios'
import type { AxiosRequestConfig, AxiosResponse, InternalAxiosRequestConfig } from 'axios'
import type { ApiResponse } from '@/types/api/contracts'
import { ElNotification, ElMessageBox, ElMessage, ElLoading } from 'element-plus'
import { getToken } from '@/utils/auth'
import { getDisplayTimezone } from '@/utils/time'
import { getResponseMessage } from '@/utils/errorCode'
import { tansParams, blobValidate } from '@/utils/ruoyi'
import cache from '@/plugins/cache'
import { saveAs } from 'file-saver'
import useUserStore from '@/store/modules/user'
import {
  decryptTransportErrorResponse,
  decryptTransportResponse,
  encryptTransportRequest,
  invalidateTransportKeyMeta,
  resetTransportRequestConfig,
  shouldRetryTransportWithFreshKey,
} from '@/utils/transportCrypto'

export type RequestConfig = AxiosRequestConfig<unknown, unknown>
type HttpResponse = AxiosResponse<unknown, unknown>
type RequestSnapshot = {
  url?: string
  timezone: unknown
  data: unknown
  time: number
}
type ErrorResponse = Partial<ApiResponse> & {
  detail?: { loc?: (string | number)[]; msg: string }[]
}

function isRequestSnapshot(value: unknown): value is RequestSnapshot {
  return (
    typeof value === 'object' && value !== null && 'time' in value && typeof value.time === 'number'
  )
}

function responseStatus(data: unknown): ErrorResponse {
  if (typeof data !== 'object' || data === null) return {}
  // Axios may also return text or OAuth/OpenID payloads without a RuoYi envelope.
  return data as ErrorResponse
}
// 是否显示重新登录
export const isRelogin = { show: false }

axios.defaults.headers['Content-Type'] = 'application/json;charset=utf-8'
// 创建axios实例
const service = axios.create({
  // axios中请求配置有baseURL选项，表示请求URL公共部分
  baseURL: import.meta.env.VITE_APP_BASE_API,
  // 超时
  timeout: 10000,
})

/**
 * 统一处理请求发送前的公共逻辑。
 *
 * @param {Object} config Axios 请求配置
 * @returns {Promise<Object>} 最终发送的请求配置
 */
// request拦截器
service.interceptors.request.use(
  async (config: InternalAxiosRequestConfig<unknown, unknown>) => {
    Object.assign(config.headers, { ...i18n.headers, ...config.headers })
    config.headers['X-Timezone'] = config.headers['X-Timezone'] || getDisplayTimezone()
    // 是否需要设置 token
    const isToken = config.headers.isToken === false
    // 是否需要防止数据重复提交
    const isRepeatSubmit = config.headers.repeatSubmit === false
    // 间隔时间(ms)，小于此时间视为重复提交
    const interval = Number(config.headers.interval) || 1000
    const token = getToken()
    if (token && !isToken) {
      config.headers['Authorization'] = 'Bearer ' + token // 让每个请求携带自定义token 请根据实际情况自行修改
    }
    if (!isRepeatSubmit && (config.method === 'post' || config.method === 'put')) {
      const requestObj = {
        url: config.url,
        timezone: config.headers['X-Timezone'],
        data: typeof config.data === 'object' ? JSON.stringify(config.data) : config.data,
        time: new Date().getTime(),
      }
      const requestSize = Object.keys(JSON.stringify(requestObj)).length // 请求数据大小
      const limitSize = 5 * 1024 * 1024 // 限制存放数据5M
      if (requestSize >= limitSize) {
        console.warn(`[${config.url}]: ` + '请求数据大小超出允许的5M限制，无法进行防重复提交验证。')
        return config
      }
      const previous: unknown = cache.session.getJSON('sessionObj')
      const sessionObj = isRequestSnapshot(previous) ? previous : undefined
      if (!sessionObj) {
        cache.session.setJSON('sessionObj', requestObj)
      } else {
        const s_url = sessionObj.url // 请求地址
        const s_data = sessionObj.data // 请求数据
        const s_time = sessionObj.time // 请求时间
        if (
          s_data === requestObj.data &&
          requestObj.time - s_time < interval &&
          s_url === requestObj.url &&
          sessionObj.timezone === requestObj.timezone
        ) {
          const message = t('utility:request.processing')
          console.warn(`[${s_url}]: ` + message)
          return Promise.reject(new Error(message))
        } else {
          cache.session.setJSON('sessionObj', requestObj)
        }
      }
    }
    // 在参数拼接前完成传输层加密，避免明文查询串提前写入 URL。
    config = await encryptTransportRequest(config)
    // get请求映射params参数
    if (config.method === 'get' && config.params) {
      const query = tansParams(config.params).slice(0, -1)
      if (query) {
        const url = config.url ?? ''
        config.url = url + (url.includes('?') ? '&' : '?') + query
      }
      config.params = {}
    }
    return config
  },
  (error: unknown) => {
    console.log(error)
    return Promise.reject(error)
  }
)

/**
 * 统一处理响应成功场景下的解密与业务状态码判断。
 *
 * @param {Object} res Axios 响应对象
 * @returns {Promise<Object>} 业务响应数据
 */
// 响应拦截器
service.interceptors.response.use(
  async (res: HttpResponse) => {
    // 响应若命中了传输层加密，这里先还原为原始业务 JSON。
    res = await decryptTransportResponse(res)
    // 二进制响应由调用方处理。
    if (res.config.responseType === 'blob' || res.config.responseType === 'arraybuffer') {
      return res
    }
    const status = responseStatus(res.data)
    const code = status.code || 200
    const msg = getResponseMessage(status)
    // 插件的独立会话失效不应触发宿主账号退出，由 PluginFrame 显示局部错误。
    if (res.config?.pluginBridge && code !== 200) {
      return Promise.reject(new Error(t('utility:request.pluginFailure')))
    }
    if (code === 401) {
      if (!isRelogin.show) {
        isRelogin.show = true
        ElMessageBox.confirm(t('common:session.expired'), t('common:notice'), {
          confirmButtonText: t('common:session.signIn'),
          cancelButtonText: t('common:session.stay'),
          type: 'warning',
        })
          .then(() => {
            isRelogin.show = false
            useUserStore()
              .logOut()
              .then(() => {
                location.href = '/index'
              })
          })
          .catch(() => {
            isRelogin.show = false
          })
      }
      return Promise.reject(t('components:yourSessionIsInvalidOrHasExpiredPleaseSignIn'))
    } else if (code === 500) {
      ElMessage({ message: msg, type: 'error' })
      return Promise.reject(new Error(msg))
    } else if (code === 601) {
      ElMessage({ message: msg, type: 'warning' })
      return Promise.reject(new Error(msg))
    } else if (code !== 200) {
      ElNotification.error({ title: msg })
      return Promise.reject('error')
    } else {
      return res
    }
  },
  async (cause: unknown) => {
    if (axios.isCancel(cause)) throw cause
    const error = axios.isAxiosError<ErrorResponse, unknown>(cause)
      ? await decryptTransportErrorResponse(cause)
      : cause instanceof Error
        ? cause
        : new Error(String(cause))
    const axiosError = axios.isAxiosError<ErrorResponse, unknown>(error) ? error : undefined
    const config = axiosError?.config
    // 若后端提示密钥失效，则清空本地公钥缓存并基于原始请求重试一次。
    if (
      axiosError &&
      shouldRetryTransportWithFreshKey(axiosError) &&
      config &&
      !config.__transportRetried
    ) {
      invalidateTransportKeyMeta()
      config.__transportRetried = true
      config.headers.repeatSubmit = false
      resetTransportRequestConfig(config)
      return service.request(config)
    }
    console.log('err' + error)
    const response = axiosError?.response
    const responseStatus = response?.status
    const responseCode = response?.data?.code
    const responseMsg = response?.data?.msg
    if (responseStatus === 422 && axiosError) {
      const details = Array.isArray(response?.data?.detail) ? response.data.detail : []
      axiosError.fieldErrors = Object.fromEntries(
        details.map((item) => [
          item.loc?.slice(1).join('.') || t('utility:request.parameter'),
          item.msg,
        ])
      )
      error.message =
        details
          .map(
            (item) =>
              `${item.loc?.slice(1).join('.') || t('utility:request.parameter')}：${item.msg}`
          )
          .join('；') ||
        responseMsg ||
        t('utility:request.checkParameters')
      if (!config?.skipErrorMessage)
        ElMessage({ message: error.message, type: 'warning', duration: 5000 })
      return Promise.reject(error)
    }
    if (config?.skipErrorMessage) return Promise.reject(error)
    if (responseMsg) {
      const messageType = responseStatus === 429 || responseCode === 429 ? 'warning' : 'error'
      ElMessage({ message: responseMsg, type: messageType, duration: 5 * 1000 })
      return Promise.reject(new Error(responseMsg))
    }
    let { message } = error
    if (message == 'Network Error') {
      message = t('common:network.error')
    } else if (message.includes('timeout')) {
      message = t('common:network.timeout')
    } else if (message.includes('Request failed with status code')) {
      message = t('utility:request.httpError', { status: message.slice(-3) })
    }
    ElMessage({ message: message, type: 'error', duration: 5 * 1000 })
    return Promise.reject(error)
  }
)

/**
 * 通用文件下载方法。
 *
 * @param {string} url 下载接口地址
 * @param {*} params 请求参数
 * @param {string} filename 下载文件名
 * @param {Object} config 额外请求配置
 * @returns {Promise<void>}
 */
// 通用下载方法
export function download(
  url: string,
  params: unknown,
  filename: string,
  config?: RequestConfig
): Promise<void> {
  const downloadLoadingInstance = ElLoading.service({
    text: t('components:downloadingDataPleaseWait'),
    background: 'rgba(0, 0, 0, 0.7)',
  })
  return request<Blob>({
    url,
    method: 'post',
    data: params,
    transformRequest: [(params: unknown) => tansParams(params)],
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      encrypt: false,
      encryptResponse: false,
    },
    responseType: 'blob',
    ...config,
  })
    .then(async (data) => {
      const isBlob = blobValidate(data)
      if (isBlob) {
        const blob = new Blob([data])
        saveAs(blob, filename)
      } else {
        const resText = await data.text()
        const rspObj: unknown = JSON.parse(resText)
        const errMsg = getResponseMessage(responseStatus(rspObj))
        ElMessage.error(errMsg)
      }
    })
    .catch((r) => {
      console.error(r)
      ElMessage.error(t('components:couldNotDownloadTheFileContactYourAdministrator'))
    })
    .finally(() => downloadLoadingInstance.close())
}

export default async function request<T>(config: RequestConfig): Promise<T> {
  const { data } = await service.request<T>(config)
  return data
}
