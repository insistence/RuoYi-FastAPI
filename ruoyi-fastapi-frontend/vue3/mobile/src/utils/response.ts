import errorCode from '@/utils/errorCode'

function asRecord(value: unknown): Record<string, unknown> | undefined {
  return value !== null && typeof value === 'object'
    ? (value as Record<string, unknown>)
    : undefined
}

export function getRequestErrorDetails(error: unknown) {
  const fields = asRecord(error)
  const response = asRecord(fields?.response)
  const data = asRecord(response?.data)
  return {
    message: typeof fields?.message === 'string' ? fields.message : '',
    responseStatus: response?.status ?? response?.statusCode,
    responseCode: data?.code,
    responseMsg: typeof data?.msg === 'string' ? data.msg : '',
  }
}

/**
 * 统一解析 HTTP 状态和业务码，HTTP 失败优先于响应体中的成功码。
 * @param {Object} response 平台原始响应
 * @param {Object} data 已解析或解密的业务响应
 * @returns {{code: number, msg: string}} 统一响应状态
 */
export function getResponseStatus(
  response: { statusCode?: unknown; status?: unknown },
  body: unknown
) {
  const data = asRecord(body)
  const status = Number(response.statusCode ?? response.status ?? 200)
  const code = status < 200 || status >= 300 ? status : Number(data?.code ?? 200)
  const detail = data?.detail
  const detailMessage =
    typeof detail === 'string'
      ? detail
      : Array.isArray(detail)
        ? detail
            .map((item: unknown) =>
              item && typeof item === 'object' && 'msg' in item && typeof item.msg === 'string'
                ? item.msg
                : ''
            )
            .filter(Boolean)
            .join('；')
        : ''
  const msg =
    (typeof data?.msg === 'string' && data.msg) ||
    detailMessage ||
    errorCode[code] ||
    errorCode.default
  return { code, msg }
}
