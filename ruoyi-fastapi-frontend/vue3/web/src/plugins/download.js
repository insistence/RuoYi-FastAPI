/**
 * 模块说明：插件 / 下载。
 * 修改记录：2026/12/12 郑朝军 统一编码格式并补充函数注释，保留业务行为。
 */
import axios from 'axios'
import { ElLoading, ElMessage } from 'element-plus'
import { saveAs } from 'file-saver'
import { getToken } from '@/utils/auth'
import errorCode from '@/utils/errorCode'
import { blobValidate } from '@/utils/ruoyi'
const baseURL = import.meta.env.VITE_APP_BASE_API
const DOWNLOAD_CHUNK_SIZE = 8 * 1024 * 1024
const DOWNLOAD_CHUNK_RETRY_COUNT = 2
let downloadLoadingInstance
/**
 * 解析内容范围
 * @param {unknown} contentRange - 内容范围
 * @returns {Object} 处理后得到的对象
 */
function parseContentRange(contentRange)
{
  const rangeMatch = /^bytes (\d+)-(\d+)\/(\d+)$/i.exec(contentRange || '')
  if (!rangeMatch)
  {
    throw new Error('分段下载响应缺少有效的Content-Range')
  }
  return {
    start: Number(rangeMatch[1]),
    end: Number(rangeMatch[2]),
    total: Number(rangeMatch[3]),
  }
}
/**
 * 判断Retryable下载错误
 * @param {unknown} error - 错误
 * @returns {unknown} 当前处理结果
 */
function isRetryableDownloadError(error)
{
  return !error.response || error.response.status >= 500
}
/**
 * 请求下载Chunk
 * @param {String} url - 地址
 * @param {Number} start - 起始
 * @returns {Promise<*>} 异步操作完成后的结果
 */
async function requestDownloadChunk(url, start)
{
  let lastError
  for (let retryCount = 0; retryCount <= DOWNLOAD_CHUNK_RETRY_COUNT; retryCount++)
  {
    try
    {
      return await axios({
        method: 'get',
        url,
        responseType: 'blob',
        headers: {
          Authorization: `Bearer ${getToken()}`,
          Range: `bytes=${start}-${start + DOWNLOAD_CHUNK_SIZE - 1}`,
        },
      })
    }
    catch (error)
    {
      lastError = error
      if (!isRetryableDownloadError(error) || retryCount === DOWNLOAD_CHUNK_RETRY_COUNT)
      {
        throw error
      }
    }
  }
  throw lastError
}
/**
 * 请求完整下载
 * @param {String} url - 地址
 * @returns {unknown} 当前处理结果
 */
function requestFullDownload(url)
{
  return axios({
    method: 'get',
    url,
    responseType: 'blob',
    headers: {
      Authorization: `Bearer ${getToken()}`,
    },
  })
}
/**
 * 下载By范围
 * @param {String} url - 地址
 * @returns {Promise<*>} 异步操作完成后的结果
 */
