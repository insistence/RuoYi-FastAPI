import type { UploadProps } from 'antd'
import type { UploadResponse } from '@/types/api/contracts'
import type { SavedFile, FileInput, UploadFields } from './model'
import { useI18n } from '@/i18n/adapter'
import { t } from '@/i18n'
import './style.css'
import { useEffect, useImperativeHandle, useRef, useState } from 'react'
import { Button, List, Progress, Space, Tag, Tooltip, Upload } from 'antd'
import { UploadOutlined, UpOutlined, DownOutlined } from '@ant-design/icons'
import request from '@/utils/request'
import download from '@/plugins/download'
import { message } from '@/plugins/modal'
import { appendUploadData, normalizeFiles, uploadedFile, validateFile } from './model'

interface BusinessFileUploadProps {
  ref?: React.Ref<{ getFileIds: () => string[] }>
  value?: FileInput[] | null
  onChange?: (files: SavedFile[]) => void
  onFilesChange?: (files: SavedFile[], ids: string[]) => void
  action?: string
  data?: UploadFields
  limit?: number
  fileSize?: number
  fileType?: string[]
  isShowTip?: boolean
  disabled?: boolean
  drag?: boolean
}
type BrowserUpload = File & { uid: string }
type UploadOptions = Parameters<NonNullable<UploadProps<UploadResponse>['customRequest']>>[0]
interface PendingFile {
  uid: string
  raw: BrowserUpload
  name: string
  status: 'uploading' | 'failed'
  percent: number
  controller?: AbortController
  error?: string
}

