import { i18n } from '@/i18n'
import { getDisplayTimezone } from '@/utils/time'
import axios, { type AxiosResponse } from 'axios'
import { message } from '@/plugins/modal'
import { saveAs } from 'file-saver'
import { getToken } from '@/utils/auth'
import errorCode from '@/utils/errorCode'
import { blobValidate } from '@/utils/ruoyi'

const baseURL = import.meta.env.VITE_APP_BASE_API
const DOWNLOAD_CHUNK_SIZE = 8 * 1024 * 1024
const DOWNLOAD_CHUNK_RETRY_COUNT = 2
const snapshot = () => ({
  headers: { ...i18n.headers, 'X-Timezone': getDisplayTimezone() },
  t: i18n.engine.getFixedT(i18n.locale),
})

type DownloadContext = ReturnType<typeof snapshot>
function parseContentRange(contentRange: unknown, t: DownloadContext['t']) {
  const rangeMatch = /^bytes (\d+)-(\d+)\/(\d+)$/i.exec(
    typeof contentRange === 'string' ? contentRange : ''
  )
  if (!rangeMatch) {
    throw new Error(t('file:thePartialDownloadResponseIsMissingAValidContent'))
  }
  return {
    start: Number(rangeMatch[1]),
    end: Number(rangeMatch[2]),
    total: Number(rangeMatch[3]),
  }
}

function responseStatus(error: unknown) {
  return axios.isAxiosError(error) ? error.response?.status : undefined
}

function isRetryableDownloadError(error: unknown) {
  const status = responseStatus(error)
  return status === undefined || status >= 500
}

function downloadFilename(response: AxiosResponse<Blob>) {
  const name = response.headers['download-filename']
  return typeof name === 'string' ? name : undefined
}

async function requestDownloadChunk(url: string, start: number, context: DownloadContext) {
  let lastError
  for (let retryCount = 0; retryCount <= DOWNLOAD_CHUNK_RETRY_COUNT; retryCount++) {
    try {
      return await axios<Blob>({
        method: 'get',
        url,
        responseType: 'blob',
        headers: {
          ...context.headers,
          Authorization: 'Bearer ' + getToken(),
          Range: `bytes=${start}-${start + DOWNLOAD_CHUNK_SIZE - 1}`,
        },
      })
    } catch (error) {
      lastError = error
      if (!isRetryableDownloadError(error) || retryCount === DOWNLOAD_CHUNK_RETRY_COUNT) {
        throw error
      }
    }
  }
  throw lastError
}

function requestFullDownload(url: string, context: DownloadContext) {
  return axios<Blob>({
    method: 'get',
    url,
    responseType: 'blob',
    headers: { ...context.headers, Authorization: 'Bearer ' + getToken() },
  })
}

async function downloadByRange(url: string, context: DownloadContext) {
  const { t } = context
  const chunks = []
  let filename
  let contentType
  let nextStart = 0

  while (true) {
    let response
    try {
      response = await requestDownloadChunk(url, nextStart, context)
    } catch (error) {
      if (nextStart !== 0 || responseStatus(error) !== 416) {
        throw error
      }
      response = await requestFullDownload(url, context)
    }
    if (!blobValidate(response.data)) {
      return { errorData: response.data }
    }

    filename = filename || downloadFilename(response)
    contentType = contentType || response.data.type
    if (response.status !== 206) {
      return {
        blob: new Blob([response.data], { type: contentType }),
        filename,
      }
    }

    const contentRange = parseContentRange(response.headers['content-range'], t)
    if (
      contentRange.start !== nextStart ||
      contentRange.end < contentRange.start ||
      contentRange.total <= contentRange.end ||
      response.data.size !== contentRange.end - contentRange.start + 1
    ) {
      throw new Error(t('file:thePartialDownloadResponseHasAnInconsistentRange'))
    }
    chunks.push(response.data)
    if (contentRange.end + 1 === contentRange.total) {
      return {
        blob: new Blob(chunks, { type: contentType }),
        filename,
      }
    }
    nextStart = contentRange.end + 1
  }
}

export default {
  name(name: string, isDelete = true) {
    const context = snapshot()
    const url =
      baseURL + '/common/download?fileName=' + encodeURIComponent(name) + '&delete=' + isDelete
    axios<Blob>({
      method: 'get',
      url: url,
      responseType: 'blob',
      headers: { ...context.headers, Authorization: 'Bearer ' + getToken() },
    }).then((res) => {
      const isBlob = blobValidate(res.data)
      if (isBlob) {
        const blob = new Blob([res.data])
        this.saveAs(blob, decodeURIComponent(downloadFilename(res) ?? name))
      } else {
        this.printErrMsg(res.data, context)
      }
    })
  },
  async resource(resource: string) {
    const context = snapshot()
    const { t } = context
    var url = baseURL + '/common/download/resource?resource=' + encodeURIComponent(resource)
    try {
      const result = await downloadByRange(url, context)
      if ('errorData' in result && result.errorData !== undefined) {
        await this.printErrMsg(result.errorData, context)
        return
      }
      this.saveAs(
        result.blob,
        result.filename ? decodeURIComponent(result.filename) : resource.split('/').pop()
      )
    } catch (error) {
      console.error(error)
      message.error(t('file:download.failed'))
    }
  },
  async file(resource: string) {
    const context = snapshot()
    const { t } = context
    var url = baseURL + resource
    try {
      const result = await downloadByRange(url, context)
      if ('errorData' in result && result.errorData !== undefined) {
        await this.printErrMsg(result.errorData, context)
        return
      }
      const fallbackFileName = resource.split('/').pop()
      this.saveAs(
        result.blob,
        result.filename ? decodeURIComponent(result.filename) : fallbackFileName
      )
    } catch (error) {
      console.error(error)
      message.error(t('file:download.failed'))
    }
  },
  zip(path: string, name: string) {
    const context = snapshot()
    const { t } = context
    const url = baseURL + path
    const downloadLoadingInstance = {
      close: message.loading(t('file:downloadingDataPleaseWait'), 0),
    }
    axios<Blob>({
      method: 'get',
      url: url,
      responseType: 'blob',
      headers: { ...context.headers, Authorization: 'Bearer ' + getToken() },
    })
      .then((res) => {
        const isBlob = blobValidate(res.data)
        if (isBlob) {
          const blob = new Blob([res.data], { type: 'application/zip' })
          this.saveAs(blob, name)
        } else {
          this.printErrMsg(res.data, context)
        }
        downloadLoadingInstance.close()
      })
      .catch((r) => {
        console.error(r)
        message.error(t('file:download.failed'))
        downloadLoadingInstance.close()
      })
  },
  saveAs(text: Blob | string, name?: string, opts?: Parameters<typeof saveAs>[2]) {
    saveAs(text, name, opts)
  },
  async printErrMsg(data: Blob, context = snapshot()) {
    const { t } = context
    const resText = await data.text()
    const rspObj = JSON.parse(resText)
    const errMsg = errorCode(t)[rspObj.code] || rspObj.msg || errorCode(t).default
    message.error(errMsg)
  },
}
