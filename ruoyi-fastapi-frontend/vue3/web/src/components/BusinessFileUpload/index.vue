<template>
  <div class="business-file-upload">
    <el-upload
      v-if="!disabled"
      ref="fileUploadRef"
      multiple
      :show-file-list="false"
      :before-upload="handleBeforeUpload"
      :http-request="handleUploadRequest"
      :on-success="handleUploadSuccess"
      :on-error="handleUploadError"
    >
      <el-button type="primary">{{ $t('components:chooseFile') }}</el-button>
    </el-upload>
    <div
      v-if="showTip && !disabled"
      class="el-upload__tip"
    >
      <span v-if="fileSize">{{ $t('components:uploadHint.size', { size: fileSize }) }}</span>
      <span v-if="fileType">{{
        $t('components:uploadHint.formats', { formats: fileType.join('/') })
      }}</span>
      <span>{{ $t('components:uploadHint.count', { count: limit }) }}</span>
    </div>

    <ul
      v-if="fileList.length"
      ref="uploadFileListRef"
      class="business-file-list el-upload-list el-upload-list--text"
    >
      <li
        v-for="file in fileList"
        :key="file.fileId"
        class="el-upload-list__item business-file-item"
      >
        <div class="business-file-main">
          <span
            class="business-file-name"
            :title="file.name"
            >{{ file.name }}</span
          >
          <el-tag
            size="small"
            type="success"
            >{{ $t('components:uploaded') }}</el-tag
          >
        </div>
        <div class="business-file-actions">
          <el-link
            underline="never"
            type="primary"
            @click="handleDownload(file)"
          >
            {{ $t('components:download') }}</el-link
          >
          <el-link
            v-if="!disabled"
            underline="never"
            type="danger"
            @click="handleDelete(file.fileId)"
          >
            {{ $t('system:delete') }}</el-link
          >
        </div>
      </li>
    </ul>

    <ul
      v-if="pendingFileList.length"
      class="business-file-list el-upload-list el-upload-list--text"
    >
      <li
        v-for="file in pendingFileList"
        :key="file.uid"
        class="el-upload-list__item business-file-item"
      >
        <div class="business-file-main">
          <span
            class="business-file-name"
            :title="file.name"
            >{{ file.name }}</span
          >
          <el-tag
            v-if="file.status === 'uploading'"
            size="small"
            >{{ $t('components:uploading') }}</el-tag
          >
          <el-tooltip
            v-else
            :content="file.error"
            placement="top"
          >
            <el-tag
              size="small"
              type="danger"
              >{{ $t('components:uploadFailed') }}</el-tag
            >
          </el-tooltip>
        </div>
        <div
          v-if="file.status === 'failed'"
          class="business-file-actions"
        >
          <el-link
            v-if="!disabled"
            underline="never"
            type="primary"
            @click="handleRetry(file)"
          >
            {{ $t('common:retry') }}</el-link
          >
          <el-link
            v-if="!disabled"
            underline="never"
            type="danger"
            @click="handleRemoveFailed(file.uid)"
          >
            {{ $t('system:delete') }}</el-link
          >
        </div>
      </li>
    </ul>
  </div>
</template>

<script lang="ts" setup>
import type { PropType } from 'vue'
import type {
  UploadInstance,
  UploadProgressEvent,
  UploadRawFile,
  UploadRequestOptions,
  UploadFile,
} from 'element-plus'
import type { UploadResponse } from '@/types/api/contracts'
import download from '@/plugins/download'
import modal from '@/plugins/modal'
import { t } from '@/i18n/adapter'
import request from '@/utils/request'
import Sortable from 'sortablejs'

interface BusinessFile {
  fileId: string
  name: string
  url: string
}
interface BusinessFileInput extends Partial<BusinessFile> {
  originalFilename?: string | null
  downloadUrl?: string | null
  fileName?: string | null
}
interface PendingFile {
  uid: number
  name: string
  raw: UploadRawFile
  status: 'uploading' | 'failed'
  error: string
}
type UploadField = string | number | boolean | Blob

