import type Toolbar from 'quill/modules/toolbar'
import { useI18n } from '@/i18n/adapter'
import { t } from '@/i18n'
import { useEffect, useRef } from 'react'
import Quill from 'quill'
import DOMPurify from 'dompurify'
import request from '@/utils/request'
import { message } from '@/plugins/modal'
import 'quill/dist/quill.snow.css'
import './style.css'

const toolbar = [
  ['bold', 'italic', 'underline', 'strike'],
  ['blockquote', 'code-block'],
  [{ list: 'ordered' }, { list: 'bullet' }],
  [{ indent: '-1' }, { indent: '+1' }],
  [{ size: ['small', false, 'large', 'huge'] }],
  [{ header: [1, 2, 3, 4, 5, 6, false] }],
  [{ color: [] }, { background: [] }],
  [{ align: [] }],
  ['clean'],
  ['link', 'image', 'video'],
]
export default function Editor({
  value = '',
  onChange,
  onBlur,
  readOnly = false,
  minHeight = 192,
  height,
  fileSize = 5,
}: {
  value?: string | null
  onChange?: (html: string) => void
  onBlur?: () => void
  readOnly?: boolean
  minHeight?: number
  height?: number
  fileSize?: number
}) {
  useI18n()

  const host = useRef<HTMLDivElement>(null),
    editor = useRef<Quill>(null),
    change = useRef(onChange)
  change.current = onChange
  useEffect(() => {
    const container = document.createElement('div')
    if (!host.current) return
    host.current.append(container)
    const quill = new Quill(container, {
      theme: 'snow',
      readOnly,
      placeholder: t('common:contentPlaceholder'),
      modules: { toolbar },
    })
    editor.current = quill
    quill.root.style.minHeight = `${minHeight}px`
    if (height) quill.root.style.height = `${height}px`
    quill.root.setAttribute('aria-label', t('common:content'))
    quill.setContents(quill.clipboard.convert({ html: DOMPurify.sanitize(value || '') }), 'silent')
    const changed = (_: unknown, __: unknown, source: string) => {
      if (source === 'user') change.current?.(quill.root.innerHTML)
    }
    quill.on('text-change', changed)
    async function insertImage(file: File | null | undefined) {
      if (!file || !/^image\/(jpeg|png|gif|webp)$/.test(file.type))
        return message.error(t('components:editor.uploadAJpgPngGifOrWebpImage'))
      if (file.size > fileSize * 1024 * 1024)
        return message.error(t('file:uploadedFilesCannotExceedValueMb', { fileSize }))
      const index = quill.getSelection()?.index ?? quill.getLength() - 1
      const close = message.loading(t('components:editor.uploadingImage'), 0)
      try {
        const data = new FormData()
        data.append('file', file)
        const result = await request<{ fileName: string }>({
          url: '/common/upload',
          method: 'post',
          data,
          headers: {
            'Content-Type': 'multipart/form-data',
            repeatSubmit: false,
          },
        })
        if (!editor.current) return
        quill.insertEmbed(
          index,
          'image',
          /^https?:/.test(result.fileName)
            ? result.fileName
            : import.meta.env.VITE_APP_BASE_API + result.fileName,
          'user'
        )
        quill.setSelection(index + 1, 0)
      } catch {
      } finally {
        close()
      }
    }
    const toolbarModule = quill.getModule('toolbar') as Toolbar
    toolbarModule.addHandler('image', () => {
      const input = document.createElement('input')
      input.type = 'file'
      input.accept = 'image/jpeg,image/png,image/gif,image/webp'
      input.onchange = () => insertImage(input.files?.[0])
      input.click()
    })
    const paste = (event: ClipboardEvent) => {
      const files = [...(event.clipboardData?.items || [])].filter((item) =>
        item.type.startsWith('image/')
      )
      if (files.length) {
        event.preventDefault()
        event.stopImmediatePropagation()
        files.forEach((item) => void insertImage(item.getAsFile()))
      }
    }
    quill.root.addEventListener('paste', paste, true)
    return () => {
      quill.off('text-change', changed)
      quill.root.removeEventListener('paste', paste, true)
      quill.disable()
      editor.current = null
      host.current?.replaceChildren()
    }
  }, [])
  useEffect(() => {
    const quill = editor.current
    if (quill && value !== quill.root.innerHTML)
      quill.setContents(
        quill.clipboard.convert({ html: DOMPurify.sanitize(value || '') }),
        'silent'
      )
  }, [value])
  useEffect(() => {
    editor.current?.enable(!readOnly)
  }, [readOnly])
  return (
    <div
      className="ruoyi-editor"
      ref={host}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) onBlur?.()
      }}
    />
  )
}
