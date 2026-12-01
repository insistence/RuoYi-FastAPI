<template>
  <div class="component-upload-image">
    <el-upload
      multiple
      :disabled="disabled"
      :action="uploadImgUrl"
      list-type="picture-card"
      :on-success="handleUploadSuccess"
      :before-upload="handleBeforeUpload"
      :data="data"
      :limit="limit"
      :on-error="handleUploadError"
      :on-exceed="handleExceed"
      ref="imageUpload"
      :before-remove="handleDelete"
      :show-file-list="true"
      :headers="headers"
      :file-list="fileList"
      :on-preview="handlePictureCardPreview"
      :class="{ hide: fileList.length >= limit }"
    >
      <el-icon class="avatar-uploader-icon"><plus /></el-icon>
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

    <el-dialog
      v-model="dialogVisible"
      :title="$t('components:preview')"
      width="800px"
      append-to-body
    >
      <img
        :src="dialogImageUrl"
        style="display: block; max-width: 100%; margin: 0 auto"
      />
    </el-dialog>
  </div>
</template>

<script lang="ts" setup>
import type { PropType } from 'vue'
import type { UploadInstance, UploadUserFile, UploadFile } from 'element-plus'
import type { UploadResponse } from '@/types/api/contracts'
import modal from '@/plugins/modal'
import { t } from '@/i18n/adapter'
import { getUploadHeaders } from '@/utils/uploadHeaders'
import { isExternal } from '@/utils/validate'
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
  // 上传携带的参数
  data: {
    type: Object as PropType<Record<string, unknown>>,
  },
  // 图片数量限制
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
    default: () => ['png', 'jpg', 'jpeg'],
  },
  // 是否显示提示
  isShowTip: {
    type: Boolean,
    default: true,
  },
  // 禁用组件（仅查看图片）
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
const imageUpload = ref<UploadInstance>()
const number = ref(0)
const uploadList = ref<UploadUserFile[]>([])
const dialogImageUrl = ref('')
const dialogVisible = ref(false)
const baseUrl = import.meta.env.VITE_APP_BASE_API
const uploadImgUrl = ref(import.meta.env.VITE_APP_BASE_API + props.action) // 上传的图片服务器地址
const headers = computed(getUploadHeaders)
const fileList = ref<UploadUserFile[]>([])
const showTip = computed(() => props.isShowTip && (props.fileType || props.fileSize))

watch(
  () => props.modelValue,
  (val) => {
    if (val) {
      // 首先将值转为数组
      const list = Array.isArray(val) ? val : typeof val === 'string' ? val.split(',') : [val]
      // 然后将数组转为对象数组
      fileList.value = list.map((item) => {
        if (typeof item === 'string') {
          if (item.indexOf(baseUrl) === -1 && !isExternal(item)) {
            item = { name: baseUrl + item, url: baseUrl + item }
          } else {
            item = { name: item, url: item }
          }
        }
        return item
      })
    } else {
      fileList.value = []
      return []
    }
  },
  { deep: true, immediate: true }
)

// 上传前loading加载
function handleBeforeUpload(file: File) {
  let isImg = false
  if (props.fileType.length) {
    let fileExtension = ''
    if (file.name.lastIndexOf('.') > -1) {
      fileExtension = file.name.slice(file.name.lastIndexOf('.') + 1)
    }
    isImg = props.fileType.some((type) => {
      if (file.type.indexOf(type) > -1) return true
      if (fileExtension && fileExtension.indexOf(type) > -1) return true
      return false
    })
  } else {
    isImg = file.type.indexOf('image') > -1
  }
  if (!isImg) {
    modal.msgError(
      t('components:invalidImageFormatUploadImagesInValueFormat', {
        arg0: props.fileType.join('/'),
      })
    )
    return false
  }
  if (file.name.includes(',')) {
    modal.msgError(t('components:fileNamesCannotContainCommasLabel'))
    return false
  }
  if (props.fileSize) {
    const isLt = file.size / 1024 / 1024 < props.fileSize
    if (!isLt) {
      modal.msgError(t('components:avatarImagesMustNotExceedValueMB', { fileSize: props.fileSize }))
      return false
    }
  }
  modal.loading(t('components:uploadingImagesPleaseWait'))
  number.value++
}

// 文件个数超出
function handleExceed() {
  modal.msgError(t('components:youCanUploadUpToValueFilesLabel', { limit: props.limit }))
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
    imageUpload.value?.handleRemove(file)
    uploadedSuccessfully()
  }
}

// 删除图片
function handleDelete(file: UploadFile) {
  const findex = fileList.value.map((f) => f.name).indexOf(file.name)
  if (findex > -1 && uploadList.value.length === number.value) {
    fileList.value.splice(findex, 1)
    emit('update:modelValue', listToString(fileList.value))
    return false
  }
  return true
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

// 上传失败
function handleUploadError() {
  modal.msgError(t('components:imageUploadFailed'))
  modal.closeLoading()
}

// 预览
function handlePictureCardPreview(file: UploadFile) {
  dialogImageUrl.value = file.url ?? ''
  dialogVisible.value = true
}

// 对象转成指定字符串分隔
function listToString(list: UploadUserFile[], separator = ',') {
  let strs = ''
  for (const { url } of list) {
    if (undefined !== url && url.indexOf('blob:') !== 0) {
      strs += url.replace(baseUrl, '') + separator
    }
  }
  return strs != '' ? strs.substr(0, strs.length - 1) : ''
}

// 初始化拖拽排序
onMounted(() => {
  if (props.drag && !props.disabled) {
    nextTick(() => {
      const uploadRoot: unknown = imageUpload.value?.$el
      const element =
        uploadRoot instanceof HTMLElement ? uploadRoot.querySelector('.el-upload-list') : null
      if (!(element instanceof HTMLElement)) return
      sortable = Sortable.create(element, {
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
// .el-upload--picture-card 控制加号部分
:deep(.hide .el-upload--picture-card) {
  display: none;
}

:deep(.el-upload.el-upload--picture-card.is-disabled) {
  display: none !important;
}
</style>
