<template>
  <div class="upload-file">
    <el-upload
      multiple
      :action="uploadFileUrl"
      :before-upload="handleBeforeUpload"
      :file-list="fileList"
      :data="data"
      :limit="limit"
      :on-error="handleUploadError"
      :on-exceed="handleExceed"
      :on-success="handleUploadSuccess"
      :show-file-list="false"
      :headers="headers"
      class="upload-file-uploader"
      ref="fileUpload"
      v-if="!disabled"
    >
      <!-- 上传按钮 -->
      <el-button type="primary">{{ $t('components:chooseFiles') }}</el-button>
    </el-upload>
    <!-- 上传提示 -->
    <div
      class="el-upload__tip"
      v-if="showTip && !disabled"
    >
      <span v-if="fileSize">{{ $t('components:uploadHint.size', { size: fileSize }) }}</span>
      <span v-if="fileType">{{
        $t('components:uploadHint.formats', { formats: fileType.join('/') })
      }}</span>
    </div>
    <!-- 文件列表 -->
    <transition-group
      ref="uploadFileList"
      class="upload-file-list el-upload-list el-upload-list--text"
      name="el-fade-in-linear"
      tag="ul"
    >
      <li
        :key="file.uid ?? file.url"
        class="el-upload-list__item ele-upload-list__item-content"
        v-for="(file, index) in fileList"
      >
        <el-link
          :href="`${baseUrl}${file.url}`"
          underline="never"
          target="_blank"
          @click="handleFileDownload($event, file)"
        >
          <span class="el-icon-document"> {{ getFileName(file.name) }} </span>
        </el-link>
        <div class="ele-upload-list__item-content-action">
          <el-link
            underline="never"
            @click="handleDelete(index)"
            type="danger"
            v-if="!disabled"
            >{{ $t('system:delete') }}</el-link
          >
        </div>
      </li>
    </transition-group>
  </div>
</template>

<script lang="ts" setup>
import type { ComponentPublicInstance, PropType } from 'vue'
import type { UploadInstance, UploadUserFile, UploadFile } from 'element-plus'
import type { UploadResponse } from '@/types/api/contracts'
import download from '@/plugins/download'
import modal from '@/plugins/modal'
import { t } from '@/i18n/adapter'
import { getUploadHeaders } from '@/utils/uploadHeaders'
import Sortable from 'sortablejs'

const props = defineProps({
  modelValue: [String, Object, Array] as PropType<
    string | UploadUserFile | (string | UploadUserFile)[]
  >,
  // 上传接口地址
  action: {
    type: String,
    default: '/common/upload',
  },
  // 是否上传受保护文件
  isPrivate: {
    type: Boolean,
    default: false,
  },
  // 上传携带的参数
  data: {
    type: Object as PropType<Record<string, unknown>>,
  },
  // 数量限制
  limit: {
    type: Number,
    default: 5,
  },
  // 大小限制(MB)
  fileSize: {
    type: Number,
    default: 5,
  },
  // 文件类型, 例如['png', 'jpg', 'jpeg']
  fileType: {
    type: Array as PropType<string[]>,
    default: () => ['doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt', 'pdf'],
  },
  // 是否显示提示
  isShowTip: {
    type: Boolean,
    default: true,
  },
  // 禁用组件（仅查看文件）
  disabled: {
    type: Boolean,
    default: false,
  },
  // 拖动排序
  drag: {
    type: Boolean,
    default: true,
  },
})

const emit = defineEmits<{ 'update:modelValue': [paths: string] }>()
let sortable: Sortable | undefined
const fileUpload = ref<UploadInstance>()
const uploadFileList = ref<ComponentPublicInstance>()
const number = ref(0)
const uploadList = ref<UploadUserFile[]>([])
const baseUrl = import.meta.env.VITE_APP_BASE_API
const uploadAction =
  props.isPrivate && props.action === '/common/upload' ? '/common/files/upload' : props.action
const uploadFileUrl = ref(import.meta.env.VITE_APP_BASE_API + uploadAction) // 上传文件服务器地址
const headers = computed(getUploadHeaders)
const fileList = ref<UploadUserFile[]>([])
const showTip = computed(() => props.isShowTip && (props.fileType || props.fileSize))

watch(
  () => props.modelValue,
  (val) => {
    if (val) {
      let temp = 1
      // 首先将值转为数组
      const list = Array.isArray(val) ? val : typeof val === 'string' ? val.split(',') : [val]
      // 然后将数组转为对象数组
      fileList.value = list.map((item) => {
        if (typeof item === 'string') {
          item = { name: item, url: item }
        }
        return { ...item, uid: item.uid || Date.now() + temp++ }
      })
    } else {
      fileList.value = []
      return []
    }
  },
  { deep: true, immediate: true }
)