export default function BusinessFileUpload({
  ref,
  value,
  onChange,
  onFilesChange,
  action = '/common/files/upload',
  data = {},
  limit = 5,
  fileSize = 5,
  fileType = ['doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt', 'pdf'],
  isShowTip = true,
  disabled = false,
  drag = true,
}: BusinessFileUploadProps) {
  useI18n()

  const [files, setFiles] = useState(() => normalizeFiles(value))
  const [pending, setPending] = useState<PendingFile[]>([])
  const saved = useRef(files),
    active = useRef(new Map<string, PendingFile>()),
    mounted = useRef(true),
    dragged = useRef<number | undefined>(undefined)
  useEffect(() => {
    saved.current = normalizeFiles(value)
    setFiles(saved.current)
  }, [value])
  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
      for (const entry of active.current.values()) entry.controller?.abort()
      active.current.clear()
    }
  }, [])
  useImperativeHandle(
    ref,
    () => ({ getFileIds: () => saved.current.map((file) => file.fileId) }),
    []
  )
  function publish(next: SavedFile[]) {
    saved.current = normalizeFiles(next)
    setFiles(saved.current)
    onChange?.(saved.current)
    onFilesChange?.(
      saved.current,
      saved.current.map((file) => file.fileId)
    )
  }
  function syncPending() {
    if (mounted.current) setPending([...active.current.values()])
  }
  function reserve(file: BrowserUpload) {
    const error = validateFile(file, {
      count:
        saved.current.length +
        [...active.current.values()].filter((f) => f.status === 'uploading').length,
      limit,
      fileSize,
      fileType,
    })
    if (error) {
      message.error(error)
      return false
    }
    active.current.set(file.uid, {
      uid: file.uid,
      raw: file,
      name: file.name,
      status: 'uploading',
      percent: 0,
    })
    syncPending()
    return true
  }
  async function send(
    file: BrowserUpload,
    options: Pick<UploadOptions, 'onProgress' | 'onSuccess' | 'onError'> = {}
  ) {
    const entry = active.current.get(file.uid)
    if (!entry) return
    entry.controller = new AbortController()
    const body = new FormData()
    body.append('file', file)
    appendUploadData(body, data)
    try {
      const response = await request<UploadResponse>({
        url: action,
        method: 'post',
        data: body,
        timeout: 120000,
        signal: entry.controller.signal,
        headers: { 'Content-Type': 'multipart/form-data', repeatSubmit: false },
        onUploadProgress(event) {
          if (event.total) {
            entry.percent = Math.round((event.loaded / event.total) * 100)
            syncPending()
            options.onProgress?.({ percent: entry.percent })
          }
        },
      })
      const next = uploadedFile(response, file.name)
      if (!mounted.current) return
      active.current.delete(file.uid)
      publish([...saved.current.filter((item) => item.fileId !== next.fileId), next])
      options.onSuccess?.(response)
    } catch (error) {
      if (!mounted.current) return
      entry.status = 'failed'
      entry.error =
        (error instanceof Error && error.message) || t('file:uploadFailedPleaseTryAgain')
      options.onError?.(error instanceof Error ? error : new Error(entry.error))
    } finally {
      syncPending()
    }
  }
  function reorder(from: number | undefined, to: number) {
    if (disabled || !drag || from == null || from < 0 || to < 0 || to >= saved.current.length)
      return
    const next = [...saved.current]
    next.splice(to, 0, next.splice(from, 1)[0])
    publish(next)
    dragged.current = undefined
  }
  return (
    <Space
      orientation="vertical"
      className="business-file-upload"
    >
      {!disabled && (
        <Upload<UploadResponse>
          multiple
          showUploadList={false}
          accept={fileType.map((type) => `.${type}`).join(',')}
          beforeUpload={(file) => reserve(file) || Upload.LIST_IGNORE}
          customRequest={(options) => {
            const file = options.file
            if (typeof file === 'string' || !('uid' in file) || typeof file.uid !== 'string') return
            const uid = file.uid
            const entry = active.current.get(uid)
            if (!entry) return
            void send(entry.raw, options)
            return { abort: () => active.current.get(uid)?.controller?.abort() }
          }}
        >
          <Button icon={<UploadOutlined />}>{t('file:chooseFile')}</Button>
        </Upload>
      )}
      {isShowTip && !disabled && (
        <small>
          {t('common:upload')} {fileSize > 0 && t('file:upToValueMb', { fileSize })}
          {fileType.length > 0 && t('file:inValueFormat', { arg0: fileType.join('/') })}
          {t('file:filesUpTo')} {limit} {t('file:items')}
        </small>
      )}
      {!!files.length && (
        <List
          size="small"
          bordered
          dataSource={files}
          rowKey="fileId"
          renderItem={(file, index) => (
            <List.Item
              draggable={drag && !disabled}
              onDragStart={() => {
                dragged.current = index
              }}
              onDragOver={(e) => {
                if (drag && !disabled) e.preventDefault()
              }}
              onDragEnd={() => {
                dragged.current = undefined
              }}
              onDrop={(e) => {
                e.preventDefault()
                reorder(dragged.current, index)
              }}
              actions={[
                <Button
                  key="download"
                  type="link"
                  onClick={() => download.file(file.url)}
                >
                  {t('common:download')}
                </Button>,
                ...(!disabled
                  ? [
                      <Button
                        key="remove"
                        danger
                        type="link"
                        onClick={() =>
                          publish(saved.current.filter((item) => item.fileId !== file.fileId))
                        }
                      >
                        {t('common:delete')}
                      </Button>,
                    ]
                  : []),
                ...(drag && !disabled
                  ? [
                      <Button
                        key="up"
                        type="text"
                        aria-label={t('file:moveValueUp', { name: file.name })}
                        disabled={index === 0}
                        icon={<UpOutlined />}
                        onClick={() => reorder(index, index - 1)}
                      />,
                      <Button
                        key="down"
                        type="text"
                        aria-label={t('file:moveValueDown', { name: file.name })}
                        disabled={index === files.length - 1}
                        icon={<DownOutlined />}
                        onClick={() => reorder(index, index + 1)}
                      />,
                    ]
                  : []),
              ]}
            >
              <div className="upload-file-label">
                <span title={file.name}>{file.name}</span>
                <Tag color="success">{t('file:uploaded')}</Tag>
              </div>
            </List.Item>
          )}
        />
      )}
      {!!pending.length && (
        <List
          size="small"
          bordered
          dataSource={pending}
          rowKey="uid"
          renderItem={(file) => (
            <List.Item
              actions={
                file.status === 'failed' && !disabled
                  ? [
                      <Button
                        key="retry"
                        type="link"
                        onClick={() => {
                          if (reserve(file.raw)) void send(file.raw)
                        }}
                      >
                        {t('common:retry')}
                      </Button>,
                      <Button
                        key="remove"
                        danger
                        type="link"
                        onClick={() => {
                          active.current.delete(file.uid)
                          syncPending()
                        }}
                      >
                        {t('common:delete')}
                      </Button>,
                    ]
                  : []
              }
            >
              <div className="upload-file-label">
                <span>{file.name}</span>
                {file.status === 'uploading' ? (
                  <Progress
                    size="small"
                    percent={file.percent}
                    style={{ width: 100 }}
                  />
                ) : (
                  <Tooltip title={file.error}>
                    <Tag color="error">{t('file:upload.failed')}</Tag>
                  </Tooltip>
                )}
              </div>
            </List.Item>
          )}
        />
      )}
    </Space>
  )
}
