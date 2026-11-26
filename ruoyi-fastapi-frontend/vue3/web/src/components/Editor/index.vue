<template>
  <div :style="editorLocaleStyles">
    <div>
      <el-upload
        :action="uploadUrl"
        :before-upload="handleBeforeUpload"
        :on-success="handleUploadSuccess"
        :on-error="handleUploadError"
        name="file"
        :show-file-list="false"
        :headers="headers"
        class="editor-img-uploader"
        v-if="type == 'url'"
      >
        <i
          ref="uploadRef"
          class="editor-img-uploader"
        ></i>
      </el-upload>
    </div>
    <div class="editor">
      <quill-editor
        ref="quillEditorRef"
        v-model:content="content"
        contentType="html"
        @ready="handleReady"
        @textChange="emit('update:modelValue', content)"
        :options="options"
        :style="styles"
      />
    </div>
  </div>
</template>

<script lang="ts" setup>
import type { CSSProperties } from 'vue'
import type { UploadResponse } from '@/types/api/contracts'
import modal from '@/plugins/modal'
import { t, localeState } from '@/i18n/adapter'
import axios from 'axios'
import { QuillEditor } from '@vueup/vue-quill'
import '@vueup/vue-quill/dist/vue-quill.snow.css'
import { getUploadHeaders } from '@/utils/uploadHeaders'

const quillEditorRef = ref<InstanceType<typeof QuillEditor>>()
const uploadRef = ref<HTMLElement>()
const emit = defineEmits<{ 'update:modelValue': [value: string] }>()
type Quill = ReturnType<InstanceType<typeof QuillEditor>['getQuill']>
const uploadUrl = ref(import.meta.env.VITE_APP_BASE_API + '/common/upload') // 上传的图片服务器地址
const headers = computed(getUploadHeaders)

const props = defineProps({
  /* 编辑器的内容 */
  modelValue: {
    type: String,
  },
  /* 高度 */
  height: {
    type: Number,
    default: null,
  },
  /* 最小高度 */
  minHeight: {
    type: Number,
    default: null,
  },
  /* 只读 */
  readOnly: {
    type: Boolean,
    default: false,
  },
  /* 上传文件大小限制(MB) */
  fileSize: {
    type: Number,
    default: 5,
  },
  /* 类型（base64格式、url格式） */
  type: {
    type: String,
    default: 'url',
  },
})

const options = ref({
  theme: 'snow',
  bounds: document.body,
  debug: 'warn' as const,
  modules: {
    // 工具栏配置
    toolbar: [
      ['bold', 'italic', 'underline', 'strike'], // 加粗 斜体 下划线 删除线
      ['blockquote', 'code-block'], // 引用  代码块
      [{ list: 'ordered' }, { list: 'bullet' }], // 有序、无序列表
      [{ indent: '-1' }, { indent: '+1' }], // 缩进
      [{ size: ['small', false, 'large', 'huge'] }], // 字体大小
      [{ header: [1, 2, 3, 4, 5, 6, false] }], // 标题
      [{ color: [] }, { background: [] }], // 字体颜色、字体背景颜色
      [{ align: [] }], // 对齐方式
      ['clean'], // 清除文本格式
      ['link', 'image', 'video'], // 链接、图片、视频
    ],
  },
  get placeholder() {
    return t('system:enterContent')
  },
  readOnly: props.readOnly,
})