const props = defineProps({
  modelValue: {
    type: Array as PropType<BusinessFileInput[]>,
    default: () => [],
  },
  // 上传接口必须返回fileId、originalFilename和downloadUrl
  action: {
    type: String,
    default: '/common/files/upload',
  },
  // 上传携带的额外参数
  data: {
    type: Object as PropType<Record<string, UploadField | UploadField[] | null | undefined>>,
    default: () => ({}),
  },
  // 文件数量限制
  limit: {
    type: Number,
    default: 5,
  },
  // 文件大小限制(MB)
  fileSize: {
    type: Number,
    default: 5,
  },
  // 文件类型，例如["doc", "docx", "pdf"]
  fileType: {
    type: Array as PropType<string[]>,
    default: () => ['doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt', 'pdf'],
  },
  // 是否显示上传提示
  isShowTip: {
    type: Boolean,
    default: true,
  },
  // 禁用组件，仅保留文件下载
  disabled: {
    type: Boolean,
    default: false,
  },
  // 是否允许拖动排序
  drag: {
    type: Boolean,
    default: true,
  },
})

const emit = defineEmits<{
  'update:modelValue': [files: BusinessFile[]]
  change: [files: BusinessFile[], fileIds: string[]]
}>()
const fileUploadRef = ref<UploadInstance>()
const uploadFileListRef = ref<HTMLUListElement>()
const fileList = ref<BusinessFile[]>([])
const pendingFileList = ref<PendingFile[]>([])
let sortable: Sortable | undefined

const showTip = computed(() => props.isShowTip && (props.fileType.length > 0 || props.fileSize))

watch(
  () => props.modelValue,
  (value) => {
    fileList.value = normalizeFileList(value)
    nextTick(initSortable)
  },
  { deep: true, immediate: true }
)

/**
 * 校验待上传文件。
 *
 * @param {File} file 待上传文件
 * @returns {boolean} 是否允许上传
 */
function handleBeforeUpload(file: UploadRawFile) {
  if (fileList.value.length + uploadingCount() >= props.limit) {
    modal.msgError(t('components:youCanUploadUpToValueFiles', { limit: props.limit }))
    return false
  }
  const extension = getFileExtension(file.name)
  const allowedTypes = props.fileType.map((type) => String(type).toLowerCase())
  if (allowedTypes.length && !allowedTypes.includes(extension)) {
    modal.msgError(
      t('components:invalidFileFormatUploadFilesInValueFormat', { arg0: props.fileType.join('/') })
    )
    return false
  }
  if (file.name.includes(',')) {
    modal.msgError(t('components:fileNamesCannotContainCommas'))
    return false
  }
  if (props.fileSize && file.size / 1024 / 1024 > props.fileSize) {
    modal.msgError(t('components:eachFileMustNotExceedValueMB', { fileSize: props.fileSize }))
    return false
  }
  pendingFileList.value.push({
    uid: file.uid,
    name: file.name,
    raw: file,
    status: 'uploading',
    error: '',
  })
  return true
}

/**
 * 使用项目请求封装上传文件。
 *
 * @param {Object} options Element Plus上传参数
 * @returns {Promise<Object>} 上传响应
 */
function handleUploadRequest(options: UploadRequestOptions) {
  return uploadFile(options.file, options.onProgress)
}

/**
 * 上传原始文件。
 *
 * @param {File} file 原始文件
 * @param {Function} onProgress 上传进度回调
 * @returns {Promise<Object>} 上传响应
 */