async function downloadByRange(url)
{
  const chunks = []
  let filename
  let contentType
  let nextStart = 0
  while (true)
  {
    let response
    try
    {
      response = await requestDownloadChunk(url, nextStart)
    }
    catch (error)
    {
      if (nextStart !== 0 || error.response?.status !== 416)
      {
        throw error
      }
      response = await requestFullDownload(url)
    }
    if (!blobValidate(response.data))
    {
      return {
        errorData: response.data,
      }
    }
    filename = filename || response.headers['download-filename']
    contentType = contentType || response.data.type
    if (response.status !== 206)
    {
      return {
        blob: new Blob([response.data], {
          type: contentType,
        }),
        filename,
      }
    }
    const contentRange = parseContentRange(response.headers['content-range'])
    if (
      contentRange.start !== nextStart ||
      contentRange.end < contentRange.start ||
      contentRange.total <= contentRange.end ||
      response.data.size !== contentRange.end - contentRange.start + 1
    )
    {
      throw new Error('分段下载响应范围不一致')
    }
    chunks.push(response.data)
    if (contentRange.end + 1 === contentRange.total)
    {
      return {
        blob: new Blob(chunks, {
          type: contentType,
        }),
        filename,
      }
    }
    nextStart = contentRange.end + 1
  }
}
export default
{
  /**
   * 名称
   * @param {String} name - 名称
   * @param {Boolean} isDelete - 是否删除
   */
  name(name, isDelete = true)
  {
    const url = `${baseURL}/common/download?fileName=${encodeURIComponent(name)}&delete=${isDelete}`
    axios({
      method: 'get',
      url: url,
      responseType: 'blob',
      headers: {
        Authorization: `Bearer ${getToken()}`,
      },
    }).then((res) =>
    {
      const isBlob = blobValidate(res.data)
      if (isBlob)
      {
        const blob = new Blob([res.data])
        this.saveAs(blob, decodeURIComponent(res.headers['download-filename']))
      }
      else
      {
        this.printErrMsg(res.data)
      }
    })
  },
  /**
   * 资源
   * @param {unknown} resource - 资源
   * @returns {Promise<void>} 异步操作完成后的结果
   */
  async resource(resource)
  {
    const url = `${baseURL}/common/download/resource?resource=${encodeURIComponent(resource)}`
    try
    {
      const result = await downloadByRange(url)
      if (result.errorData)
      {
        await this.printErrMsg(result.errorData)
        return
      }
      this.saveAs(result.blob, decodeURIComponent(result.filename))
    }
    catch (error)
    {
      console.error(error)
      ElMessage.error('下载文件出现错误，请联系管理员！')
    }
  },
  /**
   * 文件
   * @param {unknown} resource - 资源
   * @returns {Promise<void>} 异步操作完成后的结果
   */
  async file(resource)
  {
    const url = baseURL + resource
    try
    {
      const result = await downloadByRange(url)
      if (result.errorData)
      {
        await this.printErrMsg(result.errorData)
        return
      }
      const fallbackFileName = resource.split('/').pop()
      this.saveAs(
        result.blob,
        result.filename ? decodeURIComponent(result.filename) : fallbackFileName
      )
    }
    catch (error)
    {
      console.error(error)
      ElMessage.error('下载文件出现错误，请联系管理员！')
    }
  },
  /**
   * Zip
   * @param {String} url - 地址
   * @param {String} name - 名称
   */
  zip(url, name)
  {
    url = baseURL + url
    downloadLoadingInstance = ElLoading.service({
      text: '正在下载数据，请稍候',
      background: 'rgba(0, 0, 0, 0.7)',
    })
    axios({
      method: 'get',
      url: url,
      responseType: 'blob',
      headers: {
        Authorization: `Bearer ${getToken()}`,
      },
    })
      .then((res) =>
      {
        const isBlob = blobValidate(res.data)
        if (isBlob)
        {
          const blob = new Blob([res.data], {
            type: 'application/zip',
          })
          this.saveAs(blob, name)
        }
        else
        {
          this.printErrMsg(res.data)
        }
        downloadLoadingInstance.close()
      })
      .catch((r) =>
      {
        console.error(r)
        ElMessage.error('下载文件出现错误，请联系管理员！')
        downloadLoadingInstance.close()
      })
  },
  /**
   * 保存As
   * @param {String} text - 文本
   * @param {String} name - 名称
   * @param {unknown} opts - Opts
   */
  saveAs(text, name, opts)
  {
    saveAs(text, name, opts)
  },
  /**
   * PrintErrMsg
   * @param {unknown} data - 数据
   * @returns {Promise<void>} 异步操作完成后的结果
   */
  async printErrMsg(data)
  {
    const resText = await data.text()
    const rspObj = JSON.parse(resText)
    const errMsg = errorCode[rspObj.code] || rspObj.msg || errorCode['default']
    ElMessage.error(errMsg)
  },
}