const editorLocaleStyles = computed(() => ({
  '--editor-formatLabel': JSON.stringify(t('components:editor.formatLabel')),
  '--editor-toggleLabel': JSON.stringify(t('components:editor.toggleLabel')),
  '--editor-linkPrompt': JSON.stringify(t('components:editor.linkPrompt')),
  '--editor-save': JSON.stringify(t('components:editor.save')),
  '--editor-videoPrompt': JSON.stringify(t('components:editor.videoPrompt')),
  '--editor-text': JSON.stringify(t('components:editor.text')),
  '--editor-heading1': JSON.stringify(t('components:editor.heading1')),
  '--editor-heading2': JSON.stringify(t('components:editor.heading2')),
  '--editor-heading3': JSON.stringify(t('components:editor.heading3')),
  '--editor-heading4': JSON.stringify(t('components:editor.heading4')),
  '--editor-heading5': JSON.stringify(t('components:editor.heading5')),
  '--editor-heading6': JSON.stringify(t('components:editor.heading6')),
  '--editor-standardFont': JSON.stringify(t('components:editor.standardFont')),
  '--editor-serifFont': JSON.stringify(t('components:editor.serifFont')),
  '--editor-monospaceFont': JSON.stringify(t('components:editor.monospaceFont')),
  '--editor-visitLink': JSON.stringify(t('components:editor.visitLink')),
  '--editor-editLink': JSON.stringify(t('components:editor.editLink')),
  '--editor-removeLink': JSON.stringify(t('components:editor.removeLink')),
}))

const styles = computed(() => {
  const style: CSSProperties = {}
  if (props.minHeight) {
    style.minHeight = `${props.minHeight}px`
  }
  if (props.height) {
    style.height = `${props.height}px`
  }
  return style
})

watch(
  () => localeState.locale,
  () => {
    const quill = quillEditorRef.value?.getQuill()
    if (quill) quill.root.dataset.placeholder = t('system:enterContent')
  }
)

const content = ref('')
watch(
  () => props.modelValue,
  (v) => {
    if (v !== content.value) {
      content.value = v == undefined ? '<p></p>' : v
    }
  },
  { immediate: true }
)

// 如果设置了上传地址则自定义图片上传事件
function handleReady(quill: Quill) {
  if (props.type == 'url') {
    const toolbar = quill.getModule('toolbar') as {
      addHandler(name: string, handler: (value: boolean) => void): void
    }
    toolbar.addHandler('image', (value) => {
      if (value) {
        uploadRef.value?.click()
      } else {
        quill.format('image', false)
      }
    })
    quill.root.addEventListener('paste', handlePasteCapture, true)
  }
}

// 上传前校检格式和大小
function handleBeforeUpload(file: File) {
  const type = ['image/jpeg', 'image/jpg', 'image/png', 'image/svg']
  const isJPG = type.includes(file.type)
  //检验文件格式
  if (!isJPG) {
    modal.msgError(t('components:invalidImageFormat'))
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
  return true
}

// 上传成功处理
function handleUploadSuccess(res: UploadResponse) {
  // 如果上传成功
  if (res.code == 200 && res.fileName) {
    // 获取富文本实例
    const quill = quillEditorRef.value?.getQuill()
    if (!quill) return
    // 获取光标位置
    const length = quill.getSelection(true)?.index ?? 0
    // 插入图片，res.url为服务器返回的图片链接地址
    quill.insertEmbed(length, 'image', import.meta.env.VITE_APP_BASE_API + res.fileName)
    // 调整光标到最后
    quill.setSelection(length + 1)
  } else {
    modal.msgError(t('components:failedToInsertImage'))
  }
}

// 上传失败处理
function handleUploadError() {
  modal.msgError(t('components:failedToInsertImage'))
}

// 复制粘贴图片处理
function handlePasteCapture(e: ClipboardEvent) {
  const clipboard = e.clipboardData
  if (clipboard && clipboard.items) {
    for (let i = 0; i < clipboard.items.length; i++) {
      const item = clipboard.items[i]
      if (item.type.indexOf('image') !== -1) {
        e.preventDefault()
        const file = item.getAsFile()
        if (file) insertImage(file)
      }
    }
  }
}

function insertImage(file: File) {
  const formData = new FormData()
  formData.append('file', file)
  axios
    .post<UploadResponse>(uploadUrl.value, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
        ...getUploadHeaders(),
      },
    })
    .then((res) => {
      handleUploadSuccess(res.data)
    })
}
</script>