async function uploadFile(file: File, onProgress?: (event: UploadProgressEvent) => void) {
  const formData = new FormData()
  formData.append('file', file)
  appendUploadData(formData)
  const response = await request<UploadResponse>({
    url: props.action,
    method: 'post',
    data: formData,
    timeout: 120000,
    headers: {
      'Content-Type': 'multipart/form-data',
      repeatSubmit: false,
    },
    onUploadProgress: (event) => {
      if (onProgress && event.total) {
        onProgress(
          Object.assign(
            new ProgressEvent('progress', {
              lengthComputable: true,
              loaded: event.loaded,
              total: event.total,
            }),
            { percent: Math.round((event.loaded * 100) / event.total) }
          )
        )
      }
    },
  })
  if (!response.fileId || !response.downloadUrl) {
    throw new Error(t('components:theUploadResponseIsMissingAFileIDOrDownload'))
  }
  return response
}

/**
 * 追加上传接口的扩展参数。
 *
 * @param {FormData} formData 表单数据
 * @returns {void}
 */
function appendUploadData(formData: FormData) {
  Object.entries(props.data).forEach(([key, value]) => {
    if (value === undefined || value === null) {
      return
    }
    if (Array.isArray(value)) {
      value.forEach((item) => formData.append(key, item instanceof Blob ? item : String(item)))
      return
    }
    formData.append(key, value instanceof Blob ? value : String(value))
  })
}

/**
 * 处理上传成功。
 *
 * @param {Object} response 上传响应
 * @param {Object} uploadFile Element Plus文件对象
 * @returns {void}
 */
function handleUploadSuccess(
  response: UploadResponse,
  uploadFile: Pick<UploadFile, 'uid' | 'name'>
) {
  if (!response.fileId || !response.downloadUrl) return
  pendingFileList.value = pendingFileList.value.filter((item) => item.uid !== uploadFile.uid)
  const nextFile = {
    fileId: response.fileId,
    name: response.originalFilename || uploadFile.name,
    url: response.downloadUrl,
  }
  updateModel([...fileList.value.filter((item) => item.fileId !== nextFile.fileId), nextFile])
  clearInternalFiles()
}

/**
 * 处理上传失败。
 *
 * @param {Error} error 上传错误
 * @param {Object} uploadFile Element Plus文件对象
 * @returns {void}
 */
function handleUploadError(error: unknown, uploadFile: Pick<UploadFile, 'uid'>) {
  const pendingFile = pendingFileList.value.find((item) => item.uid === uploadFile.uid)
  if (pendingFile) {
    pendingFile.status = 'failed'
    pendingFile.error = getErrorMessage(error)
  }
  clearInternalFiles()
}

/**
 * 重试失败文件。
 *
 * @param {Object} file 失败文件
 * @returns {Promise<void>}
 */
async function handleRetry(file: PendingFile) {
  file.status = 'uploading'
  file.error = ''
  try {
    const response = await uploadFile(file.raw)
    handleUploadSuccess(response, file)
  } catch (error) {
    handleUploadError(error, file)
  }
}

/**
 * 下载受保护文件。
 *
 * @param {Object} file 文件信息
 * @returns {void}
 */
function handleDownload(file: BusinessFile) {
  download.file(file.url)
}

/**
 * 删除已上传文件。
 *
 * @param {string} fileId 文件ID
 * @returns {void}
 */
function handleDelete(fileId: string) {
  updateModel(fileList.value.filter((item) => item.fileId !== fileId))
}

/**
 * 移除上传失败文件。
 *
 * @param {string | number} uid 上传文件UID
 * @returns {void}
 */
function handleRemoveFailed(uid: number) {
  pendingFileList.value = pendingFileList.value.filter((item) => item.uid !== uid)
}

/**
 * 更新结构化文件列表。
 *
 * @param {Array<Object>} value 文件列表
 * @returns {void}
 */
function updateModel(value: BusinessFile[]) {
  const modelValue = value.map(toModelFile)
  fileList.value = normalizeFileList(modelValue)
  emit('update:modelValue', modelValue)
  emit(
    'change',
    modelValue,
    modelValue.map((item) => item.fileId)
  )
  nextTick(initSortable)
}

/**
 * 获取文件ID列表。
 *
 * @returns {Array<string>} 文件ID列表
 */
