import type { UploadResponse } from '@/types/api/contracts'
import { t } from '@/i18n'
export interface SavedFile {
  fileId: string
  name: string
  url: string
}
export type FileInput = Partial<
  Pick<UploadResponse, 'fileId' | 'downloadUrl' | 'fileName' | 'originalFilename' | 'url'>
> & { name?: string }
export type UploadFields = Record<
  string,
  string | number | boolean | Blob | (string | number | boolean | Blob)[] | null | undefined
>
export function normalizeFiles(value?: readonly FileInput[] | null): SavedFile[] {
  const files: readonly FileInput[] = Array.isArray(value) ? value : []
  return files
    .filter(
      (file): file is FileInput & { fileId: string } =>
        !!file && typeof file === 'object' && !!file.fileId
    )
    .map((file) => {
      const url = file.url || file.downloadUrl || file.fileName || ''
      let name = url.split('?')[0].split('/').pop() || ''
      try {
        name = decodeURIComponent(name)
      } catch {}
      return { fileId: file.fileId, name: file.name || file.originalFilename || name, url }
    })
    .filter((file) => file.url)
}
export function validateFile(
  file: Pick<File, 'name' | 'size'>,
  {
    count,
    limit,
    fileSize,
    fileType,
  }: { count: number; limit: number; fileSize: number; fileType: string[] }
) {
  if (count >= limit) return t('file:youCanUploadUpToValueFiles', { limit })
  const extension = file.name.split('.').pop()?.toLowerCase() || ''
  if (fileType.length && !fileType.map((type) => type.toLowerCase()).includes(extension))
    return t('file:invalidFileFormatUploadAValueFile', { arg0: fileType.join('/') })
  if (file.name.includes(',')) return t('file:upload.nameComma')
  if (fileSize && file.size > fileSize * 1024 * 1024)
    return t('file:uploadedFilesCannotExceedValueMb', { fileSize })
  return ''
}
export function appendUploadData(body: FormData, data: UploadFields) {
  for (const [key, value] of Object.entries(data)) {
    if (value === undefined || value === null) continue
    for (const item of Array.isArray(value) ? value : [value])
      body.append(key, item instanceof Blob ? item : String(item))
  }
}
export function uploadedFile(
  response: Partial<UploadResponse> & { data?: Partial<UploadResponse> },
  filename: string
): SavedFile {
  const source = response.data || response
  if (!source.fileId || !source.downloadUrl)
    throw new Error(t('file:theUploadResponseIsMissingAFileIdOr'))
  return {
    fileId: source.fileId,
    name: source.originalFilename || filename,
    url: source.downloadUrl,
  }
}