// 上传前校检格式和大小
function handleBeforeUpload(file: File) {
  // 校检文件类型
  if (props.fileType.length) {
    const fileName = file.name.split('.')
    const fileExt = fileName[fileName.length - 1]
    const isTypeOk = props.fileType.indexOf(fileExt) >= 0
    if (!isTypeOk) {
      modal.msgError(
        t('components:invalidFileFormatUploadFilesInValueFormatLabel', {
          arg0: props.fileType.join('/'),
        })
      )
      return false
    }
  }
  // 校检文件名是否包含特殊字符
  if (file.name.includes(',')) {
    modal.msgError(t('components:fileNamesCannotContainCommasLabel'))
    return false
  }
  // 校检文件大小
  if (props.fileSize) {
    const isLt = file.size / 1024 / 1024 < props.fileSize
    if (!isLt) {
      modal.msgError(
        t('components:eachFileMustNotExceedValueMBLabel', { fileSize: props.fileSize })
      )
      return false
    }
  }
  modal.loading(t('components:uploadingFilesPleaseWait'))
  number.value++
  return true
}

// 文件个数超出
function handleExceed() {
  modal.msgError(t('components:youCanUploadUpToValueFilesLabel', { limit: props.limit }))
}

// 上传失败
function handleUploadError() {
  modal.msgError(t('components:fileUploadFailed'))
  modal.closeLoading()
}

// 上传成功回调
function handleUploadSuccess(res: UploadResponse, file: UploadFile) {
  if (res.code === 200 && res.fileName) {
    uploadList.value.push({ name: res.fileName, url: res.fileName })
    uploadedSuccessfully()
  } else {
    number.value--
    modal.closeLoading()
    modal.msgError(res.msg || t('components:fileUploadFailed'))
    fileUpload.value?.handleRemove(file)
    uploadedSuccessfully()
  }
}

// 下载受保护文件
function handleFileDownload(event: MouseEvent, file: UploadUserFile) {
  if (typeof file.url === 'string' && file.url.startsWith('/common/files/')) {
    event.preventDefault()
    download.file(file.url)
  }
}

// 删除文件
function handleDelete(index: number) {
  fileList.value.splice(index, 1)
  emit('update:modelValue', listToString(fileList.value))
}

// 上传结束处理
function uploadedSuccessfully() {
  if (number.value > 0 && uploadList.value.length === number.value) {
    fileList.value = fileList.value.filter((f) => f.url !== undefined).concat(uploadList.value)
    uploadList.value = []
    number.value = 0
    emit('update:modelValue', listToString(fileList.value))
    modal.closeLoading()
  }
}

// 获取文件名称
function getFileName(name: string) {
  // 如果是url那么取最后的名字 如果不是直接返回
  if (name.lastIndexOf('/') > -1) {
    return name.slice(name.lastIndexOf('/') + 1)
  } else {
    return name
  }
}

// 对象转成指定字符串分隔
function listToString(list: UploadUserFile[], separator = ',') {
  let strs = ''
  for (const { url } of list) {
    if (url) {
      strs += url + separator
    }
  }
  return strs != '' ? strs.substr(0, strs.length - 1) : ''
}

// 初始化拖拽排序
onMounted(() => {
  if (props.drag && !props.disabled) {
    nextTick(() => {
      const element: unknown = uploadFileList.value?.$el
      if (!(element instanceof HTMLElement)) return
      sortable = Sortable.create(element, {
        ghostClass: 'file-upload-darg',
        onEnd: (evt) => {
          if (evt.oldIndex === undefined || evt.newIndex === undefined) return
          const movedItem = fileList.value.splice(evt.oldIndex, 1)[0]
          if (!movedItem) return
          fileList.value.splice(evt.newIndex, 0, movedItem)
          emit('update:modelValue', listToString(fileList.value))
        },
      })
    })
  }
})
onBeforeUnmount(() => sortable?.destroy())
</script>

<style scoped lang="scss">
.file-upload-darg {
  opacity: 0.5;
  background: #c8ebfb;
}
.upload-file-uploader {
  margin-bottom: 5px;
}
.upload-file-list .el-upload-list__item {
  border: 1px solid #e4e7ed;
  line-height: 2;
  margin-bottom: 10px;
  position: relative;
  transition: none !important;
}
.upload-file-list .ele-upload-list__item-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: inherit;
}
.ele-upload-list__item-content-action .el-link {
  margin-right: 10px;
}
</style>
