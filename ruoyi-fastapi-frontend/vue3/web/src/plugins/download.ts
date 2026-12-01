import { t } from '@/i18n/adapter'
import axios, { type AxiosResponse } from 'axios'
import { ElLoading, ElMessage } from 'element-plus'
import { saveAs } from 'file-saver'
import { getToken } from '@/utils/auth'
import { getResponseMessage } from '@/utils/errorCode'
import { blobValidate } from '@/utils/ruoyi'

const baseURL = import.meta.env.VITE_APP_BASE_API
const DOWNLOAD_CHUNK_SIZE = 8 * 1024 * 1024
const DOWNLOAD_CHUNK_RETRY_COUNT = 2

function parseContentRange(contentRange: unknown) {
  const rangeMatch = /^bytes (\d+)-(\d+)\/(\d+)$/i.exec(
    typeof contentRange === 'string' ? contentRange : ''
  )
  if (!rangeMatch) {
    throw new Error(t('components:thePartialDownloadResponseIsMissingAValidContentRange'))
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

async function requestDownloadChunk(url: string, start: number) {
  let lastError
  for (let retryCount = 0; retryCount <= DOWNLOAD_CHUNK_RETRY_COUNT; retryCount++) {
    try {
      return await axios<Blob>({
        method: 'get',
        url,
        responseType: 'blob',
        headers: {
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

function requestFullDownload(url: string) {
  return axios<Blob>({
    method: 'get',
    url,
    responseType: 'blob',
    headers: { Authorization: 'Bearer ' + getToken() },
  })
}

async function downloadByRange(
  url: string
): Promise<{ blob: Blob; filename?: string } | { errorData: Blob }> {
  const chunks: Blob[] = []
  let filename: string | undefined
  let contentType: string | undefined
  let nextStart = 0

  while (true) {
    let response
    try {
      response = await requestDownloadChunk(url, nextStart)
    } catch (error) {
      if (nextStart !== 0 || responseStatus(error) !== 416) {
        throw error
      }
      response = await requestFullDownload(url)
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

    const contentRange = parseContentRange(response.headers['content-range'])
    if (
      contentRange.start !== nextStart ||
      contentRange.end < contentRange.start ||
      contentRange.total <= contentRange.end ||
      response.data.size !== contentRange.end - contentRange.start + 1
    ) {
      throw new Error(t('components:thePartialDownloadResponseHasAnInconsistentRange'))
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
    const url =
      baseURL + '/common/download?fileName=' + encodeURIComponent(name) + '&delete=' + isDelete
    axios<Blob>({
      method: 'get',
      url: url,
      responseType: 'blob',
      headers: { Authorization: 'Bearer ' + getToken() },
    }).then((res) => {
      const isBlob = blobValidate(res.data)
      if (isBlob) {
        const blob = new Blob([res.data])
        this.saveAs(blob, decodeURIComponent(downloadFilename(res) ?? name))
      } else {
        this.printErrMsg(res.data)
      }
    })
  },
  async resource(resource: string) {
    const url = baseURL + '/common/download/resource?resource=' + encodeURIComponent(resource)
    try {
      const result = await downloadByRange(url)
      if ('errorData' in result) {
        await this.printErrMsg(result.errorData)
        return
      }
      this.saveAs(
        result.blob,
        result.filename ? decodeURIComponent(result.filename) : resource.split('/').pop()
      )
    } catch (error) {
      console.error(error)
      ElMessage.error(t('components:couldNotDownloadTheFileContactYourAdministrator'))
    }
  },
  async file(resource: string) {
    const url = baseURL + resource
    try {
      const result = await downloadByRange(url)
      if ('errorData' in result) {
        await this.printErrMsg(result.errorData)
        return
      }
      const fallbackFileName = resource.split('/').pop()
      this.saveAs(
        result.blob,
        result.filename ? decodeURIComponent(result.filename) : fallbackFileName
      )
    } catch (error) {
      console.error(error)
      ElMessage.error(t('components:couldNotDownloadTheFileContactYourAdministrator'))
    }
  },
  zip(path: string, name: string) {
    const url = baseURL + path
    const downloadLoadingInstance = ElLoading.service({
      text: t('components:downloadingDataPleaseWait'),
      background: 'rgba(0, 0, 0, 0.7)',
    })
    axios<Blob>({
      method: 'get',
      url: url,
      responseType: 'blob',
      headers: { Authorization: 'Bearer ' + getToken() },
    })
      .then((res) => {
        const isBlob = blobValidate(res.data)
        if (isBlob) {
          const blob = new Blob([res.data], { type: 'application/zip' })
          this.saveAs(blob, name)
        } else {
          this.printErrMsg(res.data)
        }
        downloadLoadingInstance.close()
      })
      .catch((r) => {
        console.error(r)
        ElMessage.error(t('components:couldNotDownloadTheFileContactYourAdministrator'))
        downloadLoadingInstance.close()
      })
  },
  saveAs(text: Blob | string, name?: string, opts?: Parameters<typeof saveAs>[2]) {
    saveAs(text, name, opts)
  },
  async printErrMsg(data: Blob) {
    const resText = await data.text()
    const rspObj = JSON.parse(resText)
    const errMsg = getResponseMessage(rspObj)
    ElMessage.error(errMsg)
  },
}