function getFileIds() {
  return fileList.value.map((item) => item.fileId)
}

/**
 * 初始化文件拖动排序。
 *
 * @returns {void}
 */
function initSortable() {
  if (sortable) {
    sortable.destroy()
    sortable = undefined
  }
  if (!props.drag || props.disabled || !uploadFileListRef.value) {
    return
  }
  sortable = Sortable.create(uploadFileListRef.value, {
    ghostClass: 'business-file-drag',
    onEnd: (event) => {
      if (event.oldIndex === undefined || event.newIndex === undefined) return
      const nextList = [...fileList.value]
      const movedFile = nextList.splice(event.oldIndex, 1)[0]
      if (!movedFile) return
      nextList.splice(event.newIndex, 0, movedFile)
      updateModel(nextList)
    },
  })
}

/**
 * 清理Element Plus内部文件，数量限制由结构化列表统一控制。
 *
 * @returns {void}
 */
function clearInternalFiles() {
  if (uploadingCount() === 0) {
    nextTick(() => fileUploadRef.value?.clearFiles())
  }
}

/**
 * 获取正在上传的文件数。
 *
 * @returns {number} 正在上传的文件数
 */
function uploadingCount() {
  return pendingFileList.value.filter((item) => item.status === 'uploading').length
}

/**
 * 标准化外部传入的结构化文件列表。
 *
 * @param {Array<Object>} value 外部文件列表
 * @returns {Array<Object>} 标准化文件列表
 */
function normalizeFileList(value: BusinessFileInput[]): BusinessFile[] {
  if (!Array.isArray(value)) {
    return []
  }
  return value
    .filter((item): item is BusinessFileInput & { fileId: string } => Boolean(item?.fileId))
    .map((item) => ({
      fileId: item.fileId,
      name: item.name || item.originalFilename || getFileName(item.url || item.downloadUrl || ''),
      url: item.url || item.downloadUrl || item.fileName || '',
    }))
    .filter((item) => item.url)
}

/**
 * 转换为业务表单保存的数据结构。
 *
 * @param {Object} file 文件信息
 * @returns {Object} 业务文件信息
 */
function toModelFile(file: BusinessFile): BusinessFile {
  return {
    fileId: file.fileId,
    name: file.name,
    url: file.url,
  }
}

/**
 * 获取文件扩展名。
 *
 * @param {string} filename 文件名称
 * @returns {string} 小写扩展名
 */
function getFileExtension(filename: string) {
  const index = filename.lastIndexOf('.')
  return index > -1 ? filename.slice(index + 1).toLowerCase() : ''
}

/**
 * 从路径获取文件名称。
 *
 * @param {string} value 文件路径
 * @returns {string} 文件名称
 */
function getFileName(value: string) {
  const path = value.split('?')[0]
  return decodeURIComponent(path.slice(path.lastIndexOf('/') + 1))
}

/**
 * 获取可展示的上传错误。
 *
 * @param {Error} error 上传错误
 * @returns {string} 错误信息
 */
function getErrorMessage(error: unknown) {
  return (error instanceof Error && error.message) || t('components:uploadFailedPleaseTryAgain')
}

onMounted(() => nextTick(initSortable))

onBeforeUnmount(() => {
  sortable?.destroy()
})

defineExpose({ getFileIds })
</script>

<style scoped lang="scss">
.business-file-upload {
  width: 100%;
}

.upload-tip-emphasis {
  color: #f56c6c;
}

.business-file-list {
  margin: 8px 0 0;
  padding: 0;
}

.business-file-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 36px;
  padding: 0 10px;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 4px;
  transition: none !important;
}

.business-file-main {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 8px;
}

.business-file-name {
  overflow: hidden;
  color: var(--el-text-color-regular);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.business-file-actions {
  display: flex;
  flex-shrink: 0;
  gap: 12px;
  margin-left: 12px;
}

.business-file-drag {
  background: var(--el-color-primary-light-9);
  opacity: 0.6;
}
</style>