<style>
.editor-img-uploader {
  display: none;
}
.editor,
.ql-toolbar {
  white-space: pre-wrap !important;
  line-height: normal !important;
}
.quill-img {
  display: none;
}
.ql-snow .ql-tooltip::before {
  content: var(--editor-visitLink);
}
.ql-snow .ql-tooltip a.ql-action::after {
  content: var(--editor-editLink);
}
.ql-snow .ql-tooltip a.ql-remove::before {
  content: var(--editor-removeLink);
}
.ql-snow .ql-tooltip[data-mode='link']::before {
  content: var(--editor-linkPrompt);
}
.ql-snow .ql-tooltip.ql-editing a.ql-action::after {
  border-right: 0px;
  content: var(--editor-save);
  padding-right: 0px;
}
.ql-snow .ql-tooltip[data-mode='video']::before {
  content: var(--editor-videoPrompt);
}
.ql-snow .ql-picker.ql-size .ql-picker-label::before,
.ql-snow .ql-picker.ql-size .ql-picker-item::before {
  content: '14px';
}
.ql-snow .ql-picker.ql-size .ql-picker-label[data-value='small']::before,
.ql-snow .ql-picker.ql-size .ql-picker-item[data-value='small']::before {
  content: '10px';
}
.ql-snow .ql-picker.ql-size .ql-picker-label[data-value='large']::before,
.ql-snow .ql-picker.ql-size .ql-picker-item[data-value='large']::before {
  content: '18px';
}
.ql-snow .ql-picker.ql-size .ql-picker-label[data-value='huge']::before,
.ql-snow .ql-picker.ql-size .ql-picker-item[data-value='huge']::before {
  content: '32px';
}
.ql-snow .ql-picker.ql-header .ql-picker-label::before,
.ql-snow .ql-picker.ql-header .ql-picker-item::before {
  content: var(--editor-text);
}
.ql-snow .ql-picker.ql-header .ql-picker-label[data-value='1']::before,
.ql-snow .ql-picker.ql-header .ql-picker-item[data-value='1']::before {
  content: var(--editor-heading1);
}
.ql-snow .ql-picker.ql-header .ql-picker-label[data-value='2']::before,
.ql-snow .ql-picker.ql-header .ql-picker-item[data-value='2']::before {
  content: var(--editor-heading2);
}
.ql-snow .ql-picker.ql-header .ql-picker-label[data-value='3']::before,
.ql-snow .ql-picker.ql-header .ql-picker-item[data-value='3']::before {
  content: var(--editor-heading3);
}
.ql-snow .ql-picker.ql-header .ql-picker-label[data-value='4']::before,
.ql-snow .ql-picker.ql-header .ql-picker-item[data-value='4']::before {
  content: var(--editor-heading4);
}
.ql-snow .ql-picker.ql-header .ql-picker-label[data-value='5']::before,
.ql-snow .ql-picker.ql-header .ql-picker-item[data-value='5']::before {
  content: var(--editor-heading5);
}
.ql-snow .ql-picker.ql-header .ql-picker-label[data-value='6']::before,
.ql-snow .ql-picker.ql-header .ql-picker-item[data-value='6']::before {
  content: var(--editor-heading6);
}
.ql-snow .ql-picker.ql-font .ql-picker-label::before,
.ql-snow .ql-picker.ql-font .ql-picker-item::before {
  content: var(--editor-standardFont);
}
.ql-snow .ql-picker.ql-font .ql-picker-label[data-value='serif']::before,
.ql-snow .ql-picker.ql-font .ql-picker-item[data-value='serif']::before {
  content: var(--editor-serifFont);
}
.ql-snow .ql-picker.ql-font .ql-picker-label[data-value='monospace']::before,
.ql-snow .ql-picker.ql-font .ql-picker-item[data-value='monospace']::before {
  content: var(--editor-monospaceFont);
}
</style>
